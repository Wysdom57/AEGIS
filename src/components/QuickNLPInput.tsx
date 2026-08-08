import React, { useState, useEffect } from 'react';
import { Send, Mic, MicOff, Calendar, CheckSquare, Zap, AlertTriangle } from 'lucide-react';
import { parseNaturalLanguageCommand, ParsedNLPResult } from '../utils/nlpParser';
import { aegisAudio, speakAegis } from '../utils/sound';

interface QuickNLPInputProps {
  onScheduleItem: (result: ParsedNLPResult) => void;
  voiceEnabled: boolean;
}

export const QuickNLPInput: React.FC<QuickNLPInputProps> = ({
  onScheduleItem,
  voiceEnabled,
}) => {
  const [text, setText] = useState('');
  const [parsed, setParsed] = useState<ParsedNLPResult | null>(null);
  const [isListening, setIsListening] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined' && ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window)) {
      setSpeechSupported(true);
    }
  }, []);

  useEffect(() => {
    if (!text.trim()) {
      setParsed(null);
      return;
    }
    const result = parseNaturalLanguageCommand(text);
    setParsed(result);
  }, [text]);

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!text.trim()) return;
    const result = parseNaturalLanguageCommand(text);
    aegisAudio.playTelemetryBeep(1400, 0.08);
    speakAegis(
      `Scheduled ${result.type === 'calendar_event' ? 'calendar meeting' : 'priority task'}: ${
        result.title
      } for ${result.dueDateStr}.`,
      voiceEnabled
    );
    onScheduleItem(result);
    setText('');
    setParsed(null);
  };

  const handleVoiceToggle = () => {
    if (!speechSupported || typeof window === 'undefined') return;

    if (isListening) {
      setIsListening(false);
      return;
    }

    try {
      const SpeechRecognitionClass =
        (window as any).SpeechRecognition ||
        (window as any).webkitSpeechRecognition;

      const recognition = new SpeechRecognitionClass();
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onstart = () => {
        setIsListening(true);
        aegisAudio.playTelemetryBeep(880, 0.05);
      };

      recognition.onresult = (event: any) => {
        let transcript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          transcript += event.results[i][0].transcript;
        }
        setText(transcript);
      };

      recognition.onerror = (event: any) => {
        console.warn('Speech recognition error:', event.error);
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognition.start();
    } catch (err) {
      console.warn('Speech engine start failed:', err);
      setIsListening(false);
    }
  };

  const getCategoryColor = (cat: string) => {
    switch (cat) {
      case 'urgent':
        return 'text-red-400 bg-red-950/40 border-red-500/50';
      case 'stark_tech':
        return 'text-cyan-400 bg-cyan-950/40 border-cyan-500/50';
      case 'fitness':
        return 'text-amber-400 bg-amber-950/40 border-amber-500/50';
      case 'health':
        return 'text-emerald-400 bg-emerald-950/40 border-emerald-500/50';
      default:
        return 'text-orange-400 bg-orange-950/40 border-orange-500/50';
    }
  };

  return (
    <div className="w-full bg-[#130308]/90 border border-orange-500/30 rounded-xl p-3 shadow-[0_0_20px_rgba(255,61,0,0.15)] relative backdrop-blur-md">
      <form onSubmit={handleSubmit} className="flex items-center gap-2">
        <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-orange-500/10 border border-orange-500/30 text-orange-400">
          <Zap className="w-4 h-4 animate-pulse" />
        </div>

        <input
          type="text"
          id="nlp-schedule-input"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Type 'remind me tomorrow at 4pm to review Stark Industries contract' or speak..."
          className="flex-1 bg-transparent border-none text-white placeholder-neutral-500 text-sm focus:outline-none focus:ring-0 font-mono"
        />

        {speechSupported && (
          <button
            type="button"
            onClick={handleVoiceToggle}
            id="nlp-mic-btn"
            title={isListening ? 'Stop listening' : 'Speak command to AEGIS'}
            className={`p-2 rounded-lg border transition-all ${
              isListening
                ? 'bg-red-600 border-red-400 text-white animate-pulse shadow-[0_0_15px_#ff0000]'
                : 'bg-neutral-900/60 border-orange-500/30 text-orange-400 hover:bg-orange-500/20'
            }`}
          >
            {isListening ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
          </button>
        )}

        <button
          type="submit"
          disabled={!text.trim()}
          id="nlp-submit-btn"
          className="px-4 py-2 rounded-lg bg-gradient-to-r from-orange-600 to-red-600 text-white font-semibold text-xs tracking-wider flex items-center gap-1.5 shadow-[0_0_15px_#ff3d00] hover:from-orange-500 hover:to-red-500 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <span>SCHEDULE</span>
          <Send className="w-3.5 h-3.5" />
        </button>
      </form>

      {/* Real-time NLP parsing badge */}
      {parsed && (
        <div className="mt-2.5 pt-2 border-t border-orange-500/20 flex flex-wrap items-center gap-2 text-[11px] font-mono">
          <span className="text-neutral-400 uppercase">// NLP Auto-Parsed:</span>

          <span className="flex items-center gap-1 px-2 py-0.5 rounded border text-cyan-400 bg-cyan-950/40 border-cyan-500/40">
            {parsed.type === 'calendar_event' ? (
              <>
                <Calendar className="w-3 h-3" /> Meeting / Event
              </>
            ) : (
              <>
                <CheckSquare className="w-3 h-3" /> Priority Task
              </>
            )}
          </span>

          <span
            className={`px-2 py-0.5 rounded border uppercase font-medium ${getCategoryColor(
              parsed.category
            )}`}
          >
            {parsed.category.replace('_', ' ')}
          </span>

          <span className="px-2 py-0.5 rounded border text-orange-300 bg-orange-950/40 border-orange-500/40">
            Due: {parsed.dueDateStr}
          </span>

          {parsed.priority === 3 && (
            <span className="flex items-center gap-1 px-2 py-0.5 rounded border text-red-300 bg-red-950/60 border-red-500 animate-pulse">
              <AlertTriangle className="w-3 h-3" /> CRITICAL PRIORITY
            </span>
          )}
        </div>
      )}
    </div>
  );
};
