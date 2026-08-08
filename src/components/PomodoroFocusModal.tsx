import React, { useState, useEffect } from 'react';
import { X, Play, Pause, RotateCcw, Volume2, VolumeX, Flame } from 'lucide-react';
import { aegisAudio, speakAegis } from '../utils/sound';

interface PomodoroFocusModalProps {
  isOpen: boolean;
  onClose: () => void;
  userName: string;
  voiceEnabled: boolean;
  onCompleteSession: (minutes: number) => void;
}

export const PomodoroFocusModal: React.FC<PomodoroFocusModalProps> = ({
  isOpen,
  onClose,
  userName,
  voiceEnabled,
  onCompleteSession,
}) => {
  const [durationMin, setDurationMin] = useState(25);
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [isActive, setIsActive] = useState(false);
  const [ambientAudio, setAmbientAudio] = useState(true);

  useEffect(() => {
    setSecondsLeft(durationMin * 60);
    setIsActive(false);
  }, [durationMin]);

  useEffect(() => {
    let timer: NodeJS.Timeout | undefined;
    if (isActive && secondsLeft > 0) {
      timer = setInterval(() => {
        setSecondsLeft((prev) => prev - 1);
        if (ambientAudio && secondsLeft % 60 === 0) {
          aegisAudio.playTelemetryBeep(1000, 0.03);
        }
      }, 1000);
    } else if (isActive && secondsLeft === 0) {
      setIsActive(false);
      aegisAudio.playSuccessChime();
      speakAegis(
        `Focus sequence complete, ${userName}. 25 minutes of high-efficiency output recorded into your motivation telemetry.`,
        voiceEnabled
      );
      onCompleteSession(durationMin);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [isActive, secondsLeft, ambientAudio, durationMin, userName, voiceEnabled, onCompleteSession]);

  if (!isOpen) return null;

  const minutes = Math.floor(secondsLeft / 60);
  const seconds = secondsLeft % 60;
  const progressPercent = ((durationMin * 60 - secondsLeft) / (durationMin * 60)) * 100;

  const handleStartPause = () => {
    if (!isActive) {
      aegisAudio.playArcPowerSurge();
      speakAegis(`Engaging ${durationMin} minute AEGIS focus protocol. Let's build, ${userName}.`, voiceEnabled);
    } else {
      aegisAudio.playTelemetryBeep(880, 0.05);
    }
    setIsActive(!isActive);
  };

  const handleReset = () => {
    setIsActive(false);
    setSecondsLeft(durationMin * 60);
    aegisAudio.playTelemetryBeep(600, 0.05);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md p-4">
      <div className="relative w-full max-w-lg border border-orange-500/50 bg-gradient-to-b from-[#180309] to-[#0c0104] rounded-2xl p-8 shadow-[0_0_70px_rgba(255,61,0,0.35)] text-center overflow-hidden">
        {/* Animated HUD Grid */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-orange-600/10 via-transparent to-transparent pointer-events-none" />

        <div className="flex items-center justify-between border-b border-orange-500/30 pb-4 mb-6">
          <div className="flex items-center gap-2">
            <Flame className="w-5 h-5 text-orange-400 animate-pulse" />
            <span className="text-xs font-mono uppercase tracking-widest text-orange-400">
              // AEGIS ARC REACTOR FOCUS TIMER //
            </span>
          </div>
          <button
            onClick={onClose}
            id="close-pomodoro-btn"
            className="p-1 rounded-lg text-neutral-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Circular Countdown Display */}
        <div className="relative flex items-center justify-center my-8">
          {/* Rotating outer rings */}
          <div
            className={`absolute w-64 h-64 rounded-full border border-orange-500/30 ${
              isActive ? 'animate-[spin_10s_linear_infinite]' : ''
            }`}
          />
          <div
            className={`absolute w-56 h-56 rounded-full border border-dashed border-cyan-400/40 ${
              isActive ? 'animate-[spin_6s_linear_infinite_reverse]' : ''
            }`}
          />

          {/* Progress Ring Container */}
          <div className="relative z-10 w-48 h-48 rounded-full bg-black/60 border-2 border-orange-500/80 shadow-[0_0_35px_#ff3d00] flex flex-col items-center justify-center">
            <span className="text-5xl font-extrabold text-white font-mono tracking-wider">
              {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
            </span>
            <span className="text-xs font-mono text-cyan-400 mt-1 uppercase">
              {isActive ? '// TELEMETRY ACTIVE // ' : '// SYSTEM READY //'}
            </span>
            <span className="text-[11px] font-mono text-neutral-400 mt-1">
              {Math.round(progressPercent)}% COMPLETED
            </span>
          </div>
        </div>

        {/* Preset duration selectors */}
        <div className="flex items-center justify-center gap-3 mb-8">
          {[15, 25, 45, 60].map((min) => (
            <button
              key={min}
              disabled={isActive}
              onClick={() => setDurationMin(min)}
              className={`px-3.5 py-1.5 rounded-lg border text-xs font-mono transition-all ${
                durationMin === min
                  ? 'bg-orange-600 border-orange-400 text-white shadow-[0_0_12px_#ff3d00]'
                  : 'bg-neutral-900/80 border-orange-500/30 text-neutral-400 hover:text-white'
              }`}
            >
              {min} MIN
            </button>
          ))}
        </div>

        {/* Action Controls */}
        <div className="flex items-center justify-center gap-4">
          <button
            onClick={handleStartPause}
            id="start-pause-focus-btn"
            className="px-8 py-3.5 rounded-xl bg-gradient-to-r from-orange-600 via-red-600 to-orange-600 hover:scale-105 text-white font-bold text-xs tracking-widest uppercase flex items-center gap-2 shadow-[0_0_25px_#ff3d00] transition-all"
          >
            {isActive ? (
              <>
                <Pause className="w-4 h-4" />
                <span>PAUSE SESSION</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4" />
                <span>ENGAGE FOCUS</span>
              </>
            )}
          </button>

          <button
            onClick={handleReset}
            id="reset-focus-btn"
            title="Reset timer"
            className="p-3.5 rounded-xl bg-neutral-900 border border-orange-500/40 text-orange-400 hover:text-white transition-all"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          <button
            onClick={() => setAmbientAudio(!ambientAudio)}
            id="toggle-focus-audio-btn"
            title={ambientAudio ? 'Mute telemetry sounds' : 'Enable telemetry sounds'}
            className={`p-3.5 rounded-xl border transition-all ${
              ambientAudio
                ? 'bg-orange-950 border-orange-500/60 text-orange-300'
                : 'bg-neutral-900 border-neutral-700 text-neutral-500'
            }`}
          >
            {ambientAudio ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>
        </div>
      </div>
    </div>
  );
};
