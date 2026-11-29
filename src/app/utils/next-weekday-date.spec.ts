import { describe, expect, it } from 'vitest';
import { formatDateForInput, nextWeekdayDate } from './next-weekday-date';

describe('nextWeekdayDate', () => {
  it('returns the next weekday and skips the weekend', () => {
    expect(formatDateForInput(nextWeekdayDate(new Date(2026, 10, 26)))).toBe('2026-11-27');
    expect(formatDateForInput(nextWeekdayDate(new Date(2026, 10, 27)))).toBe('2026-11-30');
    expect(formatDateForInput(nextWeekdayDate(new Date(2026, 10, 28)))).toBe('2026-11-30');
    expect(formatDateForInput(nextWeekdayDate(new Date(2026, 10, 29)))).toBe('2026-11-30');
  });
});
