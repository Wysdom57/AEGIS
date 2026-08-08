import { TaskCategory, PriorityLevel } from '../types/aegis';

export interface ParsedNLPResult {
  rawText: string;
  type: 'task' | 'calendar_event';
  title: string;
  dueDateStr: string; // human readable
  dueTimestamp: number;
  category: TaskCategory;
  priority: PriorityLevel;
  confidence: number;
}

/**
 * Intelligent NLP Parser for instant task scheduling
 * E.g., "remind me tomorrow at 4pm to review stark industries quarterly budget"
 * E.g., "meeting with pepper potts on Friday at 2pm priority critical"
 */
export function parseNaturalLanguageCommand(input: string): ParsedNLPResult {
  const text = input.trim();
  const lower = text.toLowerCase();

  // 1. Detect Category
  let category: TaskCategory = 'work';
  if (
    lower.includes('workout') ||
    lower.includes('gym') ||
    lower.includes('run') ||
    lower.includes('exercise') ||
    lower.includes('cardio')
  ) {
    category = 'fitness';
  } else if (
    lower.includes('doctor') ||
    lower.includes('meditation') ||
    lower.includes('sleep') ||
    lower.includes('water') ||
    lower.includes('health') ||
    lower.includes('checkup')
  ) {
    category = 'health';
  } else if (
    lower.includes('stark') ||
    lower.includes('suit') ||
    lower.includes('arc reactor') ||
    lower.includes('code') ||
    lower.includes('deploy') ||
    lower.includes('tech') ||
    lower.includes('server')
  ) {
    category = 'stark_tech';
  } else if (
    lower.includes('urgent') ||
    lower.includes('emergency') ||
    lower.includes('critical') ||
    lower.includes('red alert') ||
    lower.includes('asap')
  ) {
    category = 'urgent';
  } else if (
    lower.includes('family') ||
    lower.includes('dinner') ||
    lower.includes('pepper') ||
    lower.includes('morgan') ||
    lower.includes('personal') ||
    lower.includes('shopping') ||
    lower.includes('buy')
  ) {
    category = 'personal';
  }

  // 2. Detect Priority
  let priority: PriorityLevel = 2; // Default High
  if (
    lower.includes('critical') ||
    lower.includes('urgent') ||
    lower.includes('red alert') ||
    lower.includes('priority 3') ||
    lower.includes('asap')
  ) {
    priority = 3;
  } else if (
    lower.includes('low priority') ||
    lower.includes('whenever') ||
    lower.includes('optional') ||
    lower.includes('priority 1')
  ) {
    priority = 1;
  }

  // 3. Detect Date/Time
  const now = new Date();
  let targetDate = new Date();
  let dueDateStr = 'Today';

  // Tomorrow check
  if (lower.includes('tomorrow')) {
    targetDate.setDate(now.getDate() + 1);
    dueDateStr = 'Tomorrow';
  } else if (lower.includes('day after tomorrow')) {
    targetDate.setDate(now.getDate() + 2);
    dueDateStr = 'In 2 days';
  } else if (lower.includes('next week')) {
    targetDate.setDate(now.getDate() + 7);
    dueDateStr = 'Next week';
  } else if (lower.includes('in 1 hour') || lower.includes('in an hour')) {
    targetDate.setHours(now.getHours() + 1);
    dueDateStr = 'In 1 hour';
  } else if (lower.includes('in 30 min') || lower.includes('in half an hour')) {
    targetDate.setMinutes(now.getMinutes() + 30);
    dueDateStr = 'In 30 mins';
  } else {
    // Check for weekdays e.g. "on friday", "next monday"
    const days = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
    for (let i = 0; i < days.length; i++) {
      if (lower.includes(days[i])) {
        const currentDay = now.getDay();
        let diff = i - currentDay;
        if (diff <= 0) diff += 7;
        targetDate.setDate(now.getDate() + diff);
        dueDateStr = days[i].charAt(0).toUpperCase() + days[i].slice(1);
        break;
      }
    }
  }

  // Time check e.g., "at 3pm", "at 10:30am", "at 14:00"
  const timeRegex = /at\s+(\d{1,2})(?::(\d{2}))?\s*(am|pm)?/i;
  const timeMatch = lower.match(timeRegex);
  if (timeMatch) {
    let hours = parseInt(timeMatch[1], 10);
    const minutes = timeMatch[2] ? parseInt(timeMatch[2], 10) : 0;
    const ampm = timeMatch[3];

    if (ampm && ampm.toLowerCase() === 'pm' && hours < 12) {
      hours += 12;
    } else if (ampm && ampm.toLowerCase() === 'am' && hours === 12) {
      hours = 0;
    }
    targetDate.setHours(hours, minutes, 0, 0);
    const timeFormatted = targetDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    dueDateStr += ` at ${timeFormatted}`;
  } else {
    targetDate.setHours(17, 0, 0, 0); // Default 5 PM
  }

  // 4. Clean Title by removing scheduling trigger phrases
  let cleanTitle = text
    .replace(/remind me to /i, '')
    .replace(/remind me /i, '')
    .replace(/schedule a /i, '')
    .replace(/schedule /i, '')
    .replace(/add task to /i, '')
    .replace(/add to calendar /i, '')
    .replace(timeRegex, '')
    .replace(/\b(tomorrow|today|next week|monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b/gi, '')
    .replace(/\b(priority critical|priority high|priority low|urgent|asap)\b/gi, '')
    .replace(/\s+/g, ' ')
    .trim();

  // Capitalize first letter
  if (cleanTitle.length > 0) {
    cleanTitle = cleanTitle.charAt(0).toUpperCase() + cleanTitle.slice(1);
  } else {
    cleanTitle = 'Scheduled Action Item';
  }

  // 5. Determine if it is a calendar event or task
  const isMeeting =
    lower.includes('meeting') ||
    lower.includes('call ') ||
    lower.includes('conference') ||
    lower.includes('appointment') ||
    lower.includes('session');

  return {
    rawText: input,
    type: isMeeting ? 'calendar_event' : 'task',
    title: cleanTitle,
    dueDateStr,
    dueTimestamp: targetDate.getTime(),
    category,
    priority,
    confidence: 0.94,
  };
}
