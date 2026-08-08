import React, { useState, useEffect, useRef } from 'react';
import {
  Mic,
  MicOff,
  X,
  Volume2,
  VolumeX,
  Send,
  Sparkles,
  CheckCircle2,
  HelpCircle,
  Zap,
  Activity,
  AlertTriangle,
  Calendar,
  CheckSquare,
} from 'lucide-react';
import { parseNaturalLanguageCommand, ParsedNLPResult } from '../utils/nlpParser';
import { aegisAudio, speakAegis, triggerArcReactorSurge } from '../utils/sound';
import { Task } from '../types/aegis';

interface AegisVoiceListenerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onScheduleItem: (result: ParsedNLPResult) => void;
  tasks: Task[];
  streakDays: number;
  voiceEnabled: boolean;
}

export const AegisVoiceListenerModal: React.FC<AegisVoiceListenerModalProps> = ({
  isOpen,
  onClose,
  onScheduleItem,
  tasks,
  streakDays,
  voiceEnabled,
}) => {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [interimTranscript, setInterimTranscript] = useState('');
  const [aegisResponse, setAegisResponse] = useState<string | null>(null);
  const [scheduledResult, setScheduledResult] = useState<ParsedNLPResult | null>(null);
  const [speechSupported, setSpeechSupported] = useState(true);
  const [manualInput, setManualInput] = useState('');
  const [mode, setMode] = useState<'idle' | 'listening' | 'processing' | 'responded'>('idle');

  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const SpeechRecognitionClass =
        (window as any).SpeechRecognition ||
        (window as any).webkitSpeechRecognition;

      if (!SpeechRecognitionClass) {
        setSpeechSupported(false);
      }
    }
  }, []);

  // Reset state when modal opens
  useEffect(() => {
    if (isOpen) {
      setTranscript('');
      setInterimTranscript('');
      setAegisResponse(null);
      setScheduledResult(null);
      setMode('idle');
      aegisAudio.playTelemetryBeep(920, 0.08);

      // Automatically start listening if supported
      const timer = setTimeout(() => {
        if (speechSupported) {
          startListening();
        }
      }, 300);

      return () => clearTimeout(timer);
    } else {
      stopListening();
    }
  }, [isOpen, speechSupported]);

  const startListening = () => {
    if (typeof window === 'undefined') return;

    try {
      const SpeechRecognitionClass =
        (window as any).SpeechRecognition ||
        (window as any).webkitSpeechRecognition;

      if (!SpeechRecognitionClass) {
        setSpeechSupported(false);
        return;
      }

      // Stop existing if any
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch (e) {
          // ignore
        }
      }

      const recognition = new SpeechRecognitionClass();
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onstart = () => {
        setIsListening(true);
        setMode('listening');
        setTranscript('');
        setInterimTranscript('');
        setAegisResponse(null);
        setScheduledResult(null);
        aegisAudio.playTelemetryBeep(1200, 0.06);
        triggerArcReactorSurge(5000);
      };

      recognition.onresult = (event: any) => {
        let finalStr = '';
        let interimStr = '';

        for (let i = event.resultIndex; i < event.results.length; i++) {
          const res = event.results[i];
          if (res.isFinal) {
            finalStr += res[0].transcript;
          } else {
            interimStr += res[0].transcript;
          }
        }

        if (finalStr) {
          setTranscript((prev) => (prev ? prev + ' ' + finalStr : finalStr));
          setInterimTranscript('');
          handleVoiceInputProcessed(finalStr);
        } else {
          setInterimTranscript(interimStr);
        }
      };

      recognition.onerror = (event: any) => {
        console.warn('Speech recognition error:', event.error);
        setIsListening(false);
        if (mode === 'listening') {
          setMode('idle');
        }
      };

      recognition.onend = () => {
        setIsListening(false);
        if (mode === 'listening') {
          setMode('idle');
        }
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch (err) {
      console.warn('Could not start speech recognition:', err);
      setIsListening(false);
      setMode('idle');
    }
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (e) {
        // ignore
      }
    }
    setIsListening(false);
    if (mode === 'listening') {
      setMode('idle');
    }
  };

  /**
   * Evaluates if the speech input is a Question for AEGIS or a Task / Calendar command
   */
  const handleVoiceInputProcessed = (rawText: string) => {
    const text = rawText.trim();
    if (!text) return;

    setMode('processing');
    aegisAudio.playTelemetryBeep(1400, 0.07);

    const lower = text.toLowerCase();

    // Determine if user is asking a question about tasks, streak, identity, time, or system status
    const isQuestion =
      lower.startsWith('what') ||
      lower.startsWith('who') ||
      lower.startsWith('how') ||
      lower.startsWith('when') ||
      lower.startsWith('where') ||
      lower.startsWith('why') ||
      lower.startsWith('is there') ||
      lower.startsWith('are there') ||
      lower.startsWith('can you') ||
      lower.includes('status report') ||
      lower.includes('system status') ||
      lower.includes('how many tasks') ||
      lower.includes('my streak') ||
      lower.includes('tell me');

    const isExplicitTaskCommand =
      lower.includes('remind me') ||
      lower.includes('create a task') ||
      lower.includes('add a task') ||
      lower.includes('new task') ||
      lower.includes('schedule a meeting') ||
      lower.includes('add objective') ||
      lower.includes('remember to') ||
      lower.startsWith('task ') ||
      lower.startsWith('remind ') ||
      lower.startsWith('schedule ');

    if (isQuestion && !isExplicitTaskCommand) {
      // Handle AEGIS Question & Answer
      const answer = generateAegisAnswer(lower);
      setAegisResponse(answer);
      setScheduledResult(null);
      setMode('responded');
      speakAegis(answer, voiceEnabled);
    } else {
      // Handle Task or Calendar scheduling
      const parsed = parseNaturalLanguageCommand(text);
      setScheduledResult(parsed);
      setAegisResponse(
        `Objective scheduled: "${parsed.title}" (${
          parsed.type === 'calendar_event' ? 'Calendar Event' : 'Priority Task'
        }) for ${parsed.dueDateStr}.`
      );
      setMode('responded');

      // Schedule into system
      onScheduleItem(parsed);

      speakAegis(
        `Scheduled ${parsed.type === 'calendar_event' ? 'calendar meeting' : 'priority task'}: ${
          parsed.title
        } for ${parsed.dueDateStr}.`,
        voiceEnabled
      );
    }
  };

  const generateAegisAnswer = (query: string): string => {
    const activeTasks = tasks.filter((t) => t.status === 'active');
    const criticalTasks = activeTasks.filter((t) => t.priority === 3);

    if (query.includes('how many tasks') || query.includes('what is my next task') || query.includes('my tasks') || query.includes('objectives')) {
      if (activeTasks.length === 0) {
        return 'You currently have zero active objectives in the queue, Sir. All systems standby.';
      }
      const topTask = activeTasks.sort((a, b) => b.priority - a.priority)[0];
      return `You have ${activeTasks.length} active objective${
        activeTasks.length > 1 ? 's' : ''
      }. Your highest priority task is "${topTask.title}", due ${topTask.dueDate || 'shortly'}.`;
    }

    if (query.includes('streak') || query.includes('performance') || query.includes('telemetry') || query.includes('doing')) {
      return `Telemetry indicates an active streak of ${streakDays} consecutive days. Your execution frequency and tactical momentum remain at peak efficiency.`;
    }

    if (query.includes('who are you') || query.includes('what is aegis') || query.includes('identity')) {
      return 'I am AEGIS, your Advanced Enterprise Guidance and Intelligence System. Engineered for Stark-level tactical productivity and real-time mission execution.';
    }

    if (query.includes('status') || query.includes('report') || query.includes('summary')) {
      return `System status normal. Active objectives: ${activeTasks.length}. Critical priority alerts: ${criticalTasks.length}. Current streak: ${streakDays} days. HUD telemetry synchronized.`;
    }

    if (query.includes('time') || query.includes('date') || query.includes('day')) {
      const nowStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      const dateStr = new Date().toLocaleDateString([], { weekday: 'long', month: 'short', day: 'numeric' });
      return `Current tactical timestamp is ${nowStr} on ${dateStr}.`;
    }

    if (query.includes('hello') || query.includes('hey') || query.includes('hi aegis') || query.includes('good morning') || query.includes('good evening')) {
      return 'Greetings, Sir. All tactical HUD sub-routines are online. Ready for your instructions.';
    }

    return `Understood. Processing query regarding "${query}". All system indicators are operating within optimal tolerances. You can also instruct me to schedule tasks or calendar events at any time.`;
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualInput.trim()) return;
    setTranscript(manualInput.trim());
    handleVoiceInputProcessed(manualInput.trim());
    setManualInput('');
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg bg-[#110508] border-2 border-orange-500/60 rounded-2xl shadow-[0_0_50px_rgba(255,61,0,0.35)] overflow-hidden">
        {/* Tactical Header */}
        <div className="flex items-center justify-between px-5 py-4 bg-gradient-to-r from-orange-950/80 via-neutral-900 to-red-950/80 border-b border-orange-500/40">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-orange-500/20 border border-orange-500 flex items-center justify-center text-orange-400">
              <Mic className="w-4 h-4 animate-pulse" />
            </div>
            <div>
              <h3 className="text-sm font-mono font-bold text-white tracking-wider uppercase flex items-center gap-2">
                <span>AEGIS VOICE INTERFACE</span>
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-orange-500/20 text-orange-400 border border-orange-500/40">
                  WEB SPEECH API
                </span>
              </h3>
              <p className="text-[11px] font-mono text-neutral-400">
                Speak to schedule objectives or ask AEGIS tactical questions
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            id="close-voice-listener-modal-btn"
            className="p-1.5 rounded-lg bg-neutral-900 border border-neutral-700 hover:border-red-500 text-neutral-400 hover:text-red-400 transition-all"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tactical Waveform / Audio Visualizer Core */}
        <div className="p-6 flex flex-col items-center justify-center text-center relative">
          {/* Cybernetic Glowing Rings when Listening */}
          <div className="relative flex items-center justify-center my-6">
            {isListening && (
              <>
                <div className="absolute w-36 h-36 rounded-full border border-orange-500/30 animate-ping" />
                <div className="absolute w-28 h-28 rounded-full border border-cyan-400/40 animate-pulse" />
                <div className="absolute w-44 h-44 rounded-full border border-orange-500/20" />
              </>
            )}

            <button
              type="button"
              onClick={() => {
                if (isListening) {
                  stopListening();
                } else {
                  startListening();
                }
              }}
              id="voice-modal-mic-toggle-btn"
              className={`relative z-10 w-24 h-24 rounded-full border-2 flex flex-col items-center justify-center transition-all shadow-xl ${
                isListening
                  ? 'bg-gradient-to-b from-red-600 to-orange-600 border-red-400 text-white shadow-[0_0_35px_#ff0000] scale-105'
                  : 'bg-neutral-900 border-orange-500/50 text-orange-400 hover:border-orange-400 hover:bg-orange-500/10'
              }`}
            >
              {isListening ? (
                <>
                  <Mic className="w-9 h-9 mb-1 animate-bounce" />
                  <span className="text-[9px] font-mono font-bold tracking-widest uppercase">REC</span>
                </>
              ) : (
                <>
                  <MicOff className="w-8 h-8 mb-1" />
                  <span className="text-[9px] font-mono font-bold tracking-widest uppercase">TAP TO SPEAK</span>
                </>
              )}
            </button>
          </div>

          {/* Status Badge */}
          <div className="mb-4">
            {isListening ? (
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-950/60 border border-red-500 text-red-400 text-xs font-mono font-bold tracking-wider animate-pulse">
                <span className="w-2 h-2 rounded-full bg-red-500" />
                LISTENING — SPEAK NOW
              </span>
            ) : mode === 'processing' ? (
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-950/60 border border-cyan-500 text-cyan-400 text-xs font-mono font-bold tracking-wider">
                <Sparkles className="w-3.5 h-3.5 animate-spin" />
                ANALYZING INTENT...
              </span>
            ) : mode === 'responded' ? (
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-950/60 border border-emerald-500 text-emerald-400 text-xs font-mono font-bold tracking-wider">
                <CheckCircle2 className="w-3.5 h-3.5" />
                COMMAND PROCESSED
              </span>
            ) : (
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-neutral-900 border border-neutral-700 text-neutral-400 text-xs font-mono">
                IDLE — READY FOR VOICE INPUT
              </span>
            )}
          </div>

          {/* Live Transcript Display */}
          <div className="w-full min-h-[64px] max-h-[120px] overflow-y-auto p-3 rounded-xl bg-black/60 border border-orange-500/20 text-left font-mono text-sm mb-4">
            {transcript || interimTranscript ? (
              <p className="text-white">
                <span className="text-orange-400 mr-1.5">//</span>
                {transcript}
                {interimTranscript && (
                  <span className="text-neutral-400 italic"> {interimTranscript}</span>
                )}
              </p>
            ) : (
              <p className="text-neutral-500 italic text-center">
                &ldquo;Remind me tomorrow at 4pm to deploy server&rdquo; or &ldquo;What is my next task?&rdquo;
              </p>
            )}
          </div>

          {/* AEGIS Response / Task Card Display */}
          {aegisResponse && (
            <div className="w-full p-4 rounded-xl bg-orange-950/30 border border-orange-500/50 text-left text-xs font-mono text-orange-200 mb-4 shadow-inner animate-in slide-in-from-bottom-2 duration-300">
              <div className="flex items-center gap-1.5 text-orange-400 font-bold mb-1 uppercase tracking-wider text-[11px]">
                <Zap className="w-3.5 h-3.5" />
                <span>AEGIS TACTICAL RESPONSE:</span>
              </div>
              <p className="text-white text-sm leading-relaxed">{aegisResponse}</p>

              {/* Display structured result tag if scheduled */}
              {scheduledResult && (
                <div className="mt-3 pt-2 border-t border-orange-500/20 flex flex-wrap items-center gap-2">
                  <span className="flex items-center gap-1 px-2 py-0.5 rounded border text-cyan-400 bg-cyan-950/40 border-cyan-500/40">
                    {scheduledResult.type === 'calendar_event' ? (
                      <>
                        <Calendar className="w-3 h-3" /> Event Scheduled
                      </>
                    ) : (
                      <>
                        <CheckSquare className="w-3 h-3" /> Task Scheduled
                      </>
                    )}
                  </span>
                  <span className="px-2 py-0.5 rounded border text-orange-300 bg-orange-950/40 border-orange-500/40">
                    Due: {scheduledResult.dueDateStr}
                  </span>
                </div>
              )}
            </div>
          )}

          {/* Fallback Text Input for Manual Command Testing */}
          <form onSubmit={handleManualSubmit} className="w-full flex items-center gap-2 mt-2">
            <input
              type="text"
              value={manualInput}
              onChange={(e) => setManualInput(e.target.value)}
              placeholder="Or type voice command / question here..."
              className="flex-1 px-3 py-2 rounded-lg bg-neutral-900 border border-neutral-700 text-white text-xs font-mono focus:outline-none focus:border-orange-500"
            />
            <button
              type="submit"
              disabled={!manualInput.trim()}
              className="px-3.5 py-2 rounded-lg bg-orange-600 hover:bg-orange-500 text-white font-mono font-bold text-xs flex items-center gap-1.5 transition-all disabled:opacity-40"
            >
              <span>SEND</span>
              <Send className="w-3 h-3" />
            </button>
          </form>
        </div>

        {/* Footer Quick Hints */}
        <div className="px-5 py-3 bg-neutral-950 border-t border-orange-500/20 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-neutral-400">
          <div className="flex items-center gap-1.5">
            <HelpCircle className="w-3.5 h-3.5 text-orange-400" />
            <span>Try saying:</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => handleVoiceInputProcessed('What is my next task?')}
              className="px-2 py-0.5 rounded bg-neutral-900 hover:bg-neutral-800 text-orange-300 border border-neutral-700 hover:border-orange-500/50 transition-all"
            >
              &ldquo;What is my next task?&rdquo;
            </button>
            <button
              type="button"
              onClick={() => handleVoiceInputProcessed('Remind me tomorrow at 2pm to review budget')}
              className="px-2 py-0.5 rounded bg-neutral-900 hover:bg-neutral-800 text-orange-300 border border-neutral-700 hover:border-orange-500/50 transition-all"
            >
              &ldquo;Remind me tomorrow at 2pm...&rdquo;
            </button>
            <button
              type="button"
              onClick={() => handleVoiceInputProcessed('What is my streak?')}
              className="px-2 py-0.5 rounded bg-neutral-900 hover:bg-neutral-800 text-orange-300 border border-neutral-700 hover:border-orange-500/50 transition-all"
            >
              &ldquo;What is my streak?&rdquo;
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
