import { defineConfig } from '@playwright/test';

const results = process.env.RESULTS_DIR ?? 'e2e/results';

export default defineConfig({
  testDir: 'e2e',
  // Vitest collects *.test.ts and *.spec.ts, so these files need a name of their own.
  testMatch: '*.e2e.ts',
  outputDir: `${results}/traces`,
  workers: 1,
  forbidOnly: Boolean(process.env.CI),
  reporter: [
    ['list'],
    ['json', { outputFile: `${results}/results.json` }],
    ['html', { outputFolder: `${results}/report`, open: 'never' }],
  ],
  // A passing run is evidence too, so record it, not only failures.
  use: { channel: 'chrome', trace: 'on', screenshot: 'on' },
});
