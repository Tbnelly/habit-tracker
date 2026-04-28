import SignupForm from '@/components/auth/SignupForm';
import Link from 'next/link';

export const metadata = { title: 'Sign Up — Habit Tracker' };

export default function SignupPage() {
  return (
    <main className="auth-page">
      <div className="auth-container">
        <div className="auth-header">
          <div className="auth-logo" aria-hidden="true">✓</div>
          <h1 className="auth-title">Start building habits</h1>
          <p className="auth-subtitle">Free forever. No credit card needed.</p>
        </div>
        <SignupForm />
        <p className="auth-footer-text">
          Already have an account?{' '}
          <Link href="/login" className="auth-link">Log in →</Link>
        </p>
      </div>
    </main>
  );
}
