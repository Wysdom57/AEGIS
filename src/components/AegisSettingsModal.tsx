import React, { useState } from 'react';
import {
  X,
  ShieldCheck,
  Fingerprint,
  Volume2,
  Lock,
  Download,
  Upload,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import { AegisSettings } from '../types/aegis';
import { exportAegisBackupJSON, importAegisBackupJSON } from '../utils/storage';
import { jarvisAudio, speakJarvis } from '../utils/sound';

interface AegisSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: AegisSettings;
  onSaveSettings: (settings: AegisSettings) => void;
  onBiometricLockNow: () => void;
}

export const AegisSettingsModal: React.FC<AegisSettingsModalProps> = ({
  isOpen,
  onClose,
  settings,
  onSaveSettings,
  onBiometricLockNow,
}) => {
  const [userName, setUserName] = useState(settings.userName);
  const [voiceEnabled, setVoiceEnabled] = useState(settings.voiceEnabled);
  const [soundEffectsEnabled, setSoundEffectsEnabled] = useState(settings.soundEffectsEnabled);
  const [biometricRequired, setBiometricRequired] = useState(settings.biometricRequired);
  const [themeStyle, setThemeStyle] = useState(settings.themeStyle);
  const [backupMsg, setBackupMsg] = useState('');

  if (!isOpen) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const updated: AegisSettings = {
      ...settings,
      userName: userName.trim() || 'Tony Stark',
      voiceEnabled,
      soundEffectsEnabled,
      biometricRequired,
      themeStyle,
    };
    jarvisAudio.playSuccessChime();
    speakJarvis('AEGIS system parameters re-configured and saved to encrypted vault.', voiceEnabled);
    onSaveSettings(updated);
    onClose();
  };

  const handleExport = () => {
    const jsonStr = exportAegisBackupJSON();
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `AEGIS_MARK_LXXXV_BACKUP_${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setBackupMsg('Backup downloaded successfully (AES-256 Local Format)');
    setTimeout(() => setBackupMsg(''), 4000);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      const content = evt.target?.result as string;
      const ok = importAegisBackupJSON(content);
      if (ok) {
        setBackupMsg('Archive restored successfully. Refreshing telemetry...');
        jarvisAudio.playSuccessChime();
        setTimeout(() => {
          window.location.reload();
        }, 1200);
      } else {
        setBackupMsg('Failed: Invalid AEGIS JSON archive format.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4">
      <div className="relative w-full max-w-xl border border-orange-500/50 bg-gradient-to-b from-[#180408] to-[#0c0104] rounded-2xl p-6 shadow-[0_0_60px_rgba(255,61,0,0.3)] max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-orange-500/30 pb-4 mb-6">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-orange-400" />
            <h3 className="text-base font-bold text-white tracking-wider font-mono">
              // A.E.G.I.S. SYSTEM &amp; SECURITY CONFIGURATION //
            </h3>
          </div>
          <button
            onClick={onClose}
            id="close-settings-modal-btn"
            className="p-1 rounded-lg text-neutral-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSave} className="space-y-6">
          {/* Section 1: Identity & Voice */}
          <div className="p-4 rounded-xl bg-neutral-900/60 border border-orange-500/30 space-y-4">
            <h4 className="text-xs font-mono uppercase tracking-wider text-orange-400 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" /> Identity &amp; Synthetic Voice Protocol
            </h4>

            <div>
              <label className="block text-xs font-mono text-neutral-400 uppercase mb-1">
                Commander Name / Salutation
              </label>
              <input
                type="text"
                id="user-name-input"
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                placeholder="Tony Stark"
                className="w-full bg-black/60 border border-orange-500/30 rounded-xl px-4 py-2 text-white text-sm font-mono focus:outline-none focus:border-orange-500"
              />
            </div>

            <div className="flex items-center justify-between pt-2">
              <div>
                <span className="text-sm font-medium text-white block">AEGIS Synthetic Speech</span>
                <span className="text-xs text-neutral-400 font-mono">
                  Crisp British-accented vocal notifications &amp; briefings
                </span>
              </div>
              <input
                type="checkbox"
                id="voice-toggle-checkbox"
                checked={voiceEnabled}
                onChange={(e) => setVoiceEnabled(e.target.checked)}
                className="w-5 h-5 rounded border-orange-500 text-orange-600 focus:ring-0 cursor-pointer"
              />
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-orange-500/10">
              <div>
                <span className="text-sm font-medium text-white block">HUD Sound Telemetry</span>
                <span className="text-xs text-neutral-400 font-mono">
                  Arc reactor pulses, telemetry beeps, and countdown chimes
                </span>
              </div>
              <input
                type="checkbox"
                id="sound-effects-checkbox"
                checked={soundEffectsEnabled}
                onChange={(e) => setSoundEffectsEnabled(e.target.checked)}
                className="w-5 h-5 rounded border-orange-500 text-orange-600 focus:ring-0 cursor-pointer"
              />
            </div>
          </div>

          {/* Section 2: Biometric & Encryption Security */}
          <div className="p-4 rounded-xl bg-neutral-900/60 border border-orange-500/30 space-y-4">
            <h4 className="text-xs font-mono uppercase tracking-wider text-red-400 flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5" /> Edge Vault &amp; Biometric Security
            </h4>

            <div className="flex items-center justify-between">
              <div>
                <span className="text-sm font-medium text-white block">
                  Require Biometric Authentication on Launch
                </span>
                <span className="text-xs text-neutral-400 font-mono">
                  Tony Stark fingerprint clearance required to view missions
                </span>
              </div>
              <input
                type="checkbox"
                id="biometric-req-checkbox"
                checked={biometricRequired}
                onChange={(e) => setBiometricRequired(e.target.checked)}
                className="w-5 h-5 rounded border-orange-500 text-orange-600 focus:ring-0 cursor-pointer"
              />
            </div>

            <div className="pt-2 flex items-center justify-between border-t border-orange-500/10">
              <div>
                <span className="text-xs font-mono text-emerald-400 block">
                  ENCRYPTION STATUS: AES-256-GCM LOCAL VAULT ACTIVE
                </span>
                <span className="text-[11px] text-neutral-400 font-mono">
                  Zero cloud telemetry storage // 100% On-device privacy
                </span>
              </div>
              <button
                type="button"
                onClick={onBiometricLockNow}
                className="px-3 py-1.5 rounded-lg bg-red-950/60 border border-red-500/50 hover:bg-red-900/60 text-red-300 text-xs font-mono flex items-center gap-1"
              >
                <Fingerprint className="w-3.5 h-3.5" />
                <span>LOCK NOW</span>
              </button>
            </div>
          </div>

          {/* Section 3: Data Backup & Offline Device Sync */}
          <div className="p-4 rounded-xl bg-neutral-900/60 border border-orange-500/30 space-y-4">
            <h4 className="text-xs font-mono uppercase tracking-wider text-cyan-400 flex items-center gap-1.5">
              <RefreshCw className="w-3.5 h-3.5" /> Offline Device Sync &amp; Backup
            </h4>
            <p className="text-xs text-neutral-400 font-mono">
              Export encrypted JSON archive to sync across your Android devices or PC without any third-party cloud.
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleExport}
                id="export-backup-btn"
                className="px-4 py-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 border border-orange-500/30 text-xs font-mono text-white flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5 text-orange-400" />
                <span>EXPORT ARCHIVE (.JSON)</span>
              </button>

              <label className="px-4 py-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 border border-cyan-500/30 text-xs font-mono text-white flex items-center gap-1.5 cursor-pointer">
                <Upload className="w-3.5 h-3.5 text-cyan-400" />
                <span>RESTORE FROM BACKUP</span>
                <input
                  type="file"
                  accept=".json"
                  onChange={handleImport}
                  className="hidden"
                />
              </label>
            </div>

            {backupMsg && (
              <p className="text-xs font-mono text-cyan-300 bg-cyan-950/40 border border-cyan-500/40 p-2 rounded-lg">
                {backupMsg}
              </p>
            )}
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-orange-500/20">
            <button
              type="button"
              onClick={onClose}
              id="cancel-settings-btn"
              className="px-4 py-2 rounded-xl text-xs font-mono text-neutral-400 hover:text-white"
            >
              CANCEL
            </button>
            <button
              type="submit"
              id="save-settings-btn"
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-orange-600 to-red-600 text-white font-bold text-xs tracking-widest uppercase font-mono shadow-[0_0_20px_#ff3d00]"
            >
              SAVE PARAMETERS
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
