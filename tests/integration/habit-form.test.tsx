import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';

// ─── Mocks ────────────────────────────────────────────────────────────────────
const mockPush = vi.fn();
const mockReplace = vi.fn();

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: mockPush, replace: mockReplace }),
}));

// ─── localStorage mock ────────────────────────────────────────────────────────
const store: Record<string, string> = {};
const localStorageMock = {
  getItem: (key: string): string | null => store[key] ?? null,
  setItem: (key: string, value: string): void => { store[key] = value; },
  removeItem: (key: string): void => { delete store[key]; },
  clear: (): void => { Object.keys(store).forEach((k) => delete store[k]); },
};
Object.defineProperty(global, 'localStorage', { value: localStorageMock, writable: false });

let uuidSeq = 0;
Object.defineProperty(global, 'crypto', {
  value: { randomUUID: (): string => `test-uuid-${++uuidSeq}` },
  writable: false,
});

import HabitForm from '../../src/components/habits/HabitForm';
import HabitCard from '../../src/components/habits/HabitCard';
import HabitList from '../../src/components/habits/HabitList';
import { saveSession, saveHabits } from '../../src/storage/localStorage';
import { Habit } from '../../src/types/habit';
import { Session } from '../../src/types/auth';

const TEST_SESSION: Session = { userId: 'user-habit-1', email: 'habit@test.com' };

const makeHabit = (overrides: Partial<Habit> = {}): Habit => ({
  id: `habit-${++uuidSeq}`,
  userId: 'user-habit-1',
  name: 'Drink Water',
  description: 'Stay hydrated',
  frequency: 'daily',
  createdAt: '2024-01-01T00:00:00.000Z',
  completions: [],
  ...overrides,
});

describe('habit form', () => {
  beforeEach(() => {
    localStorageMock.clear();
    mockPush.mockClear();
    mockReplace.mockClear();
    uuidSeq = 0;
    saveSession(TEST_SESSION);
  });

  it('shows a validation error when habit name is empty', async () => {
    const user = userEvent.setup();
    render(<HabitForm onSave={vi.fn()} onCancel={vi.fn()} />);
    await user.click(screen.getByTestId('habit-save-button'));
    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('Habit name is required');
    });
  });

  it('creates a new habit and renders it in the list', async () => {
    const user = userEvent.setup();
    const habits: Habit[] = [];
    const onSave = vi.fn((name: string, description: string) => {
      const h = makeHabit({ name, description });
      habits.push(h);
      saveHabits([...habits]);
      rerender(
        <HabitList habits={habits} today="2024-06-10" onToggleComplete={vi.fn()} onEdit={vi.fn()} onDelete={vi.fn()} />
      );
    });

    const { rerender } = render(<HabitForm onSave={onSave} onCancel={vi.fn()} />);

    await user.type(screen.getByTestId('habit-name-input'), 'Drink Water');
    await user.type(screen.getByTestId('habit-description-input'), 'Eight glasses a day');
    await user.click(screen.getByTestId('habit-save-button'));

    await waitFor(() => {
      expect(screen.getByTestId('habit-card-drink-water')).toBeInTheDocument();
    });
  });

  it('edits an existing habit and preserves immutable fields', async () => {
    const user = userEvent.setup();
    const original = makeHabit({
      name: 'Drink Water',
      completions: ['2024-06-01'],
      createdAt: '2024-01-01T00:00:00.000Z',
    });
    const onSave = vi.fn();

    render(<HabitForm initial={original} onSave={onSave} onCancel={vi.fn()} />);
    expect(screen.getByTestId('habit-name-input')).toHaveValue('Drink Water');

    await user.clear(screen.getByTestId('habit-name-input'));
    await user.type(screen.getByTestId('habit-name-input'), 'Drink More Water');
    await user.click(screen.getByTestId('habit-save-button'));

    await waitFor(() => {
      expect(onSave).toHaveBeenCalledWith('Drink More Water', expect.any(String));
    });

    // Immutable fields untouched on original object
    expect(original.id).toBeDefined();
    expect(original.userId).toBe('user-habit-1');
    expect(original.createdAt).toBe('2024-01-01T00:00:00.000Z');
    expect(original.completions).toEqual(['2024-06-01']);
  });

  it('deletes a habit only after explicit confirmation', async () => {
    const user = userEvent.setup();
    const onDelete = vi.fn();
    const habit = makeHabit({ name: 'Drink Water' });

    render(
      <HabitCard habit={habit} today="2024-06-10" onToggleComplete={vi.fn()} onEdit={vi.fn()} onDelete={onDelete} />
    );

    expect(screen.getByTestId('habit-card-drink-water')).toBeInTheDocument();

    // First click: shows confirm, does NOT call onDelete
    await user.click(screen.getByTestId('habit-delete-drink-water'));
    expect(onDelete).not.toHaveBeenCalled();
    expect(screen.getByTestId('confirm-delete-button')).toBeInTheDocument();

    // Second click on confirm: calls onDelete
    await user.click(screen.getByTestId('confirm-delete-button'));
    expect(onDelete).toHaveBeenCalledWith(habit);
  });

  it('toggles completion and updates the streak display', async () => {
    const user = userEvent.setup();
    const today = new Date().toISOString().split('T')[0];
    const habit = makeHabit({ name: 'Drink Water', completions: [] });

    const onToggle = vi.fn((h: Habit) => {
      const newCompletions = h.completions.includes(today)
        ? h.completions.filter((d) => d !== today)
        : [...h.completions, today];
      rerender(
        <HabitCard
          habit={{ ...h, completions: newCompletions }}
          today={today}
          onToggleComplete={onToggle}
          onEdit={vi.fn()}
          onDelete={vi.fn()}
        />
      );
    });

    const { rerender } = render(
      <HabitCard habit={habit} today={today} onToggleComplete={onToggle} onEdit={vi.fn()} onDelete={vi.fn()} />
    );

    expect(screen.getByTestId('habit-streak-drink-water')).toHaveTextContent('0');

    // Mark complete → streak becomes 1
    await user.click(screen.getByTestId('habit-complete-drink-water'));
    await waitFor(() => {
      expect(screen.getByTestId('habit-streak-drink-water')).toHaveTextContent('1');
    });

    // Unmark → streak back to 0
    await user.click(screen.getByTestId('habit-complete-drink-water'));
    await waitFor(() => {
      expect(screen.getByTestId('habit-streak-drink-water')).toHaveTextContent('0');
    });
  });
});
