import React, { useState, useEffect } from 'react';
import { aegisAudio, speakAegis, triggerArcReactorSurge } from '../utils/sound';

export interface ArcReactorLogoProps {
  size?: number;
  power?: number;
  userName?: string;
  voiceEnabled?: boolean;
  isVoiceActive?: boolean;
  onReactorClick?: () => void;
}

export { triggerArcReactorSurge };

export const ArcReactorLogo: React.FC<ArcReactorLogoProps> = ({
  size = 56,
  power = 98.4,
  userName = 'Commander',
  voiceEnabled = true,
  isVoiceActive = false,
  onReactorClick,
}) => {
  const [isSurging, setIsSurging] = useState(false);

  // Listen for global voice command or AEGIS audio surge events
  useEffect(() => {
    const handleSurge = (e: any) => {
      const duration = e?.detail?.duration || 4000;
      setIsSurging(true);
      const timer = setTimeout(() => {
        setIsSurging(false);
      }, duration);
      return () => clearTimeout(timer);
    };

    window.addEventListener('aegis-reactor-surge', handleSurge);
    return () => window.removeEventListener('aegis-reactor-surge', handleSurge);
  }, []);

  const activeSurge = isSurging || isVoiceActive;

  const handleClick = () => {
    setIsSurging(true);
    aegisAudio.playArcPowerSurge();
    speakAegis(
      `Arc Reactor output nominal at ${power} percent. A.E.G.I.S. online, ${userName}.`,
      voiceEnabled
    );
    if (onReactorClick) {
      onReactorClick();
    }
    setTimeout(() => {
      setIsSurging(false);
    }, 4000);
  };

  return (
    <div
      onClick={handleClick}
      title={
        activeSurge
          ? 'ARC REACTOR OVERCHARGE // VOICE COMMAND ACTIVE'
          : 'Click to trigger Arc Reactor Power Surge diagnostic'
      }
      className={`relative flex items-center justify-center cursor-pointer group select-none transition-transform hover:scale-105 active:scale-95 ${
        activeSurge ? 'scale-105' : ''
      }`}
      style={{ width: size, height: size }}
    >
      {/* Outer Glow Halo */}
      <div
        className={`absolute inset-0 rounded-full transition-all duration-300 ${
          activeSurge
            ? 'bg-gradient-to-r from-cyan-500/50 via-orange-500/60 to-cyan-500/50 blur-lg scale-110 animate-arc-circular-pulse'
            : 'bg-orange-600/20 blur-md group-hover:bg-orange-500/40'
        }`}
      />

      {/* Expanding Surge Ripple Wave when Active/Voice Command */}
      {activeSurge && (
        <>
          <div className="absolute inset-0 rounded-full border-2 border-cyan-400/80 shadow-[0_0_15px_#00f0ff] animate-arc-surge-ripple pointer-events-none" />
          <div className="absolute inset-0 rounded-full border border-orange-500/60 animate-[ping_1.5s_cubic-bezier(0,0,0.2,1)_infinite] pointer-events-none" />
        </>
      )}

      {/* Rotating Outer Hex / Dashed Ring */}
      <div
        className={`absolute inset-0 rounded-full border-dashed transition-all duration-300 ${
          activeSurge
            ? 'border-2 border-cyan-400 shadow-[0_0_12px_#00f0ff,inset_0_0_8px_#ff3d00] animate-arc-spin-fast'
            : 'border border-orange-500/40 animate-[spin_12s_linear_infinite]'
        }`}
      />

      {/* Rotating Counter-Clockwise Inner Ring */}
      <div
        className={`absolute inset-1 rounded-full transition-all duration-300 ${
          activeSurge
            ? 'border border-orange-400 shadow-[0_0_10px_#ff3d00] animate-arc-spin-reverse-fast'
            : 'border border-cyan-400/30 animate-[spin_8s_linear_infinite_reverse]'
        }`}
      />

      {/* Inner Pulsing Core Ring */}
      <div
        className={`absolute inset-2 rounded-full border-2 flex items-center justify-center transition-all duration-300 ${
          activeSurge
            ? 'border-cyan-300 bg-cyan-950/50 shadow-[0_0_25px_#00f0ff,0_0_40px_#ff3d00] animate-arc-circular-pulse'
            : 'border-orange-500/80 shadow-[0_0_15px_#ff3d00] animate-pulse'
        }`}
      >
        {/* Core Center Energy Dot */}
        <div
          className={`rounded-full transition-all duration-300 ${
            activeSurge
              ? 'w-3.5 h-3.5 bg-white shadow-[0_0_20px_#ffffff,0_0_30px_#00f0ff] scale-125 animate-ping'
              : 'w-2.5 h-2.5 bg-cyan-300 shadow-[0_0_12px_#00f0ff] group-hover:scale-125'
          }`}
        />
      </div>

      {/* Telemetry Corner Ticks */}
      <div
        className={`absolute -top-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full transition-all ${
          activeSurge
            ? 'bg-cyan-300 shadow-[0_0_10px_#00f0ff] scale-150'
            : 'bg-orange-400 shadow-[0_0_5px_#ff3d00]'
        }`}
      />
      <div
        className={`absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full transition-all ${
          activeSurge
            ? 'bg-cyan-300 shadow-[0_0_10px_#00f0ff] scale-150'
            : 'bg-orange-400 shadow-[0_0_5px_#ff3d00]'
        }`}
      />
      <div
        className={`absolute top-1/2 -left-1 -translate-y-1/2 w-1 h-1 rounded-full transition-all ${
          activeSurge
            ? 'bg-orange-400 shadow-[0_0_10px_#ff3d00] scale-150'
            : 'bg-cyan-400/40'
        }`}
      />
      <div
        className={`absolute top-1/2 -right-1 -translate-y-1/2 w-1 h-1 rounded-full transition-all ${
          activeSurge
            ? 'bg-orange-400 shadow-[0_0_10px_#ff3d00] scale-150'
            : 'bg-cyan-400/40'
        }`}
      />
    </div>
  );
};
