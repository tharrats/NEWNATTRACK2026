export const BARCELONA_TZ = 'Europe/Madrid';

export function getTodayBarcelona(): string {
  const now = new Date();
  const barcelonaDate = new Date(now.toLocaleString('en-US', { timeZone: BARCELONA_TZ }));
  return barcelonaDate.toISOString().split('T')[0];
}

export function formatDateBarcelona(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  const barcelonaDate = new Date(d.toLocaleString('en-US', { timeZone: BARCELONA_TZ }));
  return barcelonaDate.toISOString().split('T')[0];
}

export function parseBarcelonaDate(dateString: string): Date {
  return new Date(dateString + 'T00:00:00');
}

export function addDays(dateString: string, days: number): string {
  const date = parseBarcelonaDate(dateString);
  date.setDate(date.getDate() + days);
  return formatDateBarcelona(date);
}

export function getMonthDates(year: number, month: number): string[] {
  const dates: string[] = [];
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  for (let day = 1; day <= daysInMonth; day++) {
    const date = new Date(year, month, day);
    dates.push(formatDateBarcelona(date));
  }

  return dates;
}

export function getCurrentMonth(): { year: number; month: number } {
  const today = getTodayBarcelona();
  const date = parseBarcelonaDate(today);
  return { year: date.getFullYear(), month: date.getMonth() };
}

export function formatDisplayDate(dateString: string): string {
  const date = parseBarcelonaDate(dateString);
  return date.toLocaleDateString('ca-ES', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
}
