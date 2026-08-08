import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Send,
  Bot,
  User,
  Sparkles,
  ExternalLink,
  Volume2,
  VolumeX,
  Shield,
  HelpCircle,
  Zap,
} from 'lucide-react';
import { ChatMessage, Task, CalendarEvent } from '../types/aegis';
import { askAegisAI } from '../utils/geminiAI';
import { aegisAudio, speakAegis } from '../utils/sound';

interface JarvisAIChatModalProps {
  isOpen: boolean;
  onClose: () => void;
  userName: string;
  tasks: Task[];
  events: CalendarEvent[];
  motivationScore: number;
  voiceEnabled: boolean;
  chatHistory: ChatMessage[];
  onUpdateChatHistory: (newHistory: ChatMessage[]) => void;
  onTriggerAction?: (action: { type: string; title: string }) => void;
}

export const JarvisAIChatModal: React.FC<JarvisAIChatModalProps> = ({
  isOpen,
  onClose,
  userName,
  tasks,
  events,
  motivationScore,
  voiceEnabled,
  chatHistory,
  onUpdateChatHistory,
  onTriggerAction,
}) => {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    }
  }, [isOpen, chatHistory]);

  if (!isOpen) return null;

  const handleSend = async (e?: React.FormEvent, presetQuery?: string) => {
    if (e) e.preventDefault();
    const textToSend = presetQuery || input;
    if (!textToSend.trim() || loading) return;

    const userMsg: ChatMessage = {
      id: `user_${Date.now()}`,
      sender: 'user',
      text: textToSend.trim(),
      timestamp: Date.now(),
    };

    const updatedWithUser = [...chatHistory, userMsg];
    onUpdateChatHistory(updatedWithUser);
    if (!presetQuery) setInput('');
    setLoading(true);

    aegisAudio.playTelemetryBeep(1100, 0.05);

    try {
      const response = await askAegisAI(textToSend, {
        tasks,
        events,
        motivationScore,
        userName,
      });

      const jarvisMsg: ChatMessage = {
        id: `aegis_${Date.now()}`,
        sender: 'aegis',
        text: response.reply,
        timestamp: Date.now(),
        sources: response.sourceLinks,
        actionTaken: response.suggestedAction
          ? {
              type:
                response.suggestedAction.type === 'task'
                  ? 'task_created'
                  : response.suggestedAction.type === 'calendar'
                  ? 'event_created'
                  : 'reminder_set',
              summary: `${response.suggestedAction.title}: ${response.suggestedAction.description || ''}`,
            }
          : undefined,
      };

      onUpdateChatHistory([...updatedWithUser, jarvisMsg]);
      aegisAudio.playSuccessChime();
      speakAegis(response.reply, voiceEnabled);

      if (response.suggestedAction && onTriggerAction) {
        onTriggerAction(response.suggestedAction);
      }
    } catch (err) {
      console.warn('Chat error:', err);
      const errMsg: ChatMessage = {
        id: `jarvis_err_${Date.now()}`,
        sender: 'jarvis',
        text: `My apologies, ${userName}. My external search array encountered a temporary telemetry lag. All on-device mission scheduling and HUD analytics remain 100% active.`,
        timestamp: Date.now(),
      };
      onUpdateChatHistory([...updatedWithUser, errMsg]);
    } finally {
      setLoading(false);
    }
  };

  const QUICK_PROMPTS = [
    'How do I make Google AI Studio free?',
    'Remind me tomorrow at 4pm to deploy Stark security patch',
    'Give me Stark-level motivation to finish my work today',
    'What is the secret to high-output daily discipline?',
  ];

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-3 sm:p-6"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-4xl h-[88vh] max-h-[92vh] border border-orange-500/40 bg-gradient-to-b from-[#180409] via-[#0d0105] to-[#080002] rounded-2xl shadow-[0_0_70px_rgba(255,61,0,0.3)] flex flex-col overflow-hidden"
      >
        {/* Animated HUD line pattern */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,61,0,0.03)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,61,0,0.03)_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none" />

        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-orange-500/30 bg-black/40 z-10">
          <div className="flex items-center gap-3">
            <div className="relative flex items-center justify-center w-9 h-9 rounded-xl bg-orange-600/20 border border-orange-500/50">
              <Sparkles className="w-5 h-5 text-orange-400 animate-pulse" />
              <div className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-cyan-400 animate-ping" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white tracking-wide flex items-center gap-2">
                <span>A.E.G.I.S. // INTELLIGENCE ARRAY</span>
                <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-cyan-950/70 border border-cyan-500/50 text-cyan-300">
                  GEMINI 2.5 ACTIVE
                </span>
              </h3>
              <p className="text-xs text-neutral-400 font-mono">
                Ask any life doubt, productivity strategy, or natural language command
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span
              className={`hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-mono ${
                voiceEnabled
                  ? 'bg-orange-950/40 border-orange-500/40 text-orange-300'
                  : 'bg-neutral-900 border-neutral-700 text-neutral-500'
              }`}
            >
              {voiceEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
              <span>VOICE: {voiceEnabled ? 'ON' : 'MUTED'}</span>
            </span>
            <button
              onClick={onClose}
              id="close-jarvis-chat-btn"
              title="Close AI Assistant and return to HUD"
              className="px-3.5 py-1.5 rounded-xl bg-neutral-900/90 border border-neutral-700 hover:border-orange-500 text-neutral-300 hover:text-white flex items-center gap-1.5 font-mono text-xs font-bold transition-all active:scale-95"
            >
              <span>CLOSE</span>
              <X className="w-4 h-4 text-orange-400" />
            </button>
          </div>
        </div>

        {/* Chat Message Scroll Area */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 z-10">
          {chatHistory.map((msg) => {
            const isUser = msg.sender === 'user';
            return (
              <div
                key={msg.id}
                className={`flex items-start gap-3 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}
              >
                <div
                  className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 border ${
                    isUser
                      ? 'bg-neutral-800 border-neutral-600 text-neutral-300'
                      : 'bg-gradient-to-br from-orange-600 to-red-600 border-orange-400 text-white shadow-[0_0_12px_#ff3d00]'
                  }`}
                >
                  {isUser ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                </div>

                <div
                  className={`max-w-[80%] rounded-2xl p-4 border text-sm leading-relaxed ${
                    isUser
                      ? 'bg-neutral-900/90 border-neutral-700 text-white rounded-tr-none'
                      : 'bg-[#1b050b]/90 border-orange-500/30 text-neutral-100 rounded-tl-none shadow-[0_4px_25px_rgba(255,61,0,0.1)] font-sans'
                  }`}
                >
                  <div className="flex items-center justify-between gap-3 mb-1.5 text-[11px] font-mono text-neutral-400">
                    <span className="font-semibold text-orange-400">
                      {isUser ? userName.toUpperCase() : 'A.E.G.I.S. // AI ASSISTANT'}
                    </span>
                    <span>{new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>

                  <p className="whitespace-pre-wrap">{msg.text}</p>

                  {/* Sources / citations if available */}
                  {msg.sources && msg.sources.length > 0 && (
                    <div className="mt-3 pt-2.5 border-t border-orange-500/20 space-y-1.5">
                      <span className="text-[11px] font-mono text-cyan-400 uppercase flex items-center gap-1">
                        <Shield className="w-3 h-3" /> Grounded Intelligence Citations:
                      </span>
                      {msg.sources.map((src, idx) => (
                        <a
                          key={idx}
                          href={src.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-1.5 text-xs text-orange-300 hover:text-orange-200 underline"
                        >
                          <ExternalLink className="w-3 h-3 shrink-0" />
                          <span className="truncate">{src.title}</span>
                        </a>
                      ))}
                    </div>
                  )}

                  {/* Action taken telemetry pill */}
                  {msg.actionTaken && (
                    <div className="mt-3 px-3 py-1.5 rounded-lg bg-orange-950/60 border border-orange-500/40 text-xs font-mono text-orange-300 flex items-center gap-2">
                      <Zap className="w-3.5 h-3.5 text-orange-400 shrink-0 animate-pulse" />
                      <span>{msg.actionTaken.summary}</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          {loading && (
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-orange-600 to-red-600 border border-orange-400 text-white flex items-center justify-center animate-pulse">
                <Bot className="w-4 h-4" />
              </div>
              <div className="px-4 py-3 rounded-2xl bg-[#1b050b]/90 border border-orange-500/30 text-orange-300 text-xs font-mono flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-orange-400 animate-ping" />
                <span>[ A.E.G.I.S. IS ANALYZING QUERY & HUD METRICS... ]</span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Quick Suggestion Chips */}
        <div className="px-5 py-2.5 border-t border-orange-500/20 bg-black/40 z-10">
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            <span className="text-[11px] font-mono text-neutral-400 shrink-0 flex items-center gap-1">
              <HelpCircle className="w-3 h-3 text-orange-500" /> QUICK QUERIES:
            </span>
            {QUICK_PROMPTS.map((prompt, i) => (
              <button
                key={i}
                onClick={() => handleSend(undefined, prompt)}
                className="px-3 py-1 rounded-full bg-neutral-900/80 hover:bg-orange-950/80 border border-orange-500/30 hover:border-orange-500/60 text-xs font-mono text-neutral-300 hover:text-white transition-all shrink-0"
              >
                {prompt}
              </button>
            ))}
          </div>
        </div>

        {/* Input Bar */}
        <form
          onSubmit={(e) => handleSend(e)}
          className="p-4 border-t border-orange-500/30 bg-[#0f0205] flex items-center gap-3 z-10"
        >
          <input
            type="text"
            id="jarvis-chat-input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={`Ask AEGIS anything, ${userName}...`}
            className="flex-1 bg-neutral-900/80 border border-orange-500/30 rounded-xl px-4 py-3 text-white placeholder-neutral-500 text-sm focus:outline-none focus:border-orange-500 font-mono"
          />
          <button
            type="submit"
            disabled={!input.trim() || loading}
            id="jarvis-chat-send-btn"
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-orange-600 to-red-600 text-white font-bold text-xs tracking-wider uppercase flex items-center gap-2 shadow-[0_0_20px_#ff3d00] hover:scale-105 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <span>SEND</span>
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};

export const AegisAIChatModal = JarvisAIChatModal;
