'use client';

export default function SplashScreen() {
  return (
    <div
      data-testid="splash-screen"
      className="splash-screen"
      role="status"
      aria-label="Loading Habit Tracker"
    >
      <div className="splash-content">
        <div className="splash-icon" aria-hidden="true">
          <svg width="64" height="64" viewBox="0 0 64 64" fill="none">
            <circle cx="32" cy="32" r="30" stroke="currentColor" strokeWidth="3" strokeOpacity="0.2" />
            <path
              d="M20 32 L28 40 L44 24"
              stroke="currentColor"
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
        <h1 className="splash-title">Habit Tracker</h1>
        <p className="splash-subtitle">Build streaks. Build yourself.</p>
        <div className="splash-loader" aria-hidden="true">
          <span></span>
          <span></span>
          <span></span>
        </div>
      </div>
    </div>
  );
}
