import { describe, it, expect } from 'vitest';
import { toggleHabitCompletion } from '../../src/lib/habits';
import { Habit } from '../../src/types/habit';

const makeHabit = (completions: string[] = []): Habit => ({
  id: 'test-id',
  userId: 'user-1',
  name: 'Drink Water',
  description: '',
  frequency: 'daily',
  createdAt: '2024-01-01T00:00:00.000Z',
  completions,
});

describe('toggleHabitCompletion', () => {
  it('adds a completion date when the date is not present', () => {
    const habit = makeHabit([]);
    const result = toggleHabitCompletion(habit, '2024-06-10');
    expect(result.completions).toContain('2024-06-10');
    expect(result.completions).toHaveLength(1);
  });

  it('removes a completion date when the date already exists', () => {
    const habit = makeHabit(['2024-06-10', '2024-06-09']);
    const result = toggleHabitCompletion(habit, '2024-06-10');
    expect(result.completions).not.toContain('2024-06-10');
    expect(result.completions).toContain('2024-06-09');
  });

  it('does not mutate the original habit object', () => {
    const habit = makeHabit(['2024-06-09']);
    const originalCompletions = [...habit.completions];
    toggleHabitCompletion(habit, '2024-06-10');
    expect(habit.completions).toEqual(originalCompletions);
  });

  it('does not return duplicate completion dates', () => {
    // Even if the input somehow had duplicates, the output should not
    const habit = makeHabit(['2024-06-10', '2024-06-10']);
    // Toggling OFF then back ON
    const removed = toggleHabitCompletion(habit, '2024-06-10');
    expect(removed.completions.filter((d) => d === '2024-06-10')).toHaveLength(0);

    const added = toggleHabitCompletion(removed, '2024-06-10');
    expect(added.completions.filter((d) => d === '2024-06-10')).toHaveLength(1);
  });
});
