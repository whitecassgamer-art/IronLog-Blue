import type { BackupPayload, Exercise, WorkoutLog } from '../types/workout';

const STORAGE_KEYS = {
  LOGS: 'ironlog_blue_v1_logs',
  CUSTOM_EXERCISES: 'ironlog_blue_v1_custom_exercises',
  LEGACY_DEMO_FLAG: 'ironlog_blue_v1_is_demo',
} as const;

export function loadStoredLogs(): WorkoutLog[] {
  try {
    window.localStorage.removeItem(STORAGE_KEYS.LEGACY_DEMO_FLAG);
    const raw = window.localStorage.getItem(STORAGE_KEYS.LOGS);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const cleaned = parsed.filter(
      (item): item is WorkoutLog =>
        Boolean(item) && typeof item.id === 'string' && !item.id.startsWith('demo-')
    );
    if (cleaned.length !== parsed.length) {
      window.localStorage.setItem(STORAGE_KEYS.LOGS, JSON.stringify(cleaned));
    }
    return cleaned;
  } catch {
    return [];
  }
}

export function saveStoredLogs(logs: WorkoutLog[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEYS.LOGS, JSON.stringify(logs));
  } catch {
    // Ignore storage quota issues safely
  }
}

export function loadCustomExercises(): Exercise[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.CUSTOM_EXERCISES);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveCustomExercises(exercises: Exercise[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEYS.CUSTOM_EXERCISES, JSON.stringify(exercises));
  } catch {
    // Ignore storage quota issues safely
  }
}

export function createBackupPayload(logs: WorkoutLog[], customExercises: Exercise[]): BackupPayload {
  return {
    version: 1,
    app: 'IRONLOG BLUE',
    exportedAt: new Date().toISOString(),
    logs,
    customExercises,
  };
}

export function triggerJsonDownload(payload: BackupPayload, filename: string): void {
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}
