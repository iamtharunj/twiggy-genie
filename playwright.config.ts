import { existsSync } from 'node:fs';
import { defineConfig, devices } from '@playwright/test';
import { assertLocalDb } from './scripts/local-db.ts';

if (existsSync('.env.local')) process.loadEnvFile('.env.local'); // a DATABASE_URL already in the shell wins, as in CI

assertLocalDb(process.env.DATABASE_URL); // these tests create orders and delete users

const url = 'http://localhost:3100';

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    ...devices['Desktop Chrome'],
    channel: 'chrome', // the installed Chrome, so there is no browser to download
    baseURL: url,
    contextOptions: { reducedMotion: 'reduce' }, // also keeps the 3D scene off
    trace: 'retain-on-failure',
  },
  webServer: {
    command: 'npm run build && npm start -- -p 3100',
    url,
    timeout: 120_000,
    reuseExistingServer: false, // a server started by hand could be using another database
    // Empty keys win over .env.local: no model is called and no free quota is spent.
    env: { DATABASE_URL: process.env.DATABASE_URL!, GOOGLE_GENERATIVE_AI_API_KEY: '', GROQ_API_KEY: '', ORDER_STEP_SECONDS: '2' },
  },
});
