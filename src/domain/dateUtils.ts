import type { DateKey, WeekdayKey } from './types';

const WEEKDAY_MAP: WeekdayKey[] = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];

export const WEEKDAY_LABELS_VI: Record<WeekdayKey, string> = {
  mon: 'Thứ 2',
  tue: 'Thứ 3',
  wed: 'Thứ 4',
  thu: 'Thứ 5',
  fri: 'Thứ 6',
  sat: 'Thứ 7',
  sun: 'Chủ Nhật',
};

export const WEEKDAY_SHORT_VI: Record<WeekdayKey, string> = {
  mon: 'T2',
  tue: 'T3',
  wed: 'T4',
  thu: 'T5',
  fri: 'T6',
  sat: 'T7',
  sun: 'CN',
};

export const WEEKDAY_ORDER: WeekdayKey[] = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

export function getLocalDateKey(date: Date = new Date()): DateKey {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

export function parseDateKey(key: DateKey): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1, 12, 0, 0, 0);
}

export function isValidDateKey(key: unknown): key is DateKey {
  if (typeof key !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(key)) return false;
  const [y, m, d] = key.split('-').map(Number);
  const dt = new Date(y, m - 1, d, 12, 0, 0, 0);
  return dt.getFullYear() === y && dt.getMonth() === m - 1 && dt.getDate() === d;
}

export function addDays(key: DateKey, days: number): DateKey {
  const dt = parseDateKey(key);
  dt.setDate(dt.getDate() + days);
  return getLocalDateKey(dt);
}

export function diffDays(from: DateKey, to: DateKey): number {
  const a = parseDateKey(from);
  const b = parseDateKey(to);
  return Math.round((b.getTime() - a.getTime()) / 86400000);
}

export function getWeekdayKey(key: DateKey): WeekdayKey {
  return WEEKDAY_MAP[parseDateKey(key).getDay()];
}

export function isWeekend(key: DateKey): boolean {
  const wd = getWeekdayKey(key);
  return wd === 'sat' || wd === 'sun';
}

export function formatVnDate(key: DateKey, withYear = false): string {
  if (!isValidDateKey(key)) return key;
  const [y, m, d] = key.split('-');
  return withYear ? `${d}/${m}/${y}` : `${d}/${m}`;
}

export function formatVnDateWithWeekday(key: DateKey, withYear = false): string {
  const wd = WEEKDAY_LABELS_VI[getWeekdayKey(key)];
  return `${wd}, ${formatVnDate(key, withYear)}`;
}

export function formatVnd(amount: number): string {
  const rounded = Math.round(amount);
  const sign = rounded < 0 ? '-' : '';
  const formatted = Math.abs(rounded)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${sign}${formatted}đ`;
}

export function getMonthDays(year: number, monthIndex0: number): DateKey[] {
  const days: DateKey[] = [];
  const total = new Date(year, monthIndex0 + 1, 0).getDate();
  for (let d = 1; d <= total; d++) {
    days.push(`${year}-${pad2(monthIndex0 + 1)}-${pad2(d)}`);
  }
  return days;
}
