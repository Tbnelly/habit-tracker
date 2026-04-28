import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';

// Mock next/navigation
const mockPush = vi.fn();
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: mockPush, replace: mockPush }),
}));

// Mock localStorage
const localStorageMock = (() => {
  let store: Record<string, string> = {};
  return {
    getItem: (key: string) => store[key] ?? null,
    setItem: (key: string, value: string) => { store[key] = value; },
    removeItem: (key: string) => { delete store[key]; },
    clear: () => { store = {}; },
  };
})();

Object.defineProperty(global, 'localStorage', { value: localStorageMock });
Object.defineProperty(global, 'crypto', {
  value: { randomUUID: () => `uuid-${Math.random().toString(36).slice(2)}` },
});

import SignupForm from '../../src/components/auth/SignupForm';
import LoginForm from '../../src/components/auth/LoginForm';
import { saveUsers, getSession } from '../../src/storage/localStorage';
import { User } from '../../src/types/auth';

describe('auth flow', () => {
  beforeEach(() => {
    localStorageMock.clear();
    mockPush.mockClear();
  });

  it('submits the signup form and creates a session', async () => {
    const user = userEvent.setup();
    render(<SignupForm />);

    await user.type(screen.getByTestId('auth-signup-email'), 'test@example.com');
    await user.type(screen.getByTestId('auth-signup-password'), 'password123');
    await user.click(screen.getByTestId('auth-signup-submit'));

    await waitFor(() => {
      const session = getSession();
      expect(session).not.toBeNull();
      expect(session?.email).toBe('test@example.com');
      expect(mockPush).toHaveBeenCalledWith('/dashboard');
    });
  });

  it('shows an error for duplicate signup email', async () => {
    const user = userEvent.setup();

    // Pre-seed a user
    const existingUser: User = {
      id: 'existing-1',
      email: 'duplicate@example.com',
      password: 'pass',
      createdAt: new Date().toISOString(),
    };
    saveUsers([existingUser]);

    render(<SignupForm />);
    await user.type(screen.getByTestId('auth-signup-email'), 'duplicate@example.com');
    await user.type(screen.getByTestId('auth-signup-password'), 'newpass');
    await user.click(screen.getByTestId('auth-signup-submit'));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('User already exists');
    });
    expect(mockPush).not.toHaveBeenCalledWith('/dashboard');
  });

  it('submits the login form and stores the active session', async () => {
    const user = userEvent.setup();

    // Pre-seed a user
    const existingUser: User = {
      id: 'user-login-1',
      email: 'login@example.com',
      password: 'mypassword',
      createdAt: new Date().toISOString(),
    };
    saveUsers([existingUser]);

    render(<LoginForm />);
    await user.type(screen.getByTestId('auth-login-email'), 'login@example.com');
    await user.type(screen.getByTestId('auth-login-password'), 'mypassword');
    await user.click(screen.getByTestId('auth-login-submit'));

    await waitFor(() => {
      const session = getSession();
      expect(session).not.toBeNull();
      expect(session?.userId).toBe('user-login-1');
      expect(mockPush).toHaveBeenCalledWith('/dashboard');
    });
  });

  it('shows an error for invalid login credentials', async () => {
    const user = userEvent.setup();

    render(<LoginForm />);
    await user.type(screen.getByTestId('auth-login-email'), 'nobody@example.com');
    await user.type(screen.getByTestId('auth-login-password'), 'wrongpass');
    await user.click(screen.getByTestId('auth-login-submit'));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('Invalid email or password');
    });
    expect(mockPush).not.toHaveBeenCalledWith('/dashboard');
  });
});
