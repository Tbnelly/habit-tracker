/**
 * Calculates the current consecutive streak of completed days.
 *
 * Rules:
 * - Remove duplicates before calculation
 * - Sort dates before logic
 * - If today is not completed → streak is 0
 * - If today is completed → count consecutive calendar days backwards from today
 */
export function calculateCurrentStreak(
  completions: string[],
  today?: string,
): number {
  const todayDate =
    today ?? new Date().toISOString().split('T')[0];

  // Deduplicate
  const unique = Array.from(new Set(completions));

  // Sort ascending
  unique.sort();

  // Today must be completed for any streak
  if (!unique.includes(todayDate)) {
    return 0;
  }

  // Count consecutive days backwards from today
  let streak = 0;
  let current = new Date(todayDate + 'T00:00:00Z');

  while (true) {
    const dateStr = current.toISOString().split('T')[0];
    if (unique.includes(dateStr)) {
      streak++;
      current = new Date(current.getTime() - 86400000); // subtract one day in ms
    } else {
      break;
    }
  }

  return streak;
}
