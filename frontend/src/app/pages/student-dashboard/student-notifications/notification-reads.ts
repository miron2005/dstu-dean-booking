const READ_KEY = 'read_student_notifications';

export function getReadNotificationIds(): number[] {
  const saved = localStorage.getItem(READ_KEY);

  if (!saved) {
    return [];
  }

  try {
    const parsed: unknown = JSON.parse(saved);

    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed.filter((id): id is number => typeof id === 'number');
  } catch {
    return [];
  }
}

export function saveReadNotificationIds(ids: number[]): void {
  localStorage.setItem(READ_KEY, JSON.stringify(ids));
}
