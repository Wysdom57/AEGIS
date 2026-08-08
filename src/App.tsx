import React, { useState, useEffect } from 'react';
import {
  Task,
  CalendarEvent,
  MotivationMetric,
  SystemStatus,
  AegisSettings,
  ChatMessage,
} from './types/aegis';
import {
  getStoredTasks,
  saveTasks,
  getStoredEvents,
  saveEvents,
  getStoredMetrics,
  saveMetrics,
  getStoredSettings,
  saveSettings,
  getStoredChat,
  saveChat,
  isBiometricLocked,
  setBiometricLocked,
} from './utils/storage';
import { aegisAudio, speakAegis, triggerArcReactorSurge } from './utils/sound';
import { getCurrentUserCity, autoSetLocationIfEmpty } from './utils/geolocation';
import { ArcReactorLogo } from './components/ArcReactorLogo';
import { BiometricLockModal } from './components/BiometricLockModal';
import { DailyBriefingModal } from './components/DailyBriefingModal';
import { QuickNLPInput } from './components/QuickNLPInput';
import { CalendarView } from './components/CalendarView';
import { MotivationTelemetryView } from './components/MotivationTelemetryView';
import { PomodoroFocusModal } from './components/PomodoroFocusModal';
import { AegisSettingsModal } from './components/AegisSettingsModal';
import { AegisAIChatModal } from './components/JarvisAIChatModal';
import { TaskScheduleModal } from './components/TaskScheduleModal';
import { AegisHUDDashboard } from './components/AegisHUDDashboard';
import { AegisVoiceListenerModal } from './components/AegisVoiceListenerModal';
import { ParsedNLPResult } from './utils/nlpParser';
import {
  CheckSquare,
  Calendar as CalendarIcon,
  Activity,
  Bot,
  Settings,
  Shield,
  Wifi,
  WifiOff,
  Flame,
  Plus,
  Trash2,
  CheckCircle2,
  Circle,
  AlertTriangle,
  Play,
  Lock,
  Volume2,
  VolumeX,
  Mic,
  MapPin,
} from 'lucide-react';

export default function App() {
  // State Initialization
  const [tasks, setTasks] = useState<Task[]>(getStoredTasks);
  const [events, setEvents] = useState<CalendarEvent[]>(getStoredEvents);
  const [metrics, setMetrics] = useState<MotivationMetric[]>(getStoredMetrics);
  const [settings, setSettings] = useState<AegisSettings>(getStoredSettings);
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>(getStoredChat);
  const [isLocked, setIsLocked] = useState<boolean>(() => {
    const locked = isBiometricLocked();
    return settings.biometricRequired ? locked : false;
  });

  // Navigation & Modals State
  const [activeTab, setActiveTab] = useState<'tasks' | 'calendar' | 'telemetry'>('tasks');
  const [showBriefing, setShowBriefing] = useState<boolean>(false);
  const [showTaskModal, setShowTaskModal] = useState<boolean>(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [showPomodoro, setShowPomodoro] = useState<boolean>(false);
  const [showSettings, setShowSettings] = useState<boolean>(false);
  const [showJarvisChat, setShowJarvisChat] = useState<boolean>(false);
  const [showVoiceListener, setShowVoiceListener] = useState<boolean>(false);
  const [isOnline, setIsOnline] = useState<boolean>(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [isSyncing, setIsSyncing] = useState<boolean>(false);

  // Filter & Search states
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // System status metrics calculation
  const completedTasksCount = tasks.filter((t) => t.status === 'completed').length;
  const activeTasksCount = tasks.filter((t) => t.status === 'active').length;
  const motivationScore = Math.min(
    100,
    Math.max(40, Math.round(65 + (completedTasksCount / (tasks.length || 1)) * 35))
  );

  const systemStatus: SystemStatus = {
    arcPower: 98.4,
    coreTemp: 38.2,
    encryptionStatus: 'AES-256-GCM_ACTIVE',
    syncStatus: isSyncing ? 'SYNCING' : 'SYNCED_DEVICE',
    lastSyncTime: 'Just now (PC & Android)',
    motivationScore,
    streakDays: 15,
  };

  // Check online status listeners
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => {
      setIsOnline(false);
      aegisAudio.playTelemetryBeep(400, 0.1);
    };
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Show morning briefing once on load if unlocked
  useEffect(() => {
    if (!isLocked) {
      const hasSeenBriefing = sessionStorage.getItem('aegis_briefing_seen');
      if (!hasSeenBriefing) {
        setShowBriefing(true);
        sessionStorage.setItem('aegis_briefing_seen', 'true');
        setTimeout(() => {
          if (settings.voiceEnabled) {
            aegisAudio.playArcPowerSurge();
            speakAegis(
              `Welcome back, ${settings.userName}. A.E.G.I.S. Mark 85 HUD telemetry is online. You have ${activeTasksCount} active objectives scheduled.`,
              true
            );
          }
        }, 800);
      }
    }
  }, [isLocked, settings.userName, settings.voiceEnabled, activeTasksCount]);

  // Pre-fetch and cache user's geolocation city for tasks & calendar events
  useEffect(() => {
    getCurrentUserCity().catch(() => {});
  }, []);

  // Persist tasks & metrics when changed
  useEffect(() => {
    saveTasks(tasks);
  }, [tasks]);

  useEffect(() => {
    saveEvents(events);
  }, [events]);

  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  useEffect(() => {
    saveChat(chatHistory);
  }, [chatHistory]);

  // Mobile Android Hardware/Gesture Back Button Support for Modals
  useEffect(() => {
    const isAnyModalOpen = showBriefing || showPomodoro || showSettings || showJarvisChat;
    if (isAnyModalOpen) {
      window.history.pushState({ modal: true }, '');
    }
    const handlePopState = () => {
      if (showBriefing || showPomodoro || showSettings || showJarvisChat) {
        setShowBriefing(false);
        setShowPomodoro(false);
        setShowSettings(false);
        setShowJarvisChat(false);
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [showBriefing, showPomodoro, showSettings, showJarvisChat]);

  // Handlers
  const handleUnlock = () => {
    setIsLocked(false);
    setBiometricLocked(false);
  };

  const handleLockNow = () => {
    setIsLocked(true);
    setBiometricLocked(true);
    aegisAudio.playTelemetryBeep(440, 0.08);
  };

  const handleTabSwitch = (newTab: 'tasks' | 'calendar' | 'telemetry') => {
    setActiveTab(newTab);
    if (settings.voiceEnabled) {
      aegisAudio.playTelemetryBeep(1800, 0.03, 'square');
    }
  };

  const handleSaveTask = async (newTask: Task) => {
    const exists = tasks.some((t) => t.id === newTask.id);
    if (!exists && !newTask.location) {
      const city = await autoSetLocationIfEmpty(newTask.location);
      if (city) {
        newTask.location = city;
      }
    }
    setTasks((prev) => {
      const existsInPrev = prev.some((t) => t.id === newTask.id);
      if (existsInPrev) {
        return prev.map((t) => (t.id === newTask.id ? newTask : t));
      } else {
        return [newTask, ...prev];
      }
    });
  };

  const handleToggleTaskComplete = (taskId: string) => {
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id === taskId) {
          const isDoneNow = t.status !== 'completed';
          if (isDoneNow) {
            aegisAudio.playSuccessChime();
            speakAegis(
              `Objective completed: ${t.title}. Arc reactor motivation output elevated.`,
              settings.voiceEnabled
            );
          } else {
            aegisAudio.playTelemetryBeep(800, 0.05);
          }
          return {
            ...t,
            status: isDoneNow ? 'completed' : 'active',
            completedAt: isDoneNow ? Date.now() : undefined,
          };
        }
        return t;
      })
    );
  };

  const handleDeleteTask = (taskId: string) => {
    aegisAudio.playTelemetryBeep(600, 0.05);
    setTasks((prev) => prev.filter((t) => t.id !== taskId));
  };

  const handleScheduleFromNLP = async (result: ParsedNLPResult) => {
    const city = await getCurrentUserCity();
    const resolvedLocation = city || 'Stark Industries // Sector 4';

    if (result.type === 'calendar_event') {
      const newEv: CalendarEvent = {
        id: `event_${Date.now()}`,
        title: result.title,
        startTime: new Date(result.dueTimestamp).toISOString(),
        endTime: new Date(result.dueTimestamp + 3600000).toISOString(),
        category: result.category,
        location: resolvedLocation,
        priority: result.priority,
      };
      setEvents((prev) => [newEv, ...prev]);
      setActiveTab('calendar');
    } else {
      const newTask: Task = {
        id: `task_${Date.now()}`,
        title: result.title,
        category: result.category,
        priority: result.priority,
        status: 'active',
        dueDate: result.dueDateStr,
        dueTimestamp: result.dueTimestamp,
        location: city,
        createdAt: Date.now(),
      };
      setTasks((prev) => [newTask, ...prev]);
      setActiveTab('tasks');
    }
  };

  const handleSyncCalendar = () => {
    setIsSyncing(true);
    setTimeout(() => {
      setIsSyncing(false);
      aegisAudio.playSuccessChime();
      speakAegis('PC Workstation and Android edge calendar synchronization verified.', settings.voiceEnabled);
    }, 1200);
  };

  const handleCompletePomodoro = (min: number) => {
    const todayStr = new Date().toISOString().slice(0, 10);
    setMetrics((prev) =>
      prev.map((m) =>
        m.date === todayStr ? { ...m, focusMinutes: m.focusMinutes + min } : m
      )
    );
  };

  // Filtered tasks for list view
  const filteredTasks = tasks.filter((t) => {
    const matchCategory = categoryFilter === 'all' || t.category === categoryFilter;
    const matchSearch =
      t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (t.description && t.description.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchCategory && matchSearch;
  });

  const activeTasksList = filteredTasks.filter((t) => t.status === 'active');
  const completedTasksList = filteredTasks.filter((t) => t.status === 'completed');

  if (isLocked) {
    return (
      <BiometricLockModal
        userName={settings.userName}
        voiceEnabled={settings.voiceEnabled}
        onUnlock={handleUnlock}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#080103] text-neutral-100 font-sans selection:bg-orange-500 selection:text-black pb-12 overflow-x-hidden relative">
      {/* Animated HUD Grid Overlay */}
      <div className="fixed inset-0 bg-[linear-gradient(to_right,rgba(255,61,0,0.03)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,61,0,0.03)_1px,transparent_1px)] bg-[size:32px_32px] pointer-events-none z-0" />
      <div className="fixed inset-0 bg-[radial-gradient(circle_at_top,_var(--tw-gradient-stops))] from-orange-600/10 via-transparent to-transparent pointer-events-none z-0" />

      {/* Top HUD Header Bar */}
      <header className="sticky top-0 z-40 bg-[#0d0105]/90 border-b border-orange-500/30 backdrop-blur-md px-4 sm:px-8 py-3 shadow-[0_4px_30px_rgba(255,61,0,0.15)]">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          {/* Left: Brand & Arc Reactor */}
          <div className="flex items-center gap-3">
            <ArcReactorLogo
              size={48}
              power={systemStatus.arcPower}
              userName={settings.userName}
              voiceEnabled={settings.voiceEnabled}
              isVoiceActive={showVoiceListener}
              onReactorClick={() => setShowBriefing(true)}
            />

            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base sm:text-lg font-black tracking-wider text-white font-mono flex items-center gap-2">
                  <span>A.E.G.I.S. // TACTICAL AI</span>
                  <span className="hidden sm:inline-block px-2 py-0.5 rounded text-[10px] bg-orange-950/80 border border-orange-500/50 text-orange-400">
                    MARK LXXXV
                  </span>
                </h1>
              </div>
              <p className="text-[11px] font-mono text-neutral-400 flex items-center gap-2">
                <span className="text-orange-400 font-semibold">{settings.userName.toUpperCase()}</span>
                <span>// ENCRYPTION: AES-256</span>
                {!isOnline && (
                  <span className="text-red-400 flex items-center gap-1 font-bold">
                    <WifiOff className="w-3 h-3" /> OFFLINE MODE
                  </span>
                )}
              </p>
            </div>
          </div>

          {/* Right: Telemetry Badges & Action Buttons */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Motivation Badge */}
            <div
              onClick={() => setActiveTab('telemetry')}
              title="Click to view full Mark 85 Telemetry"
              className="hidden md:flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-orange-950/40 border border-orange-500/40 cursor-pointer hover:border-orange-500 transition-all font-mono"
            >
              <Flame className="w-4 h-4 text-orange-400 animate-pulse" />
              <div className="text-left">
                <div className="text-[10px] text-neutral-400 uppercase">Motivation</div>
                <div className="text-xs font-bold text-white">{motivationScore}% // NOMINAL</div>
              </div>
            </div>

            {/* Voice speaker quick toggle */}
            <button
              onClick={() => {
                const next = !settings.voiceEnabled;
                setSettings((s) => ({ ...s, voiceEnabled: next }));
                aegisAudio.playTelemetryBeep(next ? 1200 : 400, 0.05);
              }}
              id="header-voice-toggle-btn"
              title={settings.voiceEnabled ? 'Mute AEGIS Synthetic Speech' : 'Enable AEGIS Synthetic Speech'}
              className={`p-2.5 rounded-xl border transition-all ${
                settings.voiceEnabled
                  ? 'bg-orange-950/60 border-orange-500/50 text-orange-400 shadow-[0_0_12px_rgba(255,61,0,0.3)]'
                  : 'bg-neutral-900 border-neutral-700 text-neutral-500'
              }`}
            >
              {settings.voiceEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>

            {/* Pomodoro Focus Button */}
            <button
              onClick={() => setShowPomodoro(true)}
              id="open-pomodoro-btn"
              title="Engage Pomodoro Focus Sequence"
              className="px-3 py-2 rounded-xl bg-neutral-900 border border-orange-500/30 hover:border-orange-500 text-orange-400 hover:text-white text-xs font-mono flex items-center gap-1.5 transition-all"
            >
              <Play className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">FOCUS</span>
            </button>

            {/* Web Speech API Listen Trigger */}
            <button
              onClick={() => {
                setShowVoiceListener(true);
                aegisAudio.playTelemetryBeep(1100, 0.05);
              }}
              id="open-voice-listener-btn"
              title="Speak to create tasks or ask AEGIS questions via Web Speech API"
              className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-cyan-600 via-blue-600 to-cyan-600 hover:scale-105 text-white font-bold text-xs font-mono tracking-wider flex items-center gap-1.5 shadow-[0_0_20px_#00f0ff] transition-all"
            >
              <Mic className="w-4 h-4 animate-pulse" />
              <span>LISTEN</span>
            </button>

            {/* JARVIS AI Chat Assistant Trigger */}
            <button
              onClick={() => setShowJarvisChat(true)}
              id="open-jarvis-ai-chat-btn"
              title="Ask AEGIS any life doubt or command"
              className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-orange-600 via-red-600 to-orange-600 hover:scale-105 text-white font-bold text-xs font-mono tracking-wider flex items-center gap-1.5 shadow-[0_0_20px_#ff3d00] transition-all"
            >
              <Bot className="w-4 h-4" />
              <span>AEGIS AI</span>
            </button>

            {/* Lock / Settings */}
            <button
              onClick={handleLockNow}
              id="lock-hud-btn"
              title="Lock HUD with Tony Stark Biometric Vault"
              className="p-2.5 rounded-xl bg-neutral-900 border border-orange-500/30 hover:border-red-500 text-neutral-400 hover:text-red-400 transition-all"
            >
              <Lock className="w-4 h-4" />
            </button>

            <button
              onClick={() => setShowSettings(true)}
              id="open-settings-btn"
              title="System parameters & encryption vault"
              className="p-2.5 rounded-xl bg-neutral-900 border border-orange-500/30 hover:border-orange-500 text-neutral-400 hover:text-white transition-all"
            >
              <Settings className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main HUD Body */}
      <main className="max-w-7xl mx-auto px-4 sm:px-8 pt-6 space-y-6 relative z-10 overflow-hidden rounded-2xl">
        {/* Tactical 30-Second Surveillance HUD Scanline Sweep Animation */}
        <div className="absolute inset-x-0 h-16 pointer-events-none z-0 animate-tactical-scan bg-gradient-to-b from-transparent via-orange-500/10 to-orange-500/30 border-b-2 border-orange-500 shadow-[0_0_25px_rgba(255,61,0,0.7)]" />

        {/* Tactical Voice Command & Question HUD Strip */}
        <div className="w-full flex flex-wrap items-center justify-between p-3.5 rounded-xl bg-gradient-to-r from-cyan-950/50 via-neutral-900/80 to-orange-950/50 border border-cyan-500/40 shadow-[0_0_25px_rgba(0,240,255,0.15)] backdrop-blur-md gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-cyan-500/20 border border-cyan-500 flex items-center justify-center text-cyan-400">
              <Mic className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono font-bold text-white tracking-wider uppercase">
                  AEGIS VOICE LISTENER ONLINE
                </span>
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 font-mono font-bold">
                  WEB SPEECH API
                </span>
              </div>
              <p className="text-[11px] font-mono text-neutral-400">
                Verbally create tasks, schedule meetings, or ask AEGIS tactical questions
              </p>
            </div>
          </div>

          <button
            onClick={() => {
              setShowVoiceListener(true);
              aegisAudio.playTelemetryBeep(1100, 0.05);
            }}
            id="main-dashboard-listen-btn"
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-black font-mono font-bold text-xs tracking-wider flex items-center gap-2 shadow-[0_0_20px_rgba(0,240,255,0.6)] transition-all hover:scale-105"
          >
            <Mic className="w-4 h-4" />
            <span>LISTEN NOW</span>
          </button>
        </div>

        {/* Instant NLP Task Scheduler bar */}
        <QuickNLPInput
          onScheduleItem={handleScheduleFromNLP}
          voiceEnabled={settings.voiceEnabled}
        />

        {/* Navigation Tabs */}
        <div className="flex items-center justify-between border-b border-orange-500/30 pb-3">
          <div className="flex items-center gap-2">
            <button
              onClick={() => handleTabSwitch('tasks')}
              id="tab-tasks-btn"
              className={`px-4 py-2 rounded-xl text-xs font-mono font-bold uppercase tracking-wider flex items-center gap-2 transition-all ${
                activeTab === 'tasks'
                  ? 'bg-gradient-to-r from-orange-600 to-red-600 text-white shadow-[0_0_20px_rgba(255,61,0,0.4)]'
                  : 'bg-neutral-900/60 text-neutral-400 hover:text-white border border-orange-500/20'
              }`}
            >
              <CheckSquare className="w-4 h-4" />
              <span>OBJECTIVES ({tasks.filter((t) => t.status === 'active').length})</span>
            </button>

            <button
              onClick={() => handleTabSwitch('calendar')}
              id="tab-calendar-btn"
              className={`px-4 py-2 rounded-xl text-xs font-mono font-bold uppercase tracking-wider flex items-center gap-2 transition-all ${
                activeTab === 'calendar'
                  ? 'bg-gradient-to-r from-orange-600 to-red-600 text-white shadow-[0_0_20px_rgba(255,61,0,0.4)]'
                  : 'bg-neutral-900/60 text-neutral-400 hover:text-white border border-orange-500/20'
              }`}
            >
              <CalendarIcon className="w-4 h-4" />
              <span>CALENDAR &amp; PC SYNC</span>
            </button>

            <button
              onClick={() => handleTabSwitch('telemetry')}
              id="tab-telemetry-btn"
              className={`px-4 py-2 rounded-xl text-xs font-mono font-bold uppercase tracking-wider flex items-center gap-2 transition-all ${
                activeTab === 'telemetry'
                  ? 'bg-gradient-to-r from-orange-600 to-red-600 text-white shadow-[0_0_20px_rgba(255,61,0,0.4)]'
                  : 'bg-neutral-900/60 text-neutral-400 hover:text-white border border-orange-500/20'
              }`}
            >
              <Activity className="w-4 h-4" />
              <span>HUD TELEMETRY</span>
            </button>
          </div>

          <div className="hidden sm:flex items-center gap-2 text-xs font-mono text-neutral-400">
            <Shield className="w-3.5 h-3.5 text-emerald-400" />
            <span>AES-256 VAULT ONLINE // NO CLOUD REQUIRED</span>
          </div>
        </div>

        {/* TAB CONTENTS WITH SUBTLE CYBERNETIC GLITCH & DATA STREAM ANIMATION */}
        <div key={activeTab} className="relative animate-hud-tab-glitch">
          {/* Tactical Data Stream Sweep Overlay on Tab Switch */}
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-cyan-400 to-orange-500 overflow-hidden pointer-events-none rounded opacity-85 animate-hud-stream-sweep z-20 shadow-[0_0_15px_#00f0ff]" />

          {/* Tactical HUD Data Stream Telemetry Switch Header */}
          <div className="flex items-center justify-between text-[10px] font-mono text-cyan-400/80 mb-2 px-1">
            <span className="tracking-widest">// DATA STREAM SYNCHRONIZED: SECTOR [{activeTab.toUpperCase()}] //</span>
            <span className="text-orange-400">STREAM STATUS: ACTIVE</span>
          </div>

          {/* TAB 1: MISSIONS & OBJECTIVES LIST */}
          {activeTab === 'tasks' && (
          <div className="space-y-6">
            {/* Filter Row */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                {['all', 'urgent', 'stark_tech', 'work', 'fitness', 'health', 'personal'].map(
                  (cat) => (
                    <button
                      key={cat}
                      onClick={() => setCategoryFilter(cat)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-mono uppercase tracking-wider border transition-all shrink-0 ${
                        categoryFilter === cat
                          ? 'bg-orange-950/80 border-orange-400 text-white shadow-[0_0_12px_#ff3d00]'
                          : 'bg-neutral-900/60 border-orange-500/20 text-neutral-400 hover:text-white'
                      }`}
                    >
                      {cat === 'all' ? 'ALL OBJECTIVES' : cat.replace('_', ' ')}
                    </button>
                  )
                )}
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="text"
                  placeholder="Filter objectives..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="bg-neutral-900/80 border border-orange-500/30 rounded-xl px-3 py-1.5 text-xs text-white placeholder-neutral-500 font-mono focus:outline-none focus:border-orange-500"
                />
                <button
                  onClick={() => {
                    setEditingTask(null);
                    setShowTaskModal(true);
                  }}
                  id="add-task-btn"
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-500 hover:to-red-500 text-white font-bold text-xs uppercase font-mono flex items-center gap-1.5 shadow-[0_0_15px_#ff3d00]"
                >
                  <Plus className="w-4 h-4" />
                  <span>ADD MISSION</span>
                </button>
              </div>
            </div>

            {/* Active Tasks Grid */}
            <div className="space-y-3">
              <h3 className="text-xs font-mono uppercase tracking-widest text-orange-400 flex items-center gap-2">
                <span>// ACTIVE OBJECTIVES ({activeTasksList.length}) //</span>
              </h3>

              {activeTasksList.map((task) => {
                const isCritical = task.priority === 3;
                return (
                  <div
                    key={task.id}
                    className={`group relative p-4 rounded-xl border transition-all ${
                      isCritical
                        ? 'bg-gradient-to-r from-red-950/40 via-[#180205] to-black/80 border-red-500/60 shadow-[0_0_20px_rgba(255,0,0,0.15)]'
                        : 'bg-neutral-900/60 border-orange-500/20 hover:border-orange-500/50'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3 flex-1">
                        <button
                          onClick={() => handleToggleTaskComplete(task.id)}
                          title="Mark objective complete"
                          className="mt-0.5 text-neutral-400 hover:text-emerald-400 transition-colors"
                        >
                          <Circle className="w-5 h-5" />
                        </button>

                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            {isCritical && (
                              <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase bg-red-600 text-white animate-pulse flex items-center gap-1">
                                <AlertTriangle className="w-3 h-3" /> RED ALERT PRIORITY
                              </span>
                            )}
                            <h4
                              onClick={() => {
                                setEditingTask(task);
                                setShowTaskModal(true);
                              }}
                              className="text-sm sm:text-base font-bold text-white font-mono hover:text-orange-400 cursor-pointer transition-colors"
                            >
                              {task.title}
                            </h4>
                          </div>

                          {task.description && (
                            <p className="text-xs text-neutral-400 font-sans max-w-2xl">
                              {task.description}
                            </p>
                          )}

                          <div className="flex flex-wrap items-center gap-3 pt-1 text-[11px] font-mono text-neutral-400">
                            <span className="text-orange-300">
                              DUE: {task.dueDate || 'Today'}
                            </span>
                            {task.location && (
                              <span className="flex items-center gap-1 text-cyan-400 bg-cyan-950/40 px-2 py-0.5 rounded border border-cyan-500/30">
                                <MapPin className="w-3 h-3" />
                                <span>{task.location}</span>
                              </span>
                            )}
                            <span className="px-2 py-0.5 rounded bg-orange-950/40 border border-orange-500/30 uppercase text-neutral-300">
                              {task.category.replace('_', ' ')}
                            </span>
                            {task.isRecurring && (
                              <span className="text-cyan-400">
                                // RECURRING ({task.recurringPattern?.toUpperCase()})
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => {
                            setEditingTask(task);
                            setShowTaskModal(true);
                          }}
                          className="px-2.5 py-1 rounded-lg border border-orange-500/30 text-[11px] font-mono text-orange-400 hover:bg-orange-500/20"
                        >
                          EDIT
                        </button>
                        <button
                          onClick={() => handleDeleteTask(task.id)}
                          className="p-1.5 rounded-lg text-neutral-500 hover:text-red-400 transition-colors"
                          title="Delete objective"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}

              {activeTasksList.length === 0 && (
                <div className="p-8 text-center rounded-xl border border-orange-500/20 bg-neutral-900/40">
                  <p className="text-sm font-mono text-neutral-400">
                    No active objectives found for this sector. Use the NLP scheduler above or tap
                    'Add Mission'.
                  </p>
                </div>
              )}
            </div>

            {/* Completed Tasks List */}
            {completedTasksList.length > 0 && (
              <div className="space-y-3 pt-4 border-t border-orange-500/20">
                <h3 className="text-xs font-mono uppercase tracking-widest text-emerald-400 flex items-center gap-2">
                  <span>// COMPLETED OBJECTIVES ({completedTasksList.length}) //</span>
                </h3>

                {completedTasksList.map((task) => (
                  <div
                    key={task.id}
                    className="p-3.5 rounded-xl border border-emerald-500/20 bg-emerald-950/10 flex items-center justify-between gap-3 opacity-75"
                  >
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => handleToggleTaskComplete(task.id)}
                        className="text-emerald-400 hover:text-neutral-400"
                      >
                        <CheckCircle2 className="w-5 h-5" />
                      </button>
                      <div>
                        <span className="text-sm font-bold text-neutral-300 font-mono line-through">
                          {task.title}
                        </span>
                        <div className="flex items-center gap-2 text-[10px] font-mono text-emerald-400/80">
                          {task.location && (
                            <span className="flex items-center gap-1 text-cyan-400">
                              <MapPin className="w-2.5 h-2.5" />
                              <span>{task.location}</span>
                              <span>//</span>
                            </span>
                          )}
                          <span>
                            COMPLETED AT{' '}
                            {task.completedAt
                              ? new Date(task.completedAt).toLocaleTimeString([], {
                                  hour: '2-digit',
                                  minute: '2-digit',
                                })
                              : 'TODAY'}
                          </span>
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={() => handleDeleteTask(task.id)}
                      className="p-1 rounded-lg text-neutral-600 hover:text-red-400"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: CALENDAR VIEW */}
        {activeTab === 'calendar' && (
          <CalendarView
            events={events}
            onAddEvent={(newEv) => setEvents((prev) => [newEv, ...prev])}
            onSyncCalendar={handleSyncCalendar}
            isSyncing={isSyncing}
            voiceEnabled={settings.voiceEnabled}
          />
        )}

        {/* TAB 3: HUD TELEMETRY & ANALYTICS */}
        {activeTab === 'telemetry' && (
          <MotivationTelemetryView
            metrics={metrics}
            currentScore={motivationScore}
            streakDays={systemStatus.streakDays}
          />
        )}
        </div>
      </main>

      {/* MODALS */}
      <DailyBriefingModal
        isOpen={showBriefing}
        onClose={() => setShowBriefing(false)}
        userName={settings.userName}
        tasks={tasks}
        motivationScore={motivationScore}
        streakDays={systemStatus.streakDays}
        voiceEnabled={settings.voiceEnabled}
      />

      <TaskScheduleModal
        isOpen={showTaskModal}
        onClose={() => {
          setShowTaskModal(false);
          setEditingTask(null);
        }}
        onSaveTask={handleSaveTask}
        initialTask={editingTask}
        voiceEnabled={settings.voiceEnabled}
      />

      <PomodoroFocusModal
        isOpen={showPomodoro}
        onClose={() => setShowPomodoro(false)}
        userName={settings.userName}
        voiceEnabled={settings.voiceEnabled}
        onCompleteSession={handleCompletePomodoro}
      />

      <AegisSettingsModal
        isOpen={showSettings}
        onClose={() => setShowSettings(false)}
        settings={settings}
        onSaveSettings={setSettings}
        onBiometricLockNow={handleLockNow}
      />

      <AegisAIChatModal
        isOpen={showJarvisChat}
        onClose={() => setShowJarvisChat(false)}
        userName={settings.userName}
        tasks={tasks}
        events={events}
        motivationScore={motivationScore}
        voiceEnabled={settings.voiceEnabled}
        chatHistory={chatHistory}
        onUpdateChatHistory={setChatHistory}
        onTriggerAction={(action) => {
          // If action was to set focus or reminder
          if (action.type === 'motivation') {
            setShowJarvisChat(false);
            setShowPomodoro(true);
          }
        }}
      />

      <AegisVoiceListenerModal
        isOpen={showVoiceListener}
        onClose={() => setShowVoiceListener(false)}
        onScheduleItem={handleScheduleFromNLP}
        tasks={tasks}
        streakDays={systemStatus.streakDays}
        voiceEnabled={settings.voiceEnabled}
      />
    </div>
  );
}
