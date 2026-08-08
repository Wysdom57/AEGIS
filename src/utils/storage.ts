import {
  Task,
  CalendarEvent,
  MotivationMetric,
  SystemStatus,
  AegisSettings,
  ChatMessage,
} from '../types/aegis';

const TASKS_KEY = 'aegis_tasks_v1';
const EVENTS_KEY = 'aegis_events_v1';
const METRICS_KEY = 'aegis_metrics_v1';
const SETTINGS_KEY = 'aegis_settings_v1';
const CHAT_KEY = 'aegis_chat_v1';
const BIOMETRIC_LOCKED_KEY = 'aegis_biometric_locked';

/**
 * Pre-seeded Tony Stark / AEGIS example tasks
 */
const DEFAULT_TASKS: Task[] = [
  {
    id: 'task_1',
    title: 'Recalibrate Mark LXXXV Arc Reactor power distribution',
    description: 'Optimize high-efficiency plasma conduit to prevent thermal overload during supersonic flight.',
    category: 'stark_tech',
    priority: 3,
    status: 'active',
    dueDate: 'Today at 6:00 PM',
    dueTimestamp: Date.now() + 3600000 * 3,
    isRecurring: false,
    createdAt: Date.now() - 3600000 * 12,
  },
  {
    id: 'task_2',
    title: 'Review Stark Industries Clean Energy expansion with Pepper',
    description: 'Finalize global arc reactor grid contracts for Tokyo and Berlin sectors.',
    category: 'work',
    priority: 2,
    status: 'active',
    dueDate: 'Tomorrow at 10:00 AM',
    dueTimestamp: Date.now() + 3600000 * 18,
    isRecurring: false,
    createdAt: Date.now() - 3600000 * 24,
  },
  {
    id: 'task_3',
    title: '45-Minute morning cardio & cardiovascular telemetry check',
    description: 'Maintain resting heart rate under 55 bpm and log hydration metrics.',
    category: 'fitness',
    priority: 2,
    status: 'completed',
    dueDate: 'Today at 7:00 AM',
    dueTimestamp: Date.now() - 3600000 * 5,
    completedAt: Date.now() - 3600000 * 4,
    isRecurring: true,
    recurringPattern: 'daily',
    createdAt: Date.now() - 3600000 * 48,
  },
  {
    id: 'task_4',
    title: 'Deploy AEGIS edge-computing offline encryption patch',
    description: 'Verify zero data leakage across local Android & browser storage instances.',
    category: 'urgent',
    priority: 3,
    status: 'active',
    dueDate: 'Today at 4:30 PM',
    dueTimestamp: Date.now() + 3600000 * 1,
    isRecurring: false,
    createdAt: Date.now() - 3600000 * 6,
  },
  {
    id: 'task_5',
    title: 'Dinner with Morgan & Pepper at lake house',
    description: 'No StarkPad or holographic projections allowed at the dinner table.',
    category: 'personal',
    priority: 2,
    status: 'active',
    dueDate: 'Friday at 7:30 PM',
    dueTimestamp: Date.now() + 3600000 * 48,
    isRecurring: true,
    recurringPattern: 'weekly',
    createdAt: Date.now() - 3600000 * 72,
  },
];

/**
 * Pre-seeded Tony Stark / AEGIS calendar events
 */
const DEFAULT_EVENTS: CalendarEvent[] = [
  {
    id: 'event_1',
    title: 'Avengers Tactical Briefing // Compound Beta',
    startTime: new Date(Date.now() + 3600000 * 2).toISOString(),
    endTime: new Date(Date.now() + 3600000 * 3).toISOString(),
    category: 'work',
    location: 'Upstate Avengers Compound / Holographic Room',
    priority: 3,
    attendees: ['Steve Rogers', 'Bruce Banner', 'James Rhodes'],
    notes: 'Discuss orbital satellite surveillance grid upgrades.',
  },
  {
    id: 'event_2',
    title: 'MIT Engineering Endowment Lecture (Remote Hologram)',
    startTime: new Date(Date.now() + 3600000 * 26).toISOString(),
    endTime: new Date(Date.now() + 3600000 * 27.5).toISOString(),
    category: 'work',
    location: 'MIT Kresge Auditorium (Virtual Hologram)',
    priority: 2,
    attendees: ['MIT Engineering Faculty', 'Stark Scholars'],
    notes: 'Topic: Quantum computing and next-gen clean fusion.',
  },
  {
    id: 'event_3',
    title: 'Personal Health Screening & Biometric Diagnostic',
    startTime: new Date(Date.now() + 3600000 * 50).toISOString(),
    endTime: new Date(Date.now() + 3600000 * 51).toISOString(),
    category: 'health',
    location: 'Stark Medical Bay // Level 4',
    priority: 2,
    notes: 'Comprehensive toxin screening and cardiac checkup.',
  },
];

/**
 * Pre-seeded motivation telemetry metrics (last 7 days)
 */
const DEFAULT_METRICS: MotivationMetric[] = [
  { date: '2026-07-27', score: 88, tasksCompleted: 6, focusMinutes: 120, streakDays: 9 },
  { date: '2026-07-28', score: 92, tasksCompleted: 8, focusMinutes: 150, streakDays: 10 },
  { date: '2026-07-29', score: 85, tasksCompleted: 5, focusMinutes: 90, streakDays: 11 },
  { date: '2026-07-30', score: 95, tasksCompleted: 9, focusMinutes: 180, streakDays: 12 },
  { date: '2026-07-31', score: 90, tasksCompleted: 7, focusMinutes: 135, streakDays: 13 },
  { date: '2026-08-01', score: 96, tasksCompleted: 10, focusMinutes: 210, streakDays: 14 },
  { date: '2026-08-02', score: 94, tasksCompleted: 3, focusMinutes: 75, streakDays: 15 },
];

const DEFAULT_SETTINGS: AegisSettings = {
  userName: 'Tony Stark',
  voiceEnabled: true,
  soundEffectsEnabled: true,
  biometricRequired: true,
  themeStyle: 'crimson_hud',
  quietHoursEnabled: false,
};

const DEFAULT_CHAT: ChatMessage[] = [
  {
    id: 'msg_1',
    sender: 'jarvis',
    text: 'Good evening, Sir. All systems nominal. Arc Reactor power is at 98.4% and your 15-day streak is active. I have loaded today’s priority objectives onto your HUD.',
    timestamp: Date.now() - 60000 * 10,
  },
];

export function getStoredTasks(): Task[] {
  if (typeof window === 'undefined') return DEFAULT_TASKS;
  try {
    const raw = localStorage.getItem(TASKS_KEY);
    if (!raw) return DEFAULT_TASKS;
    return JSON.parse(raw);
  } catch {
    return DEFAULT_TASKS;
  }
}

export function saveTasks(tasks: Task[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(TASKS_KEY, JSON.stringify(tasks));
  } catch (err) {
    console.warn('Failed to save tasks:', err);
  }
}

export function getStoredEvents(): CalendarEvent[] {
  if (typeof window === 'undefined') return DEFAULT_EVENTS;
  try {
    const raw = localStorage.getItem(EVENTS_KEY);
    if (!raw) return DEFAULT_EVENTS;
    return JSON.parse(raw);
  } catch {
    return DEFAULT_EVENTS;
  }
}

export function saveEvents(events: CalendarEvent[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(EVENTS_KEY, JSON.stringify(events));
  } catch (err) {
    console.warn('Failed to save events:', err);
  }
}

export function getStoredMetrics(): MotivationMetric[] {
  if (typeof window === 'undefined') return DEFAULT_METRICS;
  try {
    const raw = localStorage.getItem(METRICS_KEY);
    if (!raw) return DEFAULT_METRICS;
    return JSON.parse(raw);
  } catch {
    return DEFAULT_METRICS;
  }
}

export function saveMetrics(metrics: MotivationMetric[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(METRICS_KEY, JSON.stringify(metrics));
  } catch (err) {
    console.warn('Failed to save metrics:', err);
  }
}

export function getStoredSettings(): AegisSettings {
  if (typeof window === 'undefined') return DEFAULT_SETTINGS;
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    return JSON.parse(raw);
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: AegisSettings): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch (err) {
    console.warn('Failed to save settings:', err);
  }
}

export function getStoredChat(): ChatMessage[] {
  if (typeof window === 'undefined') return DEFAULT_CHAT;
  try {
    const raw = localStorage.getItem(CHAT_KEY);
    if (!raw) return DEFAULT_CHAT;
    return JSON.parse(raw);
  } catch {
    return DEFAULT_CHAT;
  }
}

export function saveChat(chat: ChatMessage[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(CHAT_KEY, JSON.stringify(chat));
  } catch (err) {
    console.warn('Failed to save chat:', err);
  }
}

export function isBiometricLocked(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return localStorage.getItem(BIOMETRIC_LOCKED_KEY) === 'true';
  } catch {
    return false;
  }
}

export function setBiometricLocked(locked: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(BIOMETRIC_LOCKED_KEY, locked ? 'true' : 'false');
  } catch (err) {
    console.warn('Failed to set biometric lock:', err);
  }
}

/**
 * Export full AEGIS JSON Backup
 */
export function exportAegisBackupJSON(): string {
  const data = {
    version: 'AEGIS-HUD-2.0',
    exportTimestamp: new Date().toISOString(),
    tasks: getStoredTasks(),
    events: getStoredEvents(),
    metrics: getStoredMetrics(),
    settings: getStoredSettings(),
    chat: getStoredChat(),
  };
  return JSON.stringify(data, null, 2);
}

/**
 * Restore AEGIS from JSON Backup
 */
export function importAegisBackupJSON(jsonStr: string): boolean {
  try {
    const data = JSON.parse(jsonStr);
    if (data && Array.isArray(data.tasks)) {
      saveTasks(data.tasks);
      if (Array.isArray(data.events)) saveEvents(data.events);
      if (Array.isArray(data.metrics)) saveMetrics(data.metrics);
      if (data.settings) saveSettings(data.settings);
      if (Array.isArray(data.chat)) saveChat(data.chat);
      return true;
    }
    return false;
  } catch (err) {
    console.warn('Invalid JSON backup file:', err);
    return false;
  }
}
