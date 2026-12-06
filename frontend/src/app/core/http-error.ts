export function errorText(err: any, fallback: string): string {
  const detail = err?.error?.detail;

  return typeof detail === 'string' ? detail : fallback;
}
