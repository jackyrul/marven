import { getLanguage, t } from '@/lib/i18n';

export const DAY_MS = 24 * 60 * 60 * 1000;

export function startOfDay(now: number): number {
  const date = new Date(now);
  date.setHours(0, 0, 0, 0);
  return date.getTime();
}

export function formatWhen(timestamp: number, now = Date.now()): string {
  const diff = now - timestamp;
  if (diff < 60_000) return t('Just now');
  if (diff < 3_600_000) return t('{count} min ago', { count: Math.floor(diff / 60_000) });
  if (timestamp >= startOfDay(now)) return t('{count}h ago', { count: Math.floor(diff / 3_600_000) });
  if (timestamp >= startOfDay(now) - DAY_MS) return t('Yesterday');
  return new Date(timestamp).toLocaleDateString(getLanguage() === 'ru' ? 'ru' : undefined, { day: 'numeric', month: 'short' });
}

export function formatClock(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  return `${Math.floor(safe / 60)}:${String(safe % 60).padStart(2, '0')}`;
}
