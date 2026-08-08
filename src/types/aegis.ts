export type TaskCategory = 'work' | 'personal' | 'fitness' | 'stark_tech' | 'health' | 'urgent';

export type PriorityLevel = 1 | 2 | 3; // 1: Standard, 2: High, 3: Critical (Red Alert)

export type CalendarMarkColor = 'orange' | 'cyan' | 'red' | 'emerald' | 'purple';

export interface Task {
  id: string;
  title: string;
  description?: string;
  category: TaskCategory;
  priority: PriorityLevel;
  status: 'active' | 'completed' | 'archived';
  dueDate?: string; // ISO string or human date
  dueTimestamp?: number;
  isRecurring?: boolean;
  recurringPattern?: 'daily' | 'weekly' | 'monthly';
  completedAt?: number;
  createdAt: number;
  hasAlarm?: boolean;
  alarmTime?: string; // e.g., "14:30" or ISO string
  calendarMarkColor?: CalendarMarkColor;
  location?: string;
}

export interface CalendarEvent {
  id: string;
  title: string;
  startTime: string; // ISO string
  endTime: string;
  category: TaskCategory;
  location?: string;
  priority: PriorityLevel;
  attendees?: string[];
  notes?: string;
  hasAlarm?: boolean;
  alarmTime?: string;
  calendarMarkColor?: CalendarMarkColor;
}

export interface MotivationMetric {
  date: string; // YYYY-MM-DD
  score: number; // 0 - 100
  tasksCompleted: number;
  focusMinutes: number;
  streakDays: number;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'aegis' | 'jarvis';
  text: string;
  timestamp: number;
  isVoicePlayed?: boolean;
  actionTaken?: {
    type: 'task_created' | 'event_created' | 'reminder_set';
    summary: string;
  };
  sources?: {
    title: string;
    url: string;
  }[];
}

export interface SystemStatus {
  arcPower: number; // e.g. 98.4%
  coreTemp: number; // e.g. 38.2 C
  encryptionStatus: 'AES-256-GCM_ACTIVE' | 'ENCRYPTED_OFFLINE';
  syncStatus: 'SYNCED_DEVICE' | 'SYNCING';
  lastSyncTime: string;
  motivationScore: number;
  streakDays: number;
}

export interface AegisSettings {
  userName: string;
  voiceEnabled: boolean;
  soundEffectsEnabled: boolean;
  biometricRequired: boolean;
  themeStyle: 'crimson_hud' | 'cyan_reactor' | 'stealth_gold';
  quietHoursEnabled: boolean;
}
