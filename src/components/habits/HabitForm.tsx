'use client';

import { useState } from 'react';
import { Habit } from '@/types/habit';
import { validateHabitName } from '@/lib/validators';

interface HabitFormProps {
  initial?: Habit;
  onSave: (name: string, description: string) => void;
  onCancel: () => void;
}

export default function HabitForm({ initial, onSave, onCancel }: HabitFormProps) {
  const [name, setName] = useState(initial?.name ?? '');
  const [description, setDescription] = useState(initial?.description ?? '');
  const [nameError, setNameError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const result = validateHabitName(name);
    if (!result.valid) {
      setNameError(result.error);
      return;
    }
    setNameError(null);
    onSave(result.value, description.trim());
  };

  return (
    <form
      onSubmit={handleSubmit}
      data-testid="habit-form"
      className="habit-form"
      aria-label={initial ? 'Edit habit' : 'Create habit'}
      noValidate
    >
      <div className="form-group">
        <label htmlFor="habit-name" className="form-label">
          Habit Name <span aria-hidden="true">*</span>
        </label>
        <input
          id="habit-name"
          type="text"
          data-testid="habit-name-input"
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            if (nameError) setNameError(null);
          }}
          className={`form-input${nameError ? ' form-input--error' : ''}`}
          placeholder="e.g. Drink Water"
          maxLength={80}
        />
        {nameError && (
          <p className="form-error" role="alert">
            {nameError}
          </p>
        )}
      </div>

      <div className="form-group">
        <label htmlFor="habit-description" className="form-label">
          Description <span className="form-label-optional">(optional)</span>
        </label>
        <textarea
          id="habit-description"
          data-testid="habit-description-input"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="form-input form-textarea"
          placeholder="What's the goal?"
          rows={3}
        />
      </div>

      <div className="form-group">
        <label htmlFor="habit-frequency" className="form-label">
          Frequency
        </label>
        <select
          id="habit-frequency"
          data-testid="habit-frequency-select"
          defaultValue="daily"
          className="form-input form-select"
          disabled
        >
          <option value="daily">Daily</option>
        </select>
      </div>

      <div className="habit-form-actions">
        <button
          type="button"
          onClick={onCancel}
          className="btn btn-secondary"
        >
          Cancel
        </button>
        <button
          type="submit"
          data-testid="habit-save-button"
          className="btn btn-primary"
        >
          {initial ? 'Save Changes' : 'Create Habit'}
        </button>
      </div>
    </form>
  );
}
