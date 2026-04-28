'use client';

import { useState } from 'react';
import { getUserByEmail, createUser, saveSession } from '@/storage/localStorage';
import { useRouter } from 'next/navigation';

export default function SignupForm() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      setError('Email is required');
      setLoading(false);
      return;
    }

    if (!password) {
      setError('Password is required');
      setLoading(false);
      return;
    }

    const existing = getUserByEmail(trimmedEmail);
    if (existing) {
      setError('User already exists');
      setLoading(false);
      return;
    }

    const user = createUser(trimmedEmail, password);
    saveSession({ userId: user.id, email: user.email });
    router.push('/dashboard');
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="auth-form"
      noValidate
      aria-label="Signup form"
    >
      <div className="form-group">
        <label htmlFor="signup-email" className="form-label">
          Email
        </label>
        <input
          id="signup-email"
          type="email"
          data-testid="auth-signup-email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="form-input"
          autoComplete="email"
          required
          placeholder="you@example.com"
        />
      </div>

      <div className="form-group">
        <label htmlFor="signup-password" className="form-label">
          Password
        </label>
        <input
          id="signup-password"
          type="password"
          data-testid="auth-signup-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="form-input"
          autoComplete="new-password"
          required
          placeholder="Create a password"
        />
      </div>

      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}

      <button
        type="submit"
        data-testid="auth-signup-submit"
        className="btn btn-primary"
        disabled={loading}
      >
        {loading ? 'Creating account…' : 'Create Account'}
      </button>
    </form>
  );
}
