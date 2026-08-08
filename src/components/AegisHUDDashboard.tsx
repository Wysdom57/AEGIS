import React, { useState, useEffect } from 'react';
import {
  ShieldAlert,
  Zap,
  Activity,
  Radio,
  Cpu,
  Target,
  Globe,
  BarChart3,
  Sliders,
  Terminal,
  Volume2,
} from 'lucide-react';
import { AegisSettings, Task, CalendarEvent } from '../types/aegis';
import { aegisAudio, speakAegis } from '../utils/sound';
import { getCachedCity } from '../utils/geolocation';

interface AegisHUDDashboardProps {
  userName: string;
  tasks: Task[];
  events: CalendarEvent[];
  arcPower: number;
  motivationScore: number;
  voiceEnabled: boolean;
  onOpenChat: () => void;
  onOpenScheduleModal: (task?: Task) => void;
}

export const AegisHUDDashboard: React.FC<AegisHUDDashboardProps> = ({
  userName,
  tasks,
  events,
  arcPower,
  motivationScore,
  voiceEnabled,
  onOpenChat,
  onOpenScheduleModal,
}) => {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [telemetryPulse, setTelemetryPulse] = useState(0);
  const [audioWaves, setAudioWaves] = useState<number[]>([40, 65, 30, 85, 50, 70, 90, 45, 60, 35, 80, 55, 75, 40]);

  useEffect(() => {
    const clockTimer = setInterval(() => {
      setCurrentTime(new Date());
      setTelemetryPulse((prev) => (prev + 1) % 100);
      setAudioWaves(
        Array.from({ length: 14 }, () => Math.floor(25 + Math.random() * 70))
      );
    }, 1000);
    return () => clearInterval(clockTimer);
  }, []);

  const handleCoreClick = () => {
    aegisAudio.playArcPowerSurge();
    const activeTasks = tasks.filter((t) => t.status === 'active').length;
    speakAegis(
      `AEGIS Tactical HUD diagnostic nominal. Arc Reactor power at ${arcPower} percent. ${activeTasks} active missions queued, Commander ${userName}.`,
      voiceEnabled
    );
  };

  const activeTasks = tasks.filter((t) => t.status === 'active');
  const criticalTasks = activeTasks.filter((t) => t.priority === 3);

  return (
    <div className="w-full bg-[#0d0105] border border-orange-500/40 rounded-2xl p-4 sm:p-6 shadow-[0_0_80px_rgba(255,61,0,0.25)] relative overflow-hidden font-mono select-none">
      {/* Top Precision Telemetry Ruler */}
      <div className="w-full h-3 border-b border-orange-500/30 flex items-center justify-between opacity-70 mb-4 overflow-hidden">
        {Array.from({ length: 48 }).map((_, idx) => (
          <div
            key={idx}
            className={`w-[1px] bg-orange-500/70 ${idx % 5 === 0 ? 'h-3' : 'h-1.5'}`}
          />
        ))}
      </div>

      {/* Main HUD Three-Column Layout: Left Circuitry, Center Reactor Core, Right Circuitry */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
        
        {/* ================= LEFT CIRCUITRY & TELEMETRY ================= */}
        <div className="lg:col-span-3 space-y-4">
          {/* Top Left Line Chart Box */}
          <div className="border border-orange-500/40 bg-black/60 rounded p-2.5 shadow-[0_0_15px_rgba(255,61,0,0.15)]">
            <div className="flex items-center justify-between text-[10px] text-orange-400 mb-1">
              <span>SUPPORT GENERATOR</span>
              <span className="text-cyan-400 font-bold">{arcPower}%</span>
            </div>
            {/* SVG Telemetry Wave */}
            <svg className="w-full h-12 stroke-orange-500 fill-orange-500/10" viewBox="0 0 200 50">
              <path
                d="M0,40 L15,35 L30,25 L45,38 L60,15 L75,20 L90,30 L105,10 L120,25 L135,18 L150,35 L165,22 L180,30 L200,38 L200,50 L0,50 Z"
                strokeWidth="1.5"
              />
              <path
                d="M0,40 L15,35 L30,25 L45,38 L60,15 L75,20 L90,30 L105,10 L120,25 L135,18 L150,35 L165,22 L180,30 L200,38"
                fill="none"
                strokeWidth="2"
                className="stroke-orange-400 animate-pulse"
              />
            </svg>
            <div className="flex justify-between text-[8px] text-neutral-500 mt-1">
              <span>00</span><span>20</span><span>40</span><span>60</span><span>80</span><span>100</span>
            </div>
          </div>

          {/* Circuitry Line Diagram Left */}
          <div className="relative border-l-2 border-orange-500/60 pl-3 py-2 space-y-1.5 hidden sm:block">
            <div className="flex items-center gap-2">
              <div className="w-2 h-0.5 bg-orange-400" />
              <div className="h-[1px] flex-1 bg-orange-500/40" />
              <span className="text-[9px] text-orange-400 uppercase tracking-widest">CORE POWER // NOMINAL</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-0.5 bg-cyan-400" />
              <div className="h-[1px] flex-1 bg-cyan-500/40" />
              <span className="text-[9px] text-cyan-400 uppercase tracking-widest">ENCRYPTION // AES-256</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-0.5 bg-orange-400" />
              <div className="h-[1px] flex-1 bg-orange-500/40" />
              <span className="text-[9px] text-orange-400 uppercase tracking-widest">TASKS ACTIVE // {activeTasks.length}</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-0.5 bg-red-500 animate-pulse" />
              <div className="h-[1px] flex-1 bg-red-500/40" />
              <span className="text-[9px] text-red-400 uppercase tracking-widest">CRITICAL // {criticalTasks.length}</span>
            </div>
          </div>

          {/* Circular 16-segment status ring */}
          <div className="flex items-center justify-between bg-black/40 border border-orange-500/30 rounded p-3">
            <div className="relative w-14 h-14 flex items-center justify-center">
              <div className="absolute inset-0 rounded-full border border-orange-500/40 border-dashed animate-[spin_20s_linear_infinite]" />
              <div className="absolute inset-1 rounded-full border border-cyan-400/30 animate-[spin_10s_linear_infinite_reverse]" />
              <div className="w-3 h-3 rounded-full bg-orange-500 shadow-[0_0_8px_#ff3d00]" />
            </div>
            <div className="text-right">
              <div className="text-xs font-bold text-orange-400 tracking-wider">CONTROL UNIT</div>
              <div className="text-[10px] text-neutral-400">STARK PROTOCOL MK-85</div>
              <div className="text-[10px] text-cyan-300 font-bold mt-0.5">MOTIVATION {motivationScore}%</div>
            </div>
          </div>
        </div>

        {/* ================= CENTER RADAR / REACTOR CORE ================= */}
        <div className="lg:col-span-6 flex flex-col items-center justify-center py-4 relative">
          {/* Digital Time & Telemetry Counters */}
          <div className="flex items-center justify-between w-full max-w-sm mb-3 px-2 text-orange-400">
            <div className="text-left">
              <div className="text-xl sm:text-2xl font-bold tracking-widest font-mono text-orange-400 shadow-orange-500/50">
                {currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </div>
              <div className="text-[10px] text-neutral-400 tracking-widest">
                {currentTime.toLocaleDateString('en-US', { year: 'numeric', month: '2-digit', day: '2-digit' })}
              </div>
            </div>
            <div className="text-right text-[10px] space-y-0.5 text-cyan-300 font-mono">
              <div>CITY: {getCachedCity() || 'SECTOR 4 // US'}</div>
              <div>LAT: 34.0522° N // STABLE</div>
              <div className="text-orange-400">AEGIS // ONLINE</div>
            </div>
          </div>

          {/* Huge Interactive Concentric Reactor HUD Circle */}
          <div
            onClick={handleCoreClick}
            title="Click to execute AEGIS telemetry diagnostic speech"
            className="relative w-56 h-56 sm:w-64 sm:h-64 flex items-center justify-center cursor-pointer group transition-transform hover:scale-105 active:scale-95 my-2"
          >
            {/* Outer Glow Halo */}
            <div className="absolute inset-0 rounded-full bg-orange-600/15 blur-xl group-hover:bg-orange-500/30 transition-all duration-500" />

            {/* Outermost Telemetry Scale Ring */}
            <div className="absolute inset-0 rounded-full border-2 border-orange-500/40 border-dashed animate-[spin_30s_linear_infinite]" />

            {/* Rotating Cyan Sub-Ring */}
            <div className="absolute inset-4 rounded-full border border-cyan-400/40 animate-[spin_15s_linear_infinite_reverse]" />

            {/* Sector Arc Wedge (Radar Slice) */}
            <div className="absolute inset-6 rounded-full border-t-2 border-r-2 border-orange-500/60 animate-[spin_6s_linear_infinite]" />

            {/* Concentric Telemetry Ticks */}
            <div className="absolute inset-10 rounded-full border-2 border-orange-500/50 border-dotted animate-[spin_20s_linear_infinite]" />

            {/* Glowing Orange Inner Core Ring */}
            <div className="absolute inset-14 rounded-full border-4 border-orange-600/80 shadow-[0_0_25px_#ff3d00] flex items-center justify-center bg-[#1c0409]/80">
              {/* Inner Pulsing Orange Core */}
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-orange-500 to-red-600 shadow-[0_0_20px_#ff3d00] flex items-center justify-center border-2 border-orange-300 animate-pulse">
                <div className="w-6 h-6 rounded-full bg-cyan-300 shadow-[0_0_15px_#00f0ff] group-hover:scale-125 transition-transform" />
              </div>
            </div>

            {/* HUD Reticle Crosshairs */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="w-full h-[1px] bg-orange-500/20" />
              <div className="h-full w-[1px] bg-orange-500/20" />
            </div>
          </div>

          {/* Quick HUD Command Buttons below Reactor */}
          <div className="flex items-center gap-3 mt-4">
            <button
              onClick={onOpenChat}
              id="hud-open-aegis-btn"
              className="px-4 py-1.5 rounded-lg bg-orange-600/20 hover:bg-orange-500/40 border border-orange-500/50 text-orange-300 hover:text-white text-xs font-mono tracking-wider flex items-center gap-1.5 transition-all shadow-[0_0_15px_rgba(255,61,0,0.2)]"
            >
              <Zap className="w-3.5 h-3.5 text-orange-400 animate-pulse" />
              <span>AEGIS AI ASSISTANT</span>
            </button>
            <button
              onClick={() => onOpenScheduleModal()}
              id="hud-add-mission-btn"
              className="px-4 py-1.5 rounded-lg bg-cyan-950/40 hover:bg-cyan-900/60 border border-cyan-500/40 text-cyan-300 hover:text-white text-xs font-mono tracking-wider flex items-center gap-1.5 transition-all"
            >
              <Target className="w-3.5 h-3.5 text-cyan-400" />
              <span>NEW MISSION</span>
            </button>
          </div>
        </div>

        {/* ================= RIGHT CIRCUITRY & RADAR TARGETING ================= */}
        <div className="lg:col-span-3 space-y-4">
          {/* Top Right Engine Power Box */}
          <div className="border border-cyan-500/40 bg-black/60 rounded p-2.5 shadow-[0_0_15px_rgba(0,240,255,0.15)]">
            <div className="flex items-center justify-between text-[10px] text-cyan-300 mb-1">
              <span>ENGINE POWER // RADAR</span>
              <span className="text-orange-400 font-bold">100 MHz</span>
            </div>
            {/* Frequency bars indicator */}
            <div className="flex items-end justify-between h-8 gap-0.5 py-1">
              {[60, 80, 40, 90, 100, 70, 50, 85, 95, 65, 75, 55, 90, 80, 70, 60].map((val, idx) => (
                <div
                  key={idx}
                  style={{ height: `${val}%` }}
                  className="w-1 bg-cyan-400 rounded-t shadow-[0_0_4px_#00f0ff] animate-pulse"
                />
              ))}
            </div>
            <div className="flex justify-between text-[8px] text-neutral-500 mt-1">
              <span>00</span><span>25</span><span>50</span><span>75</span><span>100</span>
            </div>
          </div>

          {/* Circuitry Line Diagram Right */}
          <div className="relative border-r-2 border-orange-500/60 pr-3 py-2 space-y-1.5 text-right hidden sm:block">
            <div className="flex items-center justify-end gap-2">
              <span className="text-[9px] text-orange-400 uppercase tracking-widest">INFORMER // CONNECTED</span>
              <div className="h-[1px] flex-1 bg-orange-500/40" />
              <div className="w-2 h-0.5 bg-orange-400" />
            </div>
            <div className="flex items-center justify-end gap-2">
              <span className="text-[9px] text-cyan-300 uppercase tracking-widest">CALENDAR // {events.length} EVENTS</span>
              <div className="h-[1px] flex-1 bg-cyan-500/40" />
              <div className="w-4 h-0.5 bg-cyan-400" />
            </div>
            <div className="flex items-center justify-end gap-2">
              <span className="text-[9px] text-orange-400 uppercase tracking-widest">VOICE MODULE // {voiceEnabled ? 'ACTIVE' : 'MUTED'}</span>
              <div className="h-[1px] flex-1 bg-orange-500/40" />
              <div className="w-3 h-0.5 bg-orange-400" />
            </div>
          </div>

          {/* Rotating Radar Wedges & 3D Wireframe Globe representation */}
          <div className="flex items-center justify-between bg-black/40 border border-orange-500/30 rounded p-3">
            <div>
              <div className="text-xs font-bold text-orange-400 tracking-wider">INFORMER</div>
              <div className="text-[10px] text-neutral-400">STARK NET CORE</div>
              <div className="text-[10px] text-cyan-300 font-bold mt-0.5">AES-256 SECURED</div>
            </div>
            {/* Crimson 3D Grid Globe Icon */}
            <div className="relative w-12 h-12 rounded-full border border-orange-500/50 bg-orange-950/30 flex items-center justify-center overflow-hidden">
              <Globe className="w-8 h-8 text-orange-500 animate-[spin_10s_linear_infinite]" />
              <div className="absolute inset-0 rounded-full border border-red-500/40 animate-pulse" />
            </div>
          </div>
        </div>

      </div>

      {/* ================= BOTTOM EQUALIZER AUDIO FREQUENCY WAVES ================= */}
      <div className="mt-5 pt-3 border-t border-orange-500/25 grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
        {/* Equalizer 1: CONTROL UNIT */}
        <div className="space-y-1">
          <div className="flex justify-between text-[10px] text-orange-400">
            <span>CONTROL UNIT // SYSTEM AUDIO</span>
            <span>48.2 kHz</span>
          </div>
          <div className="flex items-end gap-1 h-6 bg-black/50 p-1 rounded border border-orange-500/20">
            {audioWaves.slice(0, 10).map((h, i) => (
              <div
                key={i}
                style={{ height: `${h}%` }}
                className="flex-1 bg-gradient-to-t from-orange-600 to-cyan-400 rounded-t"
              />
            ))}
          </div>
        </div>

        {/* Equalizer 2: BROKEN SECTION / TELEMETRY */}
        <div className="space-y-1">
          <div className="flex justify-between text-[10px] text-cyan-300">
            <span>TELEMETRY SPECTRUM</span>
            <span>STABLE</span>
          </div>
          <div className="flex items-end gap-1 h-6 bg-black/50 p-1 rounded border border-cyan-500/20">
            {audioWaves.slice(4, 14).map((h, i) => (
              <div
                key={i}
                style={{ height: `${h}%` }}
                className="flex-1 bg-gradient-to-t from-cyan-600 to-orange-400 rounded-t"
              />
            ))}
          </div>
        </div>

        {/* Equalizer 3: INFORMER / MAIN POWER */}
        <div className="space-y-1">
          <div className="flex justify-between text-[10px] text-orange-400">
            <span>MAIN POWER // OUTPUT</span>
            <span className="text-emerald-400 font-bold">NOMINAL</span>
          </div>
          <div className="flex items-center justify-between text-[10px] text-neutral-400 bg-black/50 px-3 py-1.5 rounded border border-orange-500/20 font-mono">
            <span>SYS: OPTIMIZED</span>
            <span>AI: AEGIS READY</span>
          </div>
        </div>
      </div>
    </div>
  );
};
