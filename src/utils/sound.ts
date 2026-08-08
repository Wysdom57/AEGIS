/**
 * Futuristic AEGIS Audio & Synthetic Speech Synthesizer
 * Uses native browser Web Audio API & Web Speech API
 */

class AegisAudioEngine {
  private ctx: AudioContext | null = null;

  private getAudioContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioContextClass) {
        this.ctx = new AudioContextClass();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    return this.ctx;
  }

  /**
   * Plays a futuristic HUD telemetry beep
   */
  public playTelemetryBeep(freq = 1200, duration = 0.05, type: OscillatorType = 'sine') {
    const ctx = this.getAudioContext();
    if (!ctx) return;
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.7, ctx.currentTime + duration);

      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch (e) {
      console.warn('Audio play error:', e);
    }
  }

  /**
   * Plays Arc Reactor Power Surge sound
   */
  public playArcPowerSurge() {
    const ctx = this.getAudioContext();
    if (!ctx) return;
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(180, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(840, ctx.currentTime + 0.35);

      gain.gain.setValueAtTime(0.02, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.12, ctx.currentTime + 0.2);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.4);
    } catch (e) {
      console.warn('Audio play error:', e);
    }
  }

  /**
   * Plays Priority Alert / Red Deadline Chime
   */
  public playPriorityAlert() {
    const ctx = this.getAudioContext();
    if (!ctx) return;
    try {
      const playPulse = (start: number, f: number) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(f, ctx.currentTime + start);
        gain.gain.setValueAtTime(0.08, ctx.currentTime + start);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + start + 0.12);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime + start);
        osc.stop(ctx.currentTime + start + 0.12);
      };
      playPulse(0, 880);
      playPulse(0.15, 880);
    } catch (e) {
      console.warn('Audio play error:', e);
    }
  }

  /**
   * Plays AEGIS Tactical Alarm / Clock Chime
   */
  public playAlarmSound() {
    const ctx = this.getAudioContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      [0, 0.25, 0.5, 0.75].forEach((offset, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(idx % 2 === 0 ? 987.77 : 783.99, now + offset);
        gain.gain.setValueAtTime(0.15, now + offset);
        gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.18);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + offset);
        osc.stop(now + offset + 0.18);
      });
    } catch (e) {
      console.warn('Audio play error:', e);
    }
  }

  /**
   * Plays success completion sound
   */
  public playSuccessChime() {
    const ctx = this.getAudioContext();
    if (!ctx) return;
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(523.25, ctx.currentTime); // C5
      osc.frequency.setValueAtTime(659.25, ctx.currentTime + 0.1); // E5
      osc.frequency.setValueAtTime(783.99, ctx.currentTime + 0.2); // G5
      osc.frequency.setValueAtTime(1046.50, ctx.currentTime + 0.3); // C6

      gain.gain.setValueAtTime(0.1, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.6);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.6);
    } catch (e) {
      console.warn('Audio play error:', e);
    }
  }
}

export const aegisAudio = new AegisAudioEngine();
export const jarvisAudio = aegisAudio; // Backward compatibility alias

/**
 * Triggers Arc Reactor high-speed circular pulse & rotation animation across the UI
 */
export function triggerArcReactorSurge(durationMs: number = 4000): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent('aegis-reactor-surge', { detail: { duration: durationMs } })
    );
  }
}

/**
 * AEGIS Synthetic Voice Speaker (Web Speech Synthesis)
 */
export function speakAegis(
  text: string,
  enabled = true,
  onStart?: () => void,
  onEnd?: () => void
): void {
  if (!enabled || typeof window === 'undefined' || !('speechSynthesis' in window)) {
    onEnd?.();
    return;
  }

  try {
    // Trigger visual Arc Reactor circular pulse acceleration
    triggerArcReactorSurge(Math.max(3000, text.length * 70));

    // Cancel previous utterances to avoid queuing delay
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1.05; // Slightly brisk, crisp AEGIS pacing
    utterance.pitch = 0.92; // Authoritative AI assistant tone
    utterance.volume = 0.9;

    // Pick best English voice
    const voices = window.speechSynthesis.getVoices();
    const aegisVoice =
      voices.find((v) => v.lang.includes('en-GB') && v.name.toLowerCase().includes('male')) ||
      voices.find((v) => v.name.toLowerCase().includes('daniel') || v.name.toLowerCase().includes('george')) ||
      voices.find((v) => v.lang.includes('en') && v.name.toLowerCase().includes('google')) ||
      voices.find((v) => v.lang.includes('en'));

    if (aegisVoice) {
      utterance.voice = aegisVoice;
    }

    utterance.onstart = () => onStart?.();
    utterance.onend = () => onEnd?.();
    utterance.onerror = () => onEnd?.();

    window.speechSynthesis.speak(utterance);
  } catch (err) {
    console.warn('Speech synthesis error:', err);
    onEnd?.();
  }
}

export const speakJarvis = speakAegis; // Backward compatibility alias
