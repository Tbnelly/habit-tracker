import { User, Session } from '@/types/auth';
import { Habit } from '@/types/habit';

const KEYS = {
  users: 'habit-tracker-users',
  session: 'habit-tracker-session',
  habits: 'habit-tracker-habits',
} as const;

// ─── Helpers ──────────────────────────────────────────────────────────────────

function safeRead<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWrite(key: string, value: unknown): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // storage quota exceeded – silent fail
  }
}

// ─── Users ────────────────────────────────────────────────────────────────────

export function getUsers(): User[] {
  return safeRead<User[]>(KEYS.users, []);
}

export function saveUsers(users: User[]): void {
  safeWrite(KEYS.users, users);
}

export function getUserByEmail(email: string): User | undefined {
  return getUsers().find((u) => u.email.toLowerCase() === email.toLowerCase());
}

export function createUser(email: string, password: string): User {
  const user: User = {
    id: crypto.randomUUID(),
    email,
    password,
    createdAt: new Date().toISOString(),
  };
  const users = getUsers();
  saveUsers([...users, user]);
  return user;
}

// ─── Session ──────────────────────────────────────────────────────────────────

export function getSession(): Session | null {
  return safeRead<Session | null>(KEYS.session, null);
}

export function saveSession(session: Session): void {
  safeWrite(KEYS.session, session);
  // Mirror to cookie so middleware can guard /dashboard server-side
  if (typeof document !== 'undefined') {
    document.cookie = `habit-tracker-session=${encodeURIComponent(
      JSON.stringify(session)
    )};path=/;SameSite=Lax`;
  }
}

export function clearSession(): void {
  safeWrite(KEYS.session, null);
  // Clear the cookie mirror
  if (typeof document !== 'undefined') {
    document.cookie =
      'habit-tracker-session=;path=/;expires=Thu, 01 Jan 1970 00:00:00 GMT;SameSite=Lax';
  }
}

// ─── Habits ───────────────────────────────────────────────────────────────────

export function getHabits(): Habit[] {
  return safeRead<Habit[]>(KEYS.habits, []);
}

export function saveHabits(habits: Habit[]): void {
  safeWrite(KEYS.habits, habits);
}

export function getHabitsForUser(userId: string): Habit[] {
  return getHabits().filter((h) => h.userId === userId);
}

export function createHabit(
  userId: string,
  name: string,
  description: string,
): Habit {
  const habit: Habit = {
    id: crypto.randomUUID(),
    userId,
    name,
    description,
    frequency: 'daily',
    createdAt: new Date().toISOString(),
    completions: [],
  };
  const habits = getHabits();
  saveHabits([...habits, habit]);
  return habit;
}

export function updateHabit(updated: Habit): void {
  const habits = getHabits();
  saveHabits(habits.map((h) => (h.id === updated.id ? updated : h)));
}

export function deleteHabit(id: string): void {
  const habits = getHabits();
  saveHabits(habits.filter((h) => h.id !== id));
}