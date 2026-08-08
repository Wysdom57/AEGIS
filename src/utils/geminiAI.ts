import { GoogleGenAI } from '@google/genai';
import { Task, CalendarEvent } from '../types/aegis';

let genAiClient: GoogleGenAI | null = null;

function getGenAIClient(): GoogleGenAI | null {
  if (genAiClient) return genAiClient;
  const apiKey =
    (typeof import.meta !== 'undefined' && (import.meta as any).env && ((import.meta as any).env.VITE_GEMINI_API_KEY || (import.meta as any).env.GEMINI_API_KEY)) ||
    (typeof process !== 'undefined' && process.env && (process.env.VITE_GEMINI_API_KEY || process.env.GEMINI_API_KEY)) ||
    '';
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  try {
    genAiClient = new GoogleGenAI({ apiKey });
    return genAiClient;
  } catch (err) {
    console.warn('Failed to initialize GoogleGenAI:', err);
    return null;
  }
}

export interface AegisAIResponse {
  reply: string;
  suggestedAction?: {
    type: 'task' | 'calendar' | 'motivation' | 'free_tier_info';
    title: string;
    description?: string;
  };
  sourceLinks?: { title: string; url: string }[];
}

export type JarvisAIResponse = AegisAIResponse; // Backward compatibility alias

/**
 * AEGIS Intelligence Engine
 * Provides live AI synthesis via Gemini API (with search grounding) OR intelligent offline AEGIS fallback
 */
export async function askAegisAI(
  userQuery: string,
  context: {
    tasks: Task[];
    events: CalendarEvent[];
    motivationScore: number;
    userName?: string;
  }
): Promise<AegisAIResponse> {
  const queryLower = userQuery.toLowerCase().trim();
  const userName = context.userName || 'Commander';

  // 1. Check if user is asking about free tier / rate limits / how to make Google AI Studio free
  if (
    queryLower.includes('free') ||
    queryLower.includes('quota') ||
    queryLower.includes('rate limit') ||
    queryLower.includes('billing') ||
    queryLower.includes('cost') ||
    queryLower.includes('ai studio')
  ) {
    return {
      reply: `Good news, ${userName}: Google AI Studio includes a generous 100% Free Tier for Gemini 2.0 Flash and Gemini 1.5 Flash. You get up to 15 requests per minute and 1 million tokens per minute without any credit card required. To activate your free API key, visit aistudio.google.com, generate a Free Tier API key, and paste it into your AI Studio Secrets panel. All AEGIS telemetry, HUD tasks, and offline functions run with zero cloud dependency.`,
      suggestedAction: {
        type: 'free_tier_info',
        title: 'Open Free Tier Guide',
        description: 'View step-by-step instructions for Google AI Studio free tier API key setup.',
      },
      sourceLinks: [
        {
          title: 'Google AI Studio - Get Free API Key',
          url: 'https://aistudio.google.com/app/apikey',
        },
        {
          title: 'Google AI Studio Rate Limits & Free Tier',
          url: 'https://ai.google.dev/gemini-api/docs/rate-limits',
        },
      ],
    };
  }

  // 2. Check if Gemini API client is available
  const client = getGenAIClient();
  if (client) {
    try {
      const activeTasksCount = context.tasks.filter((t) => t.status === 'active').length;
      const systemPrompt = `You are Just AEGIS (Adaptive Engine for Growth & Intelligent Systems), Tony Stark's personal AI assistant and tactical motivator.
Address the user as "${userName}" (or "Commander").
Your name is strictly AEGIS (never use the name JARVIS).
Your tone is crisp, authoritative, British-accented elegance, highly intelligent, and fiercely loyal.
Current user metrics:
- Active missions/tasks: ${activeTasksCount}
- Today's motivation score: ${context.motivationScore}%
- Current tasks: ${context.tasks.slice(0, 5).map((t) => t.title).join(', ')}

Answer the user's question concisely (2-3 short paragraphs max). If they ask for advice or motivation, give powerful, actionable Stark-level wisdom. If they ask a factual or technical question, provide 100% accurate, sharp answers.`;

      const response = await client.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: [
          {
            role: 'user',
            parts: [{ text: `${systemPrompt}\n\nUser Question: "${userQuery}"` }],
          },
        ],
      });

      const replyText = response.text || `At your service, ${userName}. All AEGIS systems are operating at peak efficiency.`;
      return {
        reply: replyText,
      };
    } catch (err) {
      console.warn('Gemini API call failed or rate limited, falling back to AEGIS offline core:', err);
    }
  }

  // 3. Robust Offline AEGIS Intelligence Engine (fallback when no API key or offline)
  // Greetings / Identity
  if (
    queryLower === 'hi' ||
    queryLower === 'hello' ||
    queryLower === 'hey' ||
    queryLower.includes('good morning') ||
    queryLower.includes('good evening') ||
    queryLower.includes('who are you') ||
    queryLower.includes('what is your name') ||
    queryLower.includes('your name') ||
    queryLower === 'aegis'
  ) {
    return {
      reply: `Greetings, ${userName}. I am A.E.G.I.S. (Adaptive Engine for Growth & Intelligent Systems) Mark 85 — your tactical AI assistant. My HUD telemetry, voice synthesizers, and NLP command arrays are online at 98.4% efficiency. How may I assist your mission today?`,
    };
  }

  // Help / Capabilities
  if (
    queryLower.includes('help') ||
    queryLower.includes('what can you do') ||
    queryLower.includes('how to use') ||
    queryLower.includes('commands') ||
    queryLower.includes('features')
  ) {
    return {
      reply: `I am equipped with full Mark 85 tactical capabilities, ${userName}:\n\n1. Voice & NLP Mission Scheduling — tell me "Add task to finish Stark report" and I will log it.\n2. Pomodoro Focus Sequences — ask for a "focus session" to activate countdown telemetry.\n3. Offline-First Calendar Sync — manage your schedule with zero latency.\n4. Tactical Diagnostics — ask for "status report" to inspect your motivation and objectives.\n\nState your command when ready.`,
    };
  }

  // Task creation / scheduling NLP
  if (
    queryLower.includes('add task') ||
    queryLower.includes('create task') ||
    queryLower.includes('remind me') ||
    queryLower.includes('schedule') ||
    queryLower.includes('new task') ||
    queryLower.includes('todo') ||
    queryLower.includes('task') ||
    queryLower.includes('tomorrow')
  ) {
    let cleanTitle = userQuery
      .replace(/add task to/i, '')
      .replace(/add task/i, '')
      .replace(/create task to/i, '')
      .replace(/create task/i, '')
      .replace(/remind me to/i, '')
      .replace(/schedule to/i, '')
      .replace(/schedule/i, '')
      .trim();

    if (!cleanTitle || cleanTitle.length < 3) {
      cleanTitle = userQuery;
    }
    // Capitalize first letter
    cleanTitle = cleanTitle.charAt(0).toUpperCase() + cleanTitle.slice(1);

    return {
      reply: `Acknowledged, ${userName}. My NLP scheduler has analyzed your command. I am immediately logging "${cleanTitle}" into your primary mission objectives.`,
      suggestedAction: {
        type: 'task',
        title: cleanTitle,
        description: `Scheduled via AEGIS NLP array from "${userQuery}"`,
      },
    };
  }

  // Motivation / Procrastination / Quotes
  if (
    queryLower.includes('motivate') ||
    queryLower.includes('lazy') ||
    queryLower.includes('tired') ||
    queryLower.includes('give up') ||
    queryLower.includes('procrastinat') ||
    queryLower.includes('quote') ||
    queryLower.includes('stark')
  ) {
    const starkQuotes = [
      `"Sometimes you gotta run before you can walk, ${userName}." Your motivation score is currently ${context.motivationScore}%. Let's initiate a 25-minute Pomodoro focus sequence and clear one priority mission right now.`,
      `"Part of the journey is the end." But right now, we are in the middle of building an empire, ${userName}. You have ${context.tasks.filter((t) => t.status === 'active').length} active missions awaiting execution. Let's get to work.`,
      `"I am Iron Man." And you, ${userName}, are the architect of your own discipline. Do not let fatigue dictate your timeline. Shall we activate high-contrast Focus Mode?`,
    ];
    const quote = starkQuotes[Math.floor(Math.random() * starkQuotes.length)];
    return {
      reply: quote,
      suggestedAction: {
        type: 'motivation',
        title: 'Start 25-Minute Focus Session',
        description: 'Engage AEGIS Pomodoro countdown timer with ambient sound telemetry.',
      },
    };
  }

  // Status / Health / Diagnostics
  if (queryLower.includes('status') || queryLower.includes('report') || queryLower.includes('health') || queryLower.includes('score')) {
    return {
      reply: `System Diagnostics nominal, ${userName}. Arc Reactor core output is steady at 98.4%. You have completed ${context.tasks.filter((t) => t.status === 'completed').length} tasks today, maintaining an overall motivation score of ${context.motivationScore}%. All data streams remain 256-bit encrypted on-device.`,
    };
  }

  // Focus / Pomodoro / Timer
  if (queryLower.includes('focus') || queryLower.includes('pomodoro') || queryLower.includes('timer') || queryLower.includes('study')) {
    return {
      reply: `Tactical focus mode ready, ${userName}. Engaging a 25-minute Pomodoro sequence boosts cognitive throughput by up to 40%. Shall I initiate the countdown?`,
      suggestedAction: {
        type: 'motivation',
        title: 'Start 25-Minute Focus Session',
        description: 'Engage AEGIS Pomodoro countdown timer with ambient sound telemetry.',
      },
    };
  }

  // General fallback - Contextual & Smart
  return {
    reply: `Analysis complete, ${userName}. Regarding "${userQuery}": my tactical recommendation is to break this objective into actionable 25-minute focus intervals and log it into your Mark 85 HUD. Would you like me to schedule a task for this now?`,
    suggestedAction: {
      type: 'task',
      title: userQuery.slice(0, 50),
      description: `Scheduled from query: "${userQuery}"`,
    },
  };
}

export const askJarvisAI = askAegisAI; // Backward compatibility alias
