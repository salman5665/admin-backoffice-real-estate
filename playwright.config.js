import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests/e2e',
  timeout: 45000,
  fullyParallel: false,
  workers: 1,
  reporter: [['list']],
  use: {
    baseURL: 'http://127.0.0.1:4020',
    headless: true,
    ...(process.platform === 'win32' ? { channel: 'msedge' } : {}),
  },
  webServer: {
    command: 'node tests/e2e/start-e2e-server.js',
    url: 'http://127.0.0.1:4020',
    reuseExistingServer: false,
    timeout: 120000,
  },
});
