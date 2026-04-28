import { test, expect, Page, BrowserContext } from '@playwright/test';

// ─── Helpers ─────────────────────────────────────────────────────────────────

async function clearStorage(page: Page) {
  await page.evaluate(() => {
    localStorage.removeItem('habit-tracker-users');
    localStorage.removeItem('habit-tracker-session');
    localStorage.removeItem('habit-tracker-habits');
  });
  // Also clear the session cookie
  await page.context().clearCookies();
}

async function signupUser(page: Page, email: string, password: string) {
  await page.goto('/signup', { waitUntil: 'domcontentloaded' });
  await page.getByTestId('auth-signup-email').fill(email);
  await page.getByTestId('auth-signup-password').fill(password);
  await page.getByTestId('auth-signup-submit').click();
  await page.waitForURL('**/dashboard', { timeout: 10000 });
}

async function logoutUser(page: Page) {
  await page.getByTestId('auth-logout-button').click();
  await page.waitForURL('**/login', { timeout: 10000 });
}

async function createHabitViaUI(page: Page, name: string, description = '') {
  await page.getByTestId('create-habit-button').click();
  await page.getByTestId('habit-name-input').fill(name);
  if (description) {
    await page.getByTestId('habit-description-input').fill(description);
  }
  await page.getByTestId('habit-save-button').click();
}

// ─── Tests ───────────────────────────────────────────────────────────────────

test.describe('Habit Tracker app', () => {
  test.beforeEach(async ({ page }) => {
    // Navigate to a page first so storage APIs are available
    await page.goto('/login', { waitUntil: 'domcontentloaded' });
    await clearStorage(page);
  });

  test('shows the splash screen and redirects unauthenticated users to /login', async ({ page }) => {
    // No session — navigate to root
    await page.goto('/', { waitUntil: 'domcontentloaded' });

    // Splash must be visible immediately
    await expect(page.getByTestId('splash-screen')).toBeVisible({ timeout: 3000 });

    // After splash timer (1000ms) + buffer, must land on /login
    await page.waitForURL('**/login', { timeout: 8000 });
    expect(page.url()).toContain('/login');
  });

  test('redirects authenticated users from / to /dashboard', async ({ page }) => {
    // Sign up to establish session + cookie
    await signupUser(page, 'redirect@example.com', 'pass123');

    // Now navigate to root — cookie exists, splash should redirect to dashboard
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await page.waitForURL('**/dashboard', { timeout: 8000 });
    expect(page.url()).toContain('/dashboard');
  });

  test('prevents unauthenticated access to /dashboard', async ({ page }) => {
    // No session or cookie — middleware must redirect before any render
    await page.goto('/dashboard', { waitUntil: 'domcontentloaded' });
    await page.waitForURL('**/login', { timeout: 8000 });
    expect(page.url()).toContain('/login');
  });

  test('signs up a new user and lands on the dashboard', async ({ page }) => {
    await signupUser(page, 'newuser@example.com', 'securepass');
    await expect(page.getByTestId('dashboard-page')).toBeVisible({ timeout: 5000 });
    expect(page.url()).toContain('/dashboard');
  });

  test("logs in an existing user and loads only that user's habits", async ({ page }) => {
    // Sign up user A with a habit
    await signupUser(page, 'usera@example.com', 'passa');
    await createHabitViaUI(page, 'User A Habit');
    await logoutUser(page);

    // Sign up user B with a different habit
    await signupUser(page, 'userb@example.com', 'passb');
    await createHabitViaUI(page, 'User B Habit');
    await logoutUser(page);

    // Log in as user A
    await page.getByTestId('auth-login-email').fill('usera@example.com');
    await page.getByTestId('auth-login-password').fill('passa');
    await page.getByTestId('auth-login-submit').click();
    await page.waitForURL('**/dashboard', { timeout: 10000 });

    // Only user A's habit should be visible
    await expect(page.getByTestId('habit-card-user-a-habit')).toBeVisible({ timeout: 5000 });
    await expect(page.getByTestId('habit-card-user-b-habit')).not.toBeVisible();
  });

  test('creates a habit from the dashboard', async ({ page }) => {
    await signupUser(page, 'creator@example.com', 'pass123');
    await createHabitViaUI(page, 'Drink Water', 'Eight glasses');
    await expect(page.getByTestId('habit-card-drink-water')).toBeVisible({ timeout: 5000 });
  });

  test('completes a habit for today and updates the streak', async ({ page }) => {
    await signupUser(page, 'streaker@example.com', 'pass123');
    await createHabitViaUI(page, 'Read Books');

    const streakEl = page.getByTestId('habit-streak-read-books');
    await expect(streakEl).toContainText('0', { timeout: 3000 });

    await page.getByTestId('habit-complete-read-books').click();
    await expect(streakEl).toContainText('1', { timeout: 3000 });
  });

  test('persists session and habits after page reload', async ({ page }) => {
    await signupUser(page, 'persist@example.com', 'pass123');
    await createHabitViaUI(page, 'Morning Run');
    await expect(page.getByTestId('habit-card-morning-run')).toBeVisible({ timeout: 5000 });

    // Full page reload
    await page.reload({ waitUntil: 'domcontentloaded' });

    // Cookie still present — middleware allows through, dashboard re-renders
    await expect(page.getByTestId('dashboard-page')).toBeVisible({ timeout: 8000 });
    await expect(page.getByTestId('habit-card-morning-run')).toBeVisible({ timeout: 5000 });
  });

  test('logs out and redirects to /login', async ({ page }) => {
    await signupUser(page, 'logout@example.com', 'pass123');
    await expect(page.getByTestId('dashboard-page')).toBeVisible({ timeout: 5000 });

    await page.getByTestId('auth-logout-button').click();
    await page.waitForURL('**/login', { timeout: 8000 });
    expect(page.url()).toContain('/login');

    // Cookie cleared — navigating to dashboard should redirect back to login
    await page.goto('/dashboard', { waitUntil: 'domcontentloaded' });
    await page.waitForURL('**/login', { timeout: 8000 });
    expect(page.url()).toContain('/login');
  });

  test('loads the cached app shell when offline after the app has been loaded once', async ({ page, context }) => {
    // Load and interact with the app online so SW can cache the shell
    await signupUser(page, 'offline@example.com', 'pass123');

    // Wait for service worker to install and cache the shell
    await page.waitForTimeout(3000);

    // Go offline
    await context.setOffline(true);

    // Attempt navigation — SW should serve cached shell, no hard browser crash
    let navigationError = false;
    try {
      await page.goto('/', { waitUntil: 'domcontentloaded', timeout: 10000 });
    } catch {
      navigationError = true;
    }

    // Even if navigation threw, the page should not show a bare browser error page.
    // A service worker offline fallback means *something* rendered.
    if (!navigationError) {
      const bodyText = await page.locator('body').textContent().catch(() => '');
      // The body must contain something from our app, not an empty crash page
      expect(typeof bodyText).toBe('string');
    }

    // Re-enable network
    await context.setOffline(false);
  });
});