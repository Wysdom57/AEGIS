import React, { useState, useEffect } from 'react';
import { X, CheckSquare, Plus, Repeat, Calendar, ShieldAlert, Bell, Volume2, Tag, MapPin, RefreshCw } from 'lucide-react';
import { Task, TaskCategory, PriorityLevel, CalendarMarkColor } from '../types/aegis';
import { aegisAudio, speakAegis } from '../utils/sound';
import { getCurrentUserCity, getCachedCity } from '../utils/geolocation';

interface TaskScheduleModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaveTask: (task: Task) => void;
  initialTask?: Task | null;
  voiceEnabled: boolean;
}

const COLOR_OPTIONS: { id: CalendarMarkColor; label: string; bg: string; border: string }[] = [
  { id: 'orange', label: 'Crimson Amber', bg: 'bg-orange-500', border: 'border-orange-400' },
  { id: 'cyan', label: 'Arc Cyan', bg: 'bg-cyan-400', border: 'border-cyan-300' },
  { id: 'red', label: 'Critical Red', bg: 'bg-red-600', border: 'border-red-400' },
  { id: 'emerald', label: 'Nominal Green', bg: 'bg-emerald-500', border: 'border-emerald-300' },
  { id: 'purple', label: 'Stark Purple', bg: 'bg-purple-600', border: 'border-purple-400' },
];

export const TaskScheduleModal: React.FC<TaskScheduleModalProps> = ({
  isOpen,
  onClose,
  onSaveTask,
  initialTask,
  voiceEnabled,
}) => {
  const [title, setTitle] = useState(initialTask?.title || '');
  const [description, setDescription] = useState(initialTask?.description || '');
  const [category, setCategory] = useState<TaskCategory>(initialTask?.category || 'work');
  const [priority, setPriority] = useState<PriorityLevel>(initialTask?.priority || 2);
  const [dueDate, setDueDate] = useState(initialTask?.dueDate || 'Tomorrow at 4:00 PM');
  const [location, setLocation] = useState(initialTask?.location || getCachedCity() || '');
  const [isLocating, setIsLocating] = useState(false);
  const [isRecurring, setIsRecurring] = useState(initialTask?.isRecurring || false);
  const [recurringPattern, setRecurringPattern] = useState<'daily' | 'weekly' | 'monthly'>(
    initialTask?.recurringPattern || 'daily'
  );
  const [hasAlarm, setHasAlarm] = useState(initialTask?.hasAlarm || false);
  const [alarmTime, setAlarmTime] = useState(initialTask?.alarmTime || '09:00');
  const [calendarMarkColor, setCalendarMarkColor] = useState<CalendarMarkColor>(
    initialTask?.calendarMarkColor || 'orange'
  );

  useEffect(() => {
    if (isOpen && !initialTask?.location && !location) {
      setIsLocating(true);
      getCurrentUserCity()
        .then((city) => {
          if (city) setLocation(city);
        })
        .finally(() => {
          setIsLocating(false);
        });
    }
  }, [isOpen, initialTask, location]);

  if (!isOpen) return null;

  const handleDetectCity = async () => {
    setIsLocating(true);
    const city = await getCurrentUserCity();
    if (city) {
      setLocation(city);
      aegisAudio.playTelemetryBeep(1200, 0.05);
    }
    setIsLocating(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const newTask: Task = {
      id: initialTask?.id || `task_${Date.now()}`,
      title: title.trim(),
      description: description.trim(),
      category,
      priority,
      status: initialTask?.status || 'active',
      dueDate: dueDate.trim(),
      dueTimestamp: initialTask?.dueTimestamp || Date.now() + 86400000,
      location: location.trim() || undefined,
      isRecurring,
      recurringPattern: isRecurring ? recurringPattern : undefined,
      hasAlarm,
      alarmTime: hasAlarm ? alarmTime : undefined,
      calendarMarkColor,
      createdAt: initialTask?.createdAt || Date.now(),
    };

    aegisAudio.playSuccessChime();
    speakAegis(
      `Mission objective logged: ${newTask.title}. Priority level ${
        newTask.priority === 3 ? 'critical red alert' : newTask.priority
      }.`,
      voiceEnabled
    );
    onSaveTask(newTask);
    onClose();
  };

  const handleTestAlarm = () => {
    aegisAudio.playAlarmSound();
    speakAegis(`Testing AEGIS audio alert for ${title || 'mission objective'}.`, voiceEnabled);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4 overflow-y-auto">
      <div className="relative w-full max-w-xl border border-orange-500/50 bg-gradient-to-b from-[#180408] to-[#0c0104] rounded-2xl p-6 shadow-[0_0_50px_rgba(255,61,0,0.3)] max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-orange-500/30 pb-4 mb-5">
          <div className="flex items-center gap-2">
            <CheckSquare className="w-5 h-5 text-orange-400" />
            <h3 className="text-base font-bold text-white tracking-wider font-mono">
              {initialTask ? '// RECALIBRATE MISSION OBJECTIVE //' : '// ADD NEW MISSION OBJECTIVE //'}
            </h3>
          </div>
          <button
            onClick={onClose}
            id="close-task-modal-btn"
            className="p-1 rounded-lg text-neutral-400 hover:text-white hover:bg-white/10"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-mono text-neutral-400 uppercase mb-1">
              Mission Title *
            </label>
            <input
              type="text"
              id="task-title-input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Recalibrate Arc Reactor power grid"
              required
              className="w-full bg-neutral-900/80 border border-orange-500/30 rounded-xl px-4 py-2.5 text-white placeholder-neutral-500 text-sm focus:outline-none focus:border-orange-500 font-mono"
            />
          </div>

          <div>
            <label className="block text-xs font-mono text-neutral-400 uppercase mb-1">
              Description / Technical Specs
            </label>
            <textarea
              id="task-desc-input"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Optional notes or engineering details..."
              rows={2}
              className="w-full bg-neutral-900/80 border border-orange-500/30 rounded-xl px-4 py-2.5 text-white placeholder-neutral-500 text-sm focus:outline-none focus:border-orange-500 font-mono"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-mono text-neutral-400 uppercase mb-1">
                Category
              </label>
              <select
                id="task-category-select"
                value={category}
                onChange={(e) => setCategory(e.target.value as TaskCategory)}
                className="w-full bg-neutral-900/80 border border-orange-500/30 rounded-xl px-3 py-2.5 text-white text-sm focus:outline-none focus:border-orange-500 font-mono"
              >
                <option value="work">Work // Enterprise</option>
                <option value="stark_tech">Stark Tech // R&amp;D</option>
                <option value="fitness">Fitness // Training</option>
                <option value="health">Health // Biometrics</option>
                <option value="personal">Personal // Family</option>
                <option value="urgent">Urgent // Critical</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-mono text-neutral-400 uppercase mb-1">
                Priority Alert Level
              </label>
              <select
                id="task-priority-select"
                value={priority}
                onChange={(e) => setPriority(Number(e.target.value) as PriorityLevel)}
                className="w-full bg-neutral-900/80 border border-orange-500/30 rounded-xl px-3 py-2.5 text-white text-sm focus:outline-none focus:border-orange-500 font-mono"
              >
                <option value={1}>Level 1 - Standard</option>
                <option value={2}>Level 2 - High Priority</option>
                <option value={3}>Level 3 - Critical Red Alert</option>
              </select>
            </div>
          </div>

          {/* Location / Geolocation Auto-Detection */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-mono text-neutral-400 uppercase flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-orange-400" />
                <span>Sector // Geolocation City</span>
              </label>
              <button
                type="button"
                onClick={handleDetectCity}
                disabled={isLocating}
                className="text-[10px] font-mono px-2 py-0.5 rounded bg-orange-500/20 hover:bg-orange-500/30 border border-orange-500/40 text-orange-300 flex items-center gap-1 transition-all"
              >
                <RefreshCw className={`w-3 h-3 ${isLocating ? 'animate-spin text-cyan-400' : ''}`} />
                <span>{isLocating ? 'Locating...' : 'Auto-Detect City'}</span>
              </button>
            </div>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g. Malibu, US // Stark Tower"
              className="w-full bg-neutral-900/80 border border-orange-500/30 rounded-xl px-4 py-2.5 text-white placeholder-neutral-500 text-sm focus:outline-none focus:border-orange-500 font-mono"
            />
          </div>

          {/* Calendar Color Marking Picker */}
          <div>
            <label className="block text-xs font-mono text-neutral-400 uppercase mb-1 flex items-center gap-1.5">
              <Tag className="w-3.5 h-3.5 text-cyan-400" />
              <span>Calendar Marking // Color Tag</span>
            </label>
            <div className="flex items-center gap-2 flex-wrap">
              {COLOR_OPTIONS.map((c) => (
                <button
                  type="button"
                  key={c.id}
                  onClick={() => setCalendarMarkColor(c.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono border flex items-center gap-1.5 transition-all ${
                    calendarMarkColor === c.id
                      ? `${c.bg} ${c.border} text-white shadow-[0_0_10px_rgba(255,61,0,0.5)] scale-105`
                      : 'bg-neutral-900/60 border-neutral-700 text-neutral-400 hover:text-white'
                  }`}
                >
                  <span className={`w-2.5 h-2.5 rounded-full ${c.bg}`} />
                  <span>{c.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Alarm Trigger & Time Configuration */}
          <div className="p-3 rounded-xl bg-neutral-900/60 border border-orange-500/30 space-y-3">
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  id="task-alarm-checkbox"
                  checked={hasAlarm}
                  onChange={(e) => setHasAlarm(e.target.checked)}
                  className="rounded border-orange-500 text-orange-600 focus:ring-0"
                />
                <span className="text-xs font-mono text-white flex items-center gap-1.5">
                  <Bell className="w-3.5 h-3.5 text-orange-400" />
                  Set AEGIS Audio Alarm / Chime Alert
                </span>
              </label>

              <button
                type="button"
                onClick={handleTestAlarm}
                className="text-[10px] font-mono px-2 py-1 rounded bg-orange-500/20 hover:bg-orange-500/30 border border-orange-500/40 text-orange-300 flex items-center gap-1"
              >
                <Volume2 className="w-3 h-3" />
                <span>Test Alarm</span>
              </button>
            </div>

            {hasAlarm && (
              <div className="flex items-center gap-3 pt-1">
                <label className="text-xs font-mono text-neutral-400">Alarm Time (HH:MM):</label>
                <input
                  type="time"
                  value={alarmTime}
                  onChange={(e) => setAlarmTime(e.target.value)}
                  className="bg-black/60 border border-orange-500/40 rounded-lg px-3 py-1 text-white font-mono text-xs focus:outline-none focus:border-orange-500"
                />
              </div>
            )}
          </div>

          <div>
            <label className="block text-xs font-mono text-neutral-400 uppercase mb-1">
              Due Date / Deadline Timeline
            </label>
            <div className="relative">
              <input
                type="text"
                id="task-due-input"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                placeholder="e.g. Tomorrow at 5:00 PM or Friday"
                className="w-full bg-neutral-900/80 border border-orange-500/30 rounded-xl px-4 py-2.5 text-white placeholder-neutral-500 text-sm focus:outline-none focus:border-orange-500 font-mono"
              />
              <Calendar className="absolute right-3 top-3 w-4 h-4 text-neutral-500" />
            </div>
          </div>

          <div className="p-3 rounded-xl bg-neutral-900/50 border border-orange-500/20">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                id="task-recurring-checkbox"
                checked={isRecurring}
                onChange={(e) => setIsRecurring(e.target.checked)}
                className="rounded border-orange-500 text-orange-600 focus:ring-0"
              />
              <span className="text-xs font-mono text-white flex items-center gap-1.5">
                <Repeat className="w-3.5 h-3.5 text-orange-400" />
                Enable Recurring Protocol (Daily/Weekly workflow)
              </span>
            </label>

            {isRecurring && (
              <div className="mt-3 pl-6">
                <select
                  id="recurring-pattern-select"
                  value={recurringPattern}
                  onChange={(e) =>
                    setRecurringPattern(e.target.value as 'daily' | 'weekly' | 'monthly')
                  }
                  className="w-full bg-neutral-950 border border-orange-500/30 rounded-lg px-3 py-1.5 text-white text-xs font-mono"
                >
                  <option value="daily">Daily - Auto reset at midnight</option>
                  <option value="weekly">Weekly - Every Monday/Friday</option>
                  <option value="monthly">Monthly - Monthly review cycle</option>
                </select>
              </div>
            )}
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-orange-500/20">
            <button
              type="button"
              onClick={onClose}
              id="cancel-task-btn"
              className="px-4 py-2 rounded-xl text-xs font-mono text-neutral-400 hover:text-white"
            >
              CANCEL
            </button>
            <button
              type="submit"
              id="save-task-btn"
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-orange-600 to-red-600 text-white font-bold text-xs tracking-widest uppercase flex items-center gap-1.5 shadow-[0_0_20px_#ff3d00]"
            >
              <Plus className="w-4 h-4" />
              <span>{initialTask ? 'UPDATE MISSION' : 'ENGAGE MISSION'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
