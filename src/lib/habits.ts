import { Habit } from '@/types/habit';

/**
 * Toggles the completion of a habit for a given date.
 * - If the date does not exist in completions, add it
 * - If the date already exists, remove it
 * - Returns a new Habit object (does not mutate the original)
 * - No duplicate dates in the returned completions array
 */
export function toggleHabitCompletion(habit: Habit, date: string): Habit {
  const existing = new Set(habit.completions);

  if (existing.has(date)) {
    existing.delete(date);
  } else {
    existing.add(date);
  }

  return {
    ...habit,
    completions: Array.from(existing),
  };
}
