import React from 'react';
import { ShieldCheck, Calendar, Sun, Target, ArrowRight, X } from 'lucide-react';
import { Task } from '../types/aegis';
import { aegisAudio, speakAegis } from '../utils/sound';

interface DailyBriefingModalProps {
  isOpen: boolean;
  onClose: () => void;
  userName: string;
  tasks: Task[];
  motivationScore: number;
  streakDays: number;
  voiceEnabled: boolean;
}

const MOTIVATION_QUOTES = [
  {
    quote: 'Sometimes you gotta run before you can walk.',
    author: 'Tony Stark // Mark II Flight Test',
  },
  {
    quote: 'We create our own demons. But we can also build our own armor.',
    author: 'Tony Stark // Mark LXXXV Archival Protocol',
  },
  {
    quote: 'It’s not about how much we lost. It’s about how much we have left to protect.',
    author: 'A.E.G.I.S. Core Wisdom Directive',
  },
  {
    quote: 'No amount of money ever bought a second of time.',
    author: 'Howard Stark // Legacy Files',
  },
];

export const DailyBriefingModal: React.FC<DailyBriefingModalProps> = ({
  isOpen,
  onClose,
  userName,
  tasks,
  motivationScore,
  streakDays,
  voiceEnabled,
}) => {
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const todayStr = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

  const activeTasks = tasks.filter((t) => t.status === 'active');
  const criticalTasks = activeTasks.filter((t) => t.priority === 3);
  const randomQuote = MOTIVATION_QUOTES[Math.floor(Math.random() * MOTIVATION_QUOTES.length)];

  const handleBeginMission = () => {
    aegisAudio.playSuccessChime();
    speakAegis(
      `Mission briefing acknowledged, ${userName}. All HUD telemetry systems online. Let's make it a legendary day.`,
      voiceEnabled
    );
    onClose();
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-3 sm:p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-2xl max-h-[92vh] overflow-y-auto border border-orange-500/50 bg-gradient-to-b from-[#1c040b] via-[#120206] to-[#080103] rounded-2xl p-4 sm:p-6 shadow-[0_0_60px_rgba(255,61,0,0.35)]"
      >
        {/* Animated HUD Grid / Scanline Background */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-orange-600/10 via-transparent to-transparent pointer-events-none" />

        {/* Top bar */}
        <div className="flex items-center justify-between border-b border-orange-500/30 pb-4 mb-5">
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-ping" />
            <span className="text-xs font-mono uppercase tracking-widest text-cyan-400">
              // MISSION BRIEFING // DAY {streakDays + 32} //
            </span>
          </div>
          <button
            onClick={onClose}
            id="briefing-close-btn"
            title="Close briefing and return to AEGIS HUD"
            className="px-3 py-1.5 rounded-xl bg-neutral-900/90 border border-neutral-700 hover:border-orange-500 text-neutral-300 hover:text-white flex items-center gap-1.5 font-mono text-xs font-bold transition-all active:scale-95"
          >
            <span>CLOSE</span>
            <X className="w-4 h-4 text-orange-400" />
          </button>
        </div>

        {/* Main Header */}
        <div className="mb-6">
          <h2 className="text-3xl font-extrabold tracking-tight text-white flex items-center gap-3">
            <span>Good morning, {userName}</span>
            <ShieldCheck className="w-7 h-7 text-orange-500 animate-pulse" />
          </h2>
          <div className="flex flex-wrap items-center gap-4 mt-2 text-xs font-mono text-neutral-400">
            <span className="flex items-center gap-1.5 text-orange-400">
              <Calendar className="w-3.5 h-3.5" /> {todayStr}
            </span>
            <span className="flex items-center gap-1.5 text-cyan-300">
              <Sun className="w-3.5 h-3.5" /> Sector Weather: 72°F // Clear & Nominal
            </span>
            <span className="text-emerald-400 font-semibold">
              Streak: {streakDays} Consecutive Days
            </span>
          </div>
        </div>

        {/* Telemetry Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
          <div className="p-4 rounded-xl bg-orange-950/30 border border-orange-500/30">
            <span className="text-[10px] font-mono text-neutral-400 uppercase">
              Motivation Index
            </span>
            <div className="text-2xl font-bold text-orange-400 font-mono mt-1">
              {motivationScore}%
            </div>
            <span className="text-[11px] text-neutral-400">Mark LXXXV Readiness</span>
          </div>

          <div className="p-4 rounded-xl bg-cyan-950/30 border border-cyan-500/30">
            <span className="text-[10px] font-mono text-neutral-400 uppercase">
              Active Objectives
            </span>
            <div className="text-2xl font-bold text-cyan-300 font-mono mt-1">
              {activeTasks.length}
            </div>
            <span className="text-[11px] text-neutral-400">Pending Execution</span>
          </div>

          <div className="p-4 rounded-xl bg-red-950/30 border border-red-500/40">
            <span className="text-[10px] font-mono text-neutral-400 uppercase">
              Critical Red Alerts
            </span>
            <div className="text-2xl font-bold text-red-400 font-mono mt-1">
              {criticalTasks.length}
            </div>
            <span className="text-[11px] text-neutral-400">Priority 3 Deadlines</span>
          </div>
        </div>

        {/* Quote of the day card */}
        <div className="p-4 rounded-xl bg-neutral-900/60 border border-orange-500/20 mb-6 relative">
          <span className="text-[10px] font-mono uppercase tracking-wider text-orange-400 block mb-1">
            // STARK MOTIVATIONAL DIRECTIVE //
          </span>
          <p className="text-sm font-medium text-white italic">"{randomQuote.quote}"</p>
          <p className="text-xs text-neutral-400 font-mono mt-1.5 text-right">
            — {randomQuote.author}
          </p>
        </div>

        {/* Priority missions preview */}
        <div className="mb-6">
          <h3 className="text-xs font-mono uppercase tracking-wider text-neutral-400 mb-3 flex items-center gap-1.5">
            <Target className="w-3.5 h-3.5 text-orange-500" /> Top Priority Objectives for Today
          </h3>
          <div className="space-y-2 max-h-36 overflow-y-auto pr-1">
            {activeTasks.slice(0, 3).map((task) => (
              <div
                key={task.id}
                className="flex items-center justify-between p-2.5 rounded-lg bg-neutral-900/50 border border-orange-500/20 text-xs font-mono"
              >
                <div className="flex items-center gap-2">
                  <span
                    className={`w-2 h-2 rounded-full ${
                      task.priority === 3 ? 'bg-red-500 animate-pulse' : 'bg-orange-400'
                    }`}
                  />
                  <span className="text-white font-medium">{task.title}</span>
                </div>
                <span className="text-neutral-400 text-[11px]">{task.dueDate || 'Today'}</span>
              </div>
            ))}
            {activeTasks.length === 0 && (
              <p className="text-xs text-neutral-500 font-mono italic">
                No active objectives. You are clear for research & development, Boss.
              </p>
            )}
          </div>
        </div>

        {/* Footer Action */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-orange-500/30 mt-6">
          <span className="text-xs font-mono text-neutral-500">
            AUDIO: {voiceEnabled ? 'ONLINE' : 'MUTED'} // ENCRYPTION: ACTIVE
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              id="briefing-return-hud-btn"
              className="px-4 py-2.5 rounded-xl border border-neutral-700 hover:border-neutral-500 text-neutral-300 hover:text-white font-bold text-xs tracking-wider uppercase transition-all"
            >
              RETURN
            </button>
            <button
              onClick={handleBeginMission}
              id="begin-mission-btn"
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-orange-600 via-red-600 to-orange-600 text-white font-bold text-xs tracking-widest uppercase flex items-center gap-2 shadow-[0_0_25px_#ff3d00] hover:scale-105 transition-all"
            >
              <span>BEGIN MISSION</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
