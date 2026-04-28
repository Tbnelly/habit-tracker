'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import {
  getSession,
  clearSession,
  getHabitsForUser,
  createHabit,
  updateHabit,
  deleteHabit,
} from '@/storage/localStorage';
import { toggleHabitCompletion } from '@/lib/habits';
import { calculateCurrentStreak } from '@/lib/streaks';
import { Session } from '@/types/auth';
import { Habit } from '@/types/habit';
import HabitList from '@/components/habits/HabitList';
import HabitForm from '@/components/habits/HabitForm';

type ModalMode = 'create' | 'edit';

export default function DashboardPage() {
  const router = useRouter();
  const routerRef = useRef(router);
  routerRef.current = router;

  const [session, setSession] = useState<Session | null>(null);
  const [habits, setHabits] = useState<Habit[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [modalMode, setModalMode] = useState<ModalMode>('create');
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);
  const [today] = useState(() => new Date().toISOString().split('T')[0]);

  const loadHabits = useCallback((userId: string) => {
    setHabits(getHabitsForUser(userId));
  }, []);

  useEffect(() => {
    const s = getSession();
    if (!s || !s.userId) {
      routerRef.current.replace('/login');
      return;
    }
    setSession(s);
    loadHabits(s.userId);
  }, [loadHabits]);

  const handleLogout = () => {
    clearSession();
    router.replace('/login');
  };

  const handleCreateHabit = (name: string, description: string) => {
    if (!session) return;
    createHabit(session.userId, name, description);
    loadHabits(session.userId);
    setShowForm(false);
  };

  const handleEditHabit = (name: string, description: string) => {
    if (!editingHabit) return;
    updateHabit({ ...editingHabit, name, description });
    if (session) loadHabits(session.userId);
    setShowForm(false);
    setEditingHabit(null);
  };

  const handleToggleComplete = (habit: Habit) => {
    updateHabit(toggleHabitCompletion(habit, today));
    if (session) loadHabits(session.userId);
  };

  const handleDeleteHabit = (habit: Habit) => {
    deleteHabit(habit.id);
    if (session) loadHabits(session.userId);
  };

  const openCreateForm = () => { setModalMode('create'); setEditingHabit(null); setShowForm(true); };
  const openEditForm = (habit: Habit) => { setModalMode('edit'); setEditingHabit(habit); setShowForm(true); };
  const handleCancelForm = () => { setShowForm(false); setEditingHabit(null); };

  if (!session) return null;

  // Compute stats
  const completedToday = habits.filter(h => h.completions.includes(today)).length;
  const bestStreak = habits.reduce((max, h) => Math.max(max, calculateCurrentStreak(h.completions, today)), 0);
  const avatarInitial = session.email[0].toUpperCase();

  return (
    <div data-testid="dashboard-page" className="dashboard">
      {/* ── Header ── */}
      <header className="dashboard-header">
        <div className="dashboard-header-content">
          <div className="dashboard-brand">
            <div className="dashboard-brand-icon" aria-hidden="true">✓</div>
            <h1 className="dashboard-title">Habit Tracker</h1>
          </div>
          <div className="dashboard-header-right">
            <div className="dashboard-user-badge">
              <div className="dashboard-user-avatar" aria-hidden="true">{avatarInitial}</div>
              <span className="dashboard-user-email">{session.email}</span>
            </div>
            <button
              data-testid="auth-logout-button"
              onClick={handleLogout}
              className="btn btn-ghost btn-sm"
              aria-label="Log out"
            >
              Log Out
            </button>
          </div>
        </div>
      </header>

      {/* ── Main ── */}
      <main className="dashboard-main">
        <div className="dashboard-content">

          {/* Stats bar */}
          {habits.length > 0 && (
            <div className="dashboard-stats">
              <div className="stat-card">
                <span className="stat-card-value">{habits.length}</span>
                <span className="stat-card-label">Habits</span>
              </div>
              <div className="stat-card">
                <span className="stat-card-value green">{completedToday}</span>
                <span className="stat-card-label">Done today</span>
              </div>
              <div className="stat-card">
                <span className="stat-card-value amber">{bestStreak}</span>
                <span className="stat-card-label">Best streak</span>
              </div>
            </div>
          )}

          {/* Section header */}
          <div className="dashboard-actions-bar">
            <h2 className="dashboard-section-title">
              {habits.length === 0 ? 'My Habits' : `My Habits (${habits.length})`}
            </h2>
            <button
              data-testid="create-habit-button"
              onClick={openCreateForm}
              className="btn btn-primary"
              aria-label="Create a new habit"
            >
              + New Habit
            </button>
          </div>

          {/* Modal */}
          {showForm && (
            <div className="modal-overlay" role="dialog" aria-modal="true">
              <div className="modal">
                <h2 className="modal-title">
                  {modalMode === 'create' ? 'New Habit' : 'Edit Habit'}
                </h2>
                <HabitForm
                  initial={modalMode === 'edit' && editingHabit ? editingHabit : undefined}
                  onSave={modalMode === 'create' ? handleCreateHabit : handleEditHabit}
                  onCancel={handleCancelForm}
                />
              </div>
            </div>
          )}

          {/* List or empty state */}
          {habits.length === 0 ? (
            <div data-testid="empty-state" className="empty-state">
              <div className="empty-state-icon">🌱</div>
              <h3 className="empty-state-title">No habits yet</h3>
              <p className="empty-state-text">
                Start small. Create your first habit and build a streak today.
              </p>
              <button onClick={openCreateForm} className="btn btn-primary">
                + Create your first habit
              </button>
            </div>
          ) : (
            <HabitList
              habits={habits}
              today={today}
              onToggleComplete={handleToggleComplete}
              onEdit={openEditForm}
              onDelete={handleDeleteHabit}
            />
          )}
        </div>
      </main>
    </div>
  );
}
