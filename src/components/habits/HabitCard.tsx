'use client';

import { useState } from 'react';
import { Habit } from '@/types/habit';
import { getHabitSlug } from '@/lib/slug';
import { calculateCurrentStreak } from '@/lib/streaks';

interface HabitCardProps {
  habit: Habit;
  today: string;
  onToggleComplete: (habit: Habit) => void;
  onEdit: (habit: Habit) => void;
  onDelete: (habit: Habit) => void;
}

export default function HabitCard({
  habit,
  today,
  onToggleComplete,
  onEdit,
  onDelete,
}: HabitCardProps) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const slug = getHabitSlug(habit.name);
  const streak = calculateCurrentStreak(habit.completions, today);
  const isCompleted = habit.completions.includes(today);
  const initials = habit.name.slice(0, 2).toUpperCase();

  return (
    <article
      data-testid={`habit-card-${slug}`}
      className={`habit-card${isCompleted ? ' habit-card--completed' : ''}`}
      aria-label={`${habit.name} habit`}
    >
      <div className="habit-card-header">
        <div className="habit-card-info">
          <h3 className="habit-card-name">{habit.name}</h3>
          {habit.description && (
            <p className="habit-card-description">{habit.description}</p>
          )}
          <div className="habit-card-meta">
            <span className="habit-frequency-badge">⟳ Daily</span>
            {isCompleted && (
              <span className="habit-frequency-badge" style={{ background: 'var(--color-brand-light)', color: 'var(--color-brand-deeper)' }}>
                ✓ Done today
              </span>
            )}
          </div>
        </div>

        <div
          data-testid={`habit-streak-${slug}`}
          className="habit-streak"
          aria-label={`${streak} day streak`}
        >
          <span className="habit-streak-icon">{streak > 0 ? '🔥' : '○'}</span>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', lineHeight: 1 }}>
            <span className="habit-streak-count">{streak}</span>
            <span className="habit-streak-label">streak</span>
          </div>
        </div>
      </div>

      <div className="habit-card-divider" />

      <div className="habit-card-actions">
        <button
          data-testid={`habit-complete-${slug}`}
          onClick={() => onToggleComplete(habit)}
          className={`btn habit-complete-btn${isCompleted ? ' habit-complete-btn--done' : ''}`}
          aria-pressed={isCompleted}
          aria-label={isCompleted ? `Unmark ${habit.name} as complete` : `Mark ${habit.name} as complete`}
        >
          {isCompleted ? '✓ Completed' : '○  Mark Done'}
        </button>

        <div className="habit-action-group">
          <button
            data-testid={`habit-edit-${slug}`}
            onClick={() => onEdit(habit)}
            className="btn btn-secondary btn-sm"
            aria-label={`Edit ${habit.name}`}
          >
            ✎ Edit
          </button>
          <button
            data-testid={`habit-delete-${slug}`}
            onClick={() => setConfirmDelete(true)}
            className="btn btn-danger-ghost btn-sm"
            aria-label={`Delete ${habit.name}`}
            style={{ display: confirmDelete ? 'none' : undefined }}
          >
            ✕ Delete
          </button>
        </div>

        {confirmDelete && (
          <div className="confirm-delete" role="alertdialog" aria-label="Confirm deletion">
            <span className="confirm-delete-text">⚠ Delete "{habit.name}"?</span>
            <button
              data-testid="confirm-delete-button"
              onClick={() => onDelete(habit)}
              className="btn btn-danger btn-sm"
            >
              Yes, Delete
            </button>
            <button
              onClick={() => setConfirmDelete(false)}
              className="btn btn-secondary btn-sm"
            >
              Cancel
            </button>
          </div>
        )}
      </div>
    </article>
  );
}
