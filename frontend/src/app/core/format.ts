export function formatDate(value: string | null | undefined): string {
  if (!value) return 'Дата не указана';

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return 'Дата не указана';

  return new Intl.DateTimeFormat('ru-RU', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

export function formatTime(value: string | null | undefined): string {
  if (!value) return '';

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return '';

  return new Intl.DateTimeFormat('ru-RU', {
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

const STUDENT_STATUS_LABELS: Record<string, string> = {
  active: 'Ожидает приёма',
  called: 'Вызван',
  accepted: 'Приём состоялся',
  cancelled: 'Отменена',
  no_show: 'Не явился',
};

export function studentStatusLabel(status: string): string {
  return STUDENT_STATUS_LABELS[status] ?? status;
}
