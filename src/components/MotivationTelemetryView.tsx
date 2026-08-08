import React from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
} from 'recharts';
import { MotivationMetric } from '../types/aegis';
import { Zap, Activity, Award, TrendingUp, Flame } from 'lucide-react';

interface MotivationTelemetryViewProps {
  metrics: MotivationMetric[];
  currentScore: number;
  streakDays: number;
}

export const MotivationTelemetryView: React.FC<MotivationTelemetryViewProps> = ({
  metrics,
  currentScore,
  streakDays,
}) => {
  return (
    <div className="space-y-6">
      {/* Top Telemetry KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Motivation Arc Gauge */}
        <div className="p-5 rounded-2xl bg-gradient-to-br from-[#1c0409] to-[#0e0104] border border-orange-500/40 relative overflow-hidden shadow-[0_0_30px_rgba(255,61,0,0.15)]">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-mono text-neutral-400 uppercase">
              // MOTIVATION INDEX //
            </span>
            <Zap className="w-5 h-5 text-orange-400 animate-pulse" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-4xl font-extrabold text-white font-mono">{currentScore}%</span>
            <span className="text-xs text-emerald-400 font-mono">PEAK EFFICIENCY</span>
          </div>
          <div className="w-full bg-neutral-900 h-2 rounded-full overflow-hidden mt-3">
            <div
              className="bg-gradient-to-r from-orange-600 via-red-500 to-cyan-400 h-full rounded-full transition-all duration-1000"
              style={{ width: `${currentScore}%` }}
            />
          </div>
        </div>

        {/* Active Streak */}
        <div className="p-5 rounded-2xl bg-gradient-to-br from-[#120410] to-[#0a010c] border border-cyan-500/40 relative overflow-hidden shadow-[0_0_30px_rgba(0,240,255,0.15)]">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-mono text-neutral-400 uppercase">
              // AEGIS DISCIPLINE STREAK //
            </span>
            <Flame className="w-5 h-5 text-cyan-400 animate-bounce" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-4xl font-extrabold text-cyan-300 font-mono">{streakDays}</span>
            <span className="text-xs text-cyan-400 font-mono">CONSECUTIVE DAYS</span>
          </div>
          <p className="text-[11px] text-neutral-400 font-mono mt-3">
            Tony Stark Iron Will Protocol Active
          </p>
        </div>

        {/* Total Focus Output */}
        <div className="p-5 rounded-2xl bg-gradient-to-br from-[#140508] to-[#0a0204] border border-red-500/40 relative overflow-hidden shadow-[0_0_30px_rgba(255,0,0,0.15)]">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-mono text-neutral-400 uppercase">
              // WEEKLY FOCUS VELOCITY //
            </span>
            <Activity className="w-5 h-5 text-red-400 animate-pulse" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-4xl font-extrabold text-red-400 font-mono">
              {metrics.reduce((acc, m) => acc + m.focusMinutes, 0)}
            </span>
            <span className="text-xs text-neutral-400 font-mono">MINUTES LOGGED</span>
          </div>
          <p className="text-[11px] text-neutral-400 font-mono mt-3">
            Avg {Math.round(metrics.reduce((acc, m) => acc + m.focusMinutes, 0) / (metrics.length || 1))} min / day
          </p>
        </div>
      </div>

      {/* Chart 1: Motivation & Arc Readiness Velocity */}
      <div className="p-6 rounded-2xl bg-gradient-to-b from-[#180408] to-[#0c0104] border border-orange-500/30 shadow-[0_0_40px_rgba(255,61,0,0.15)]">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-base font-bold text-white tracking-wide font-mono flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-orange-400" />
              <span>// 7-DAY MOTIVATION &amp; CORE TELEMETRY TRACKER //</span>
            </h3>
            <p className="text-xs text-neutral-400 font-mono">
              Real-time Mark LXXXV Arc Reactor output correlation
            </p>
          </div>
          <span className="px-2.5 py-1 rounded-full text-xs font-mono bg-orange-950/60 border border-orange-500/40 text-orange-400">
            NOMINAL
          </span>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={metrics} margin={{ top: 10, right: 30, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#ff3d00" stopOpacity={0.8} />
                  <stop offset="95%" stopColor="#ff3d00" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="date" stroke="#8884d8" tick={{ fill: '#aaa', fontSize: 11 }} />
              <YAxis stroke="#8884d8" tick={{ fill: '#aaa', fontSize: 11 }} domain={[40, 100]} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#160205',
                  borderColor: '#ff3d00',
                  borderRadius: '12px',
                  fontFamily: 'monospace',
                }}
              />
              <Area
                type="monotone"
                dataKey="score"
                stroke="#ff3d00"
                strokeWidth={3}
                fillOpacity={1}
                fill="url(#colorScore)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Chart 2: Daily Missions Completed Bar Chart */}
      <div className="p-6 rounded-2xl bg-gradient-to-b from-[#140209] to-[#0c0104] border border-cyan-500/30 shadow-[0_0_40px_rgba(0,240,255,0.1)]">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-base font-bold text-white tracking-wide font-mono flex items-center gap-2">
              <Award className="w-4 h-4 text-cyan-400" />
              <span>// DAILY MISSION COMPLETION HISTOGRAM //</span>
            </h3>
            <p className="text-xs text-neutral-400 font-mono">
              Tasks executed without manual sub-menu friction
            </p>
          </div>
          <span className="px-2.5 py-1 rounded-full text-xs font-mono bg-cyan-950/60 border border-cyan-500/40 text-cyan-300">
            STARK QUALITY
          </span>
        </div>

        <div className="h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={metrics} margin={{ top: 10, right: 30, left: -20, bottom: 0 }}>
              <XAxis dataKey="date" stroke="#00f0ff" tick={{ fill: '#aaa', fontSize: 11 }} />
              <YAxis stroke="#00f0ff" tick={{ fill: '#aaa', fontSize: 11 }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#051118',
                  borderColor: '#00f0ff',
                  borderRadius: '12px',
                  fontFamily: 'monospace',
                }}
              />
              <Bar dataKey="tasksCompleted" fill="#00f0ff" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};
