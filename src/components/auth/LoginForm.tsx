'use client';

import { useState } from 'react';
import { getUserByEmail, saveSession } from '@/storage/localStorage';
import { useRouter } from 'next/navigation';

export default function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const user = getUserByEmail(email.trim());

    if (!user || user.password !== password) {
      setError('Invalid email or password');
      setLoading(false);
      return;
    }

    saveSession({ userId: user.id, email: user.email });
    router.push('/dashboard');
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="auth-form"
      noValidate
      aria-label="Login form"
    >
      <div className="form-group">
        <label htmlFor="login-email" className="form-label">
          Email
        </label>
        <input
          id="login-email"
          type="email"
          data-testid="auth-login-email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="form-input"
          autoComplete="email"
          required
          placeholder="you@example.com"
        />
      </div>

      <div className="form-group">
        <label htmlFor="login-password" className="form-label">
          Password
        </label>
        <input
          id="login-password"
          type="password"
          data-testid="auth-login-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="form-input"
          autoComplete="current-password"
          required
          placeholder="••••••••"
        />
      </div>

      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}

      <button
        type="submit"
        data-testid="auth-login-submit"
        className="btn btn-primary"
        disabled={loading}
      >
        {loading ? 'Logging in…' : 'Log In'}
      </button>
    </form>
  );
}
