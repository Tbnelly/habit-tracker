import LoginForm from '@/components/auth/LoginForm';
import Link from 'next/link';

export const metadata = { title: 'Log In — Habit Tracker' };

export default function LoginPage() {
  return (
    <main className="auth-page">
      <div className="auth-container">
        <div className="auth-header">
          <div className="auth-logo" aria-hidden="true">✓</div>
          <h1 className="auth-title">Welcome back</h1>
          <p className="auth-subtitle">Log in to continue your streaks</p>
        </div>
        <LoginForm />
        <p className="auth-footer-text">
          No account yet?{' '}
          <Link href="/signup" className="auth-link">Create one free →</Link>
        </p>
      </div>
    </main>
  );
}
