import { describe, it, expect } from 'vitest';
import { calculateCurrentStreak } from '../../src/lib/streaks';

/* MENTOR_TRACE_STAGE3_HABIT_A91 */
describe('calculateCurrentStreak', () => {
  it('returns 0 when completions is empty', () => {
    expect(calculateCurrentStreak([], '2024-06-10')).toBe(0);
  });

  it('returns 0 when today is not completed', () => {
    expect(calculateCurrentStreak(['2024-06-09'], '2024-06-10')).toBe(0);
    expect(calculateCurrentStreak(['2024-06-08', '2024-06-09'], '2024-06-10')).toBe(0);
  });

  it('returns the correct streak for consecutive completed days', () => {
    expect(calculateCurrentStreak(['2024-06-10'], '2024-06-10')).toBe(1);
    expect(calculateCurrentStreak(['2024-06-09', '2024-06-10'], '2024-06-10')).toBe(2);
    expect(calculateCurrentStreak(['2024-06-08', '2024-06-09', '2024-06-10'], '2024-06-10')).toBe(3);
  });

  it('ignores duplicate completion dates', () => {
    expect(
      calculateCurrentStreak(
        ['2024-06-10', '2024-06-10', '2024-06-09', '2024-06-09'],
        '2024-06-10'
      )
    ).toBe(2);
  });

  it('breaks the streak when a calendar day is missing', () => {
    // today and two days ago but NOT yesterday → streak is 1
    expect(
      calculateCurrentStreak(['2024-06-08', '2024-06-10'], '2024-06-10')
    ).toBe(1);
    // yesterday but not today → 0
    expect(
      calculateCurrentStreak(['2024-06-09'], '2024-06-10')
    ).toBe(0);
  });
});
