import { describe, it, expect } from 'vitest';
import {
  getLocalDateKey,
  parseDateKey,
  addDays,
  diffDays,
  getWeekdayKey,
  isWeekend,
  formatVnDate,
  formatVnd,
  getMonthDays,
} from '../dateUtils';

describe('dateUtils', () => {
  it('formats local calendar date without UTC shift at 00:30 local time', () => {
    const earlyMorning = new Date(2026, 11, 1, 0, 30, 0);
    expect(getLocalDateKey(earlyMorning)).toBe('2026-12-01');
    const parsed = parseDateKey('2026-12-01');
    expect(parsed.getFullYear()).toBe(2026);
    expect(parsed.getMonth()).toBe(11);
    expect(parsed.getDate()).toBe(1);
  });

  it('computes exact 67-day campaign span 2026-12-01..2027-02-05', () => {
    expect(diffDays('2026-12-01', '2027-02-05') + 1).toBe(67);
    expect(addDays('2026-12-01', 66)).toBe('2027-02-05');
    expect(addDays('2027-02-05', 1)).toBe('2027-02-06');
  });

  it('identifies weekdays and weekends for Tet 2027 dates', () => {
    expect(getWeekdayKey('2026-12-01')).toBe('tue');
    expect(getWeekdayKey('2026-12-06')).toBe('sun');
    expect(isWeekend('2026-12-06')).toBe(true);
    expect(isWeekend('2027-02-06')).toBe(true);
    expect(isWeekend('2026-12-01')).toBe(false);
  });

  it('formats Vietnamese dates, VND currency, and month days', () => {
    expect(formatVnDate('2027-02-06', true)).toBe('06/02/2027');
    expect(formatVnDate('2027-01-30', false)).toBe('30/01');
    expect(formatVnd(90000)).toBe('90.000đ');
    const feb2027 = getMonthDays(2027, 1);
    expect(feb2027).toHaveLength(28);
    expect(feb2027[0]).toBe('2027-02-01');
    expect(feb2027[27]).toBe('2027-02-28');
  });
});
