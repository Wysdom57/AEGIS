import React, { useState } from 'react';
import { Fingerprint, ShieldCheck, Lock, ShieldAlert } from 'lucide-react';
import { jarvisAudio, speakJarvis } from '../utils/sound';

interface BiometricLockModalProps {
  userName: string;
  voiceEnabled: boolean;
  onUnlock: () => void;
}

export const BiometricLockModal: React.FC<BiometricLockModalProps> = ({
  userName,
  voiceEnabled,
  onUnlock,
}) => {
  const [scanning, setScanning] = useState(false);
  const [error, setError] = useState(false);

  const handleScan = () => {
    if (scanning) return;
    setScanning(true);
    setError(false);
    jarvisAudio.playArcPowerSurge();

    setTimeout(() => {
      // Successful biometric simulation
      jarvisAudio.playSuccessChime();
      speakJarvis(
        `Biometric fingerprint signature confirmed. Welcome back, ${userName}. All AEGIS protocols unlocked.`,
        voiceEnabled
      );
      setScanning(false);
      onUnlock();
    }, 1400);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md p-4">
      <div className="relative w-full max-w-md border border-orange-500/40 bg-gradient-to-b from-[#180309] to-[#0d0105] rounded-2xl p-8 shadow-[0_0_50px_rgba(255,61,0,0.3)] text-center overflow-hidden">
        {/* Animated Scanline overlay */}
        <div className="absolute inset-0 bg-[linear-gradient(to_bottom,transparent_50%,rgba(255,61,0,0.05)_51%)] bg-[length:100%_4px] pointer-events-none" />

        {/* Top Header */}
        <div className="flex items-center justify-center gap-2 mb-4">
          <ShieldAlert className="w-5 h-5 text-orange-500 animate-pulse" />
          <span className="text-xs uppercase tracking-widest text-orange-400 font-mono">
            // A.E.G.I.S. SECURITY PROTOCOL //
          </span>
        </div>

        <h2 className="text-2xl font-bold tracking-tight text-white mb-2">
          BIOMETRIC AUTHENTICATION
        </h2>
        <p className="text-xs text-neutral-400 mb-8 max-w-xs mx-auto">
          Tony Stark security clearance required. Touch fingerprint scanner to decrypt local AES-256
          vault.
        </p>

        {/* Fingerprint Scanner Circle */}
        <div className="relative flex items-center justify-center my-6">
          {/* Rotating halo */}
          <div
            className={`absolute w-36 h-36 rounded-full border border-orange-500/30 ${
              scanning ? 'animate-spin border-cyan-400' : 'animate-pulse'
            }`}
          />
          <div
            className={`absolute w-28 h-28 rounded-full border border-dashed border-orange-500/50 ${
              scanning ? 'animate-[spin_4s_linear_infinite_reverse] border-cyan-300' : ''
            }`}
          />

          <button
            onClick={handleScan}
            disabled={scanning}
            id="biometric-fingerprint-btn"
            className="relative z-10 w-24 h-24 rounded-full bg-gradient-to-br from-orange-600 to-red-700 hover:from-orange-500 hover:to-red-600 flex items-center justify-center shadow-[0_0_25px_#ff3d00] transition-all transform hover:scale-105 active:scale-95 disabled:opacity-80"
          >
            {scanning ? (
              <ShieldCheck className="w-10 h-10 text-cyan-200 animate-pulse" />
            ) : (
              <Fingerprint className="w-10 h-10 text-white" />
            )}
          </button>
        </div>

        {/* Scanning text */}
        <div className="h-6 mt-4">
          {scanning ? (
            <p className="text-xs font-mono tracking-widest text-cyan-400 animate-pulse">
              [ SCANNING BIOMETRIC SIGNATURE... ]
            </p>
          ) : error ? (
            <p className="text-xs font-mono tracking-widest text-red-500">
              [ ACCESS DENIED - TRY AGAIN ]
            </p>
          ) : (
            <p className="text-xs font-mono tracking-widest text-orange-400">
              [ TAP SCANNER TO UNLOCK ]
            </p>
          )}
        </div>

        <div className="mt-8 pt-4 border-t border-orange-500/20 flex items-center justify-between text-[11px] text-neutral-500 font-mono">
          <span className="flex items-center gap-1">
            <Lock className="w-3 h-3 text-orange-500" /> AES-256-GCM LOCAL
          </span>
          <span>SYSTEM // MARK LXXXV</span>
        </div>
      </div>
    </div>
  );
};
