import { defineConfig } from '@playwright/test';

// Starts the web app only. The room falls back to the bundled books, so no API or database is needed.
export default defineConfig({
  testDir: './e2e',
  timeout: 30_000,
  use: { baseURL: 'http://localhost:3000' },
  webServer: { command: 'npm run build && npm run start', url: 'http://localhost:3000', reuseExistingServer: true, timeout: 180_000 },
});
