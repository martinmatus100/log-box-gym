import { locale } from '../../i18n';

export function generateId(): string {
  return crypto.randomUUID();
}

/** Fecha en hora LOCAL como YYYY-MM-DD (toISOString usaría UTC y desfasaría el día por la noche). */
export function formatDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** Fecha guardada (YYYY-MM-DD) mostrada en el idioma activo. */
export function formatDisplayDate(dateStr: string, options: Intl.DateTimeFormatOptions): string {
  return new Date(dateStr + 'T00:00:00').toLocaleDateString(locale, options);
}

export function formatMoney(amount: number): string {
  return `$${amount.toLocaleString(locale)}`;
}

export function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}
