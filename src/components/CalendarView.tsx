import React, { useState, useEffect } from 'react';
import {
  Calendar as CalendarIcon,
  Clock,
  MapPin,
  Users,
  ShieldCheck,
  RefreshCw,
  Plus,
  AlertTriangle,
  ExternalLink,
} from 'lucide-react';
import { CalendarEvent } from '../types/aegis';
import { aegisAudio, speakAegis } from '../utils/sound';
import { getCurrentUserCity, getCachedCity } from '../utils/geolocation';

interface CalendarViewProps {
  events: CalendarEvent[];
  onAddEvent: (event: CalendarEvent) => void;
  onSyncCalendar: () => void;
  isSyncing: boolean;
  voiceEnabled: boolean;
}

export const CalendarView: React.FC<CalendarViewProps> = ({
  events,
  onAddEvent,
  onSyncCalendar,
  isSyncing,
  voiceEnabled,
}) => {
  const [showAddModal, setShowAddModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newLocation, setNewLocation] = useState(getCachedCity() || '');
  const [newTime, setNewTime] = useState('Today at 3:00 PM - 4:00 PM');
  const [newPriority, setNewPriority] = useState<1 | 2 | 3>(2);
  const [isLocatingCity, setIsLocatingCity] = useState(false);

  useEffect(() => {
    if (showAddModal && !newLocation) {
      setIsLocatingCity(true);
      getCurrentUserCity()
        .then((city) => {
          if (city) setNewLocation(city);
        })
        .finally(() => {
          setIsLocatingCity(false);
        });
    }
  }, [showAddModal, newLocation]);

  const handleDetectCity = async () => {
    setIsLocatingCity(true);
    const city = await getCurrentUserCity();
    if (city) {
      setNewLocation(city);
      aegisAudio.playTelemetryBeep(1200, 0.05);
    }
    setIsLocatingCity(false);
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const newEv: CalendarEvent = {
      id: `event_${Date.now()}`,
      title: newTitle.trim(),
      startTime: new Date().toISOString(),
      endTime: new Date(Date.now() + 3600000).toISOString(),
      category: 'work',
      location: newLocation.trim() || 'Stark Tower // Conference Bay 2',
      priority: newPriority,
    };

    aegisAudio.playSuccessChime();
    speakAegis(`Calendar synchronization complete: ${newEv.title} logged.`, voiceEnabled);
    onAddEvent(newEv);
    setNewTitle('');
    setNewLocation('');
    setShowAddModal(false);
  };

  const handleSyncClick = () => {
    aegisAudio.playArcPowerSurge();
    speakAegis('Initiating encrypted bi-directional calendar and PC synchronization.', voiceEnabled);
    onSyncCalendar();
  };

  return (
    <div className="space-y-6">
      {/* Top Controls Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl bg-gradient-to-r from-[#180309] to-[#0e0104] border border-orange-500/30">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-orange-600/20 border border-orange-500/40 text-orange-400">
            <CalendarIcon className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white tracking-wide flex items-center gap-2 font-mono">
              <span>// AEGIS TACTICAL CALENDAR &amp; DEADLINE TIMELINE //</span>
            </h2>
            <p className="text-xs text-neutral-400 font-mono flex items-center gap-2 mt-0.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>Synced with PC Workstation &amp; Android Edge Vault (AES-256)</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleSyncClick}
            disabled={isSyncing}
            id="sync-calendar-btn"
            className="px-4 py-2 rounded-xl bg-neutral-900 border border-orange-500/30 hover:border-orange-500 text-xs font-mono text-orange-400 hover:text-white flex items-center gap-2 transition-all"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
            <span>{isSyncing ? 'SYNCING...' : 'SYNC PC / CALENDAR'}</span>
          </button>
          <button
            onClick={() => setShowAddModal(true)}
            id="add-calendar-event-btn"
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-500 hover:to-red-500 text-white font-semibold text-xs font-mono flex items-center gap-1.5 shadow-[0_0_15px_#ff3d00]"
          >
            <Plus className="w-4 h-4" />
            <span>SCHEDULE EVENT</span>
          </button>
        </div>
      </div>

      {/* Events Timeline */}
      <div className="space-y-3">
        {events.map((event) => {
          const isCritical = event.priority === 3;
          return (
            <div
              key={event.id}
              className={`relative p-5 rounded-xl border transition-all ${
                isCritical
                  ? 'bg-gradient-to-r from-red-950/40 via-red-900/20 to-black/60 border-red-500/50 shadow-[0_0_20px_rgba(255,0,0,0.15)]'
                  : 'bg-neutral-900/60 border-orange-500/20 hover:border-orange-500/40'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    {isCritical && (
                      <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase bg-red-600 text-white animate-pulse flex items-center gap-1">
                        <AlertTriangle className="w-3 h-3" /> RED ALERT DEADLINE
                      </span>
                    )}
                    <h3 className="text-base font-bold text-white font-mono">{event.title}</h3>
                  </div>

                  <div className="flex flex-wrap items-center gap-4 text-xs text-neutral-400 font-mono">
                    <span className="flex items-center gap-1.5 text-orange-400">
                      <Clock className="w-3.5 h-3.5" />
                      {new Date(event.startTime).toLocaleDateString([], {
                        weekday: 'short',
                        month: 'short',
                        day: 'numeric',
                      })}{' '}
                      //{' '}
                      {new Date(event.startTime).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>

                    {event.location && (
                      <span className="flex items-center gap-1.5 text-neutral-300">
                        <MapPin className="w-3.5 h-3.5 text-cyan-400" />
                        {event.location}
                      </span>
                    )}

                    {event.attendees && event.attendees.length > 0 && (
                      <span className="flex items-center gap-1.5 text-neutral-400">
                        <Users className="w-3.5 h-3.5" />
                        {event.attendees.join(', ')}
                      </span>
                    )}
                  </div>

                  {event.notes && (
                    <p className="text-xs text-neutral-400 font-sans mt-2 max-w-2xl">
                      {event.notes}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span className="px-3 py-1 rounded-full text-xs font-mono bg-orange-950/60 border border-orange-500/40 text-orange-300">
                    {event.priority === 3
                      ? 'PRIORITY 3 // CRITICAL'
                      : event.priority === 2
                      ? 'PRIORITY 2 // HIGH'
                      : 'PRIORITY 1 // STANDARD'}
                  </span>
                </div>
              </div>
            </div>
          );
        })}

        {events.length === 0 && (
          <div className="p-8 text-center rounded-xl border border-orange-500/20 bg-neutral-900/40">
            <p className="text-sm font-mono text-neutral-400">
              No calendar meetings scheduled. PC sync is active and listening for updates.
            </p>
          </div>
        )}
      </div>

      {/* Quick Schedule Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4">
          <div className="relative w-full max-w-md border border-orange-500/50 bg-[#140307] rounded-2xl p-6 shadow-[0_0_50px_rgba(255,61,0,0.3)]">
            <h3 className="text-base font-bold text-white mb-4 font-mono">
              // SCHEDULE STARK CALENDAR MEETING //
            </h3>

            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-xs font-mono text-neutral-400 uppercase mb-1">
                  Meeting Title
                </label>
                <input
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. Avengers Tactical Briefing"
                  required
                  className="w-full bg-neutral-900 border border-orange-500/30 rounded-xl px-3 py-2 text-white text-sm font-mono focus:outline-none focus:border-orange-500"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-mono text-neutral-400 uppercase flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-orange-400" />
                    <span>Location / Geolocation City</span>
                  </label>
                  <button
                    type="button"
                    onClick={handleDetectCity}
                    disabled={isLocatingCity}
                    className="text-[10px] font-mono px-2 py-0.5 rounded bg-orange-500/20 hover:bg-orange-500/30 border border-orange-500/40 text-orange-300 flex items-center gap-1 transition-all"
                  >
                    <RefreshCw className={`w-3 h-3 ${isLocatingCity ? 'animate-spin text-cyan-400' : ''}`} />
                    <span>{isLocatingCity ? 'Locating...' : 'Auto-Detect City'}</span>
                  </button>
                </div>
                <input
                  type="text"
                  value={newLocation}
                  onChange={(e) => setNewLocation(e.target.value)}
                  placeholder="e.g. Malibu, US // Stark Tower"
                  className="w-full bg-neutral-900 border border-orange-500/30 rounded-xl px-3 py-2 text-white text-sm font-mono focus:outline-none focus:border-orange-500"
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-neutral-400 uppercase mb-1">
                  Priority Alert Level
                </label>
                <select
                  value={newPriority}
                  onChange={(e) => setNewPriority(Number(e.target.value) as 1 | 2 | 3)}
                  className="w-full bg-neutral-900 border border-orange-500/30 rounded-xl px-3 py-2 text-white text-sm font-mono"
                >
                  <option value={1}>Standard (Level 1)</option>
                  <option value={2}>High Priority (Level 2)</option>
                  <option value={3}>Critical Red Alert (Level 3)</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-mono text-neutral-400 hover:text-white"
                >
                  CANCEL
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-orange-600 to-red-600 text-white font-bold text-xs uppercase font-mono shadow-[0_0_15px_#ff3d00]"
                >
                  LOG TO CALENDAR
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
