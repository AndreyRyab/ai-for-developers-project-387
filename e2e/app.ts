import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { createInterface } from 'node:readline';
import { test as base } from '@playwright/test';

/**
 * Runs each scenario against its own server process, so every calendar starts empty.
 * `APP_DIR` points to another checkout, such as the base commit. Its web app must be built.
 */
export const test = base.extend<{ appDir: string }>({
  appDir: [process.env.APP_DIR ?? '.', { option: true }],
  baseURL: async ({ appDir }, use) => {
    // Without a build, the server answers API requests only, and every scenario fails for the wrong reason.
    if (!existsSync(join(appDir, 'web/dist/index.html'))) throw new Error(`Build the web app in ${appDir} first.`);
    const server = spawn(process.execPath, ['api/server.ts'], {
      cwd: appDir,
      env: { ...process.env, HOST: '127.0.0.1', PORT: '0', CALENDAR_TIME_ZONE: 'Europe/Belgrade' },
      stdio: ['ignore', 'pipe', 'inherit'],
    });
    try {
      let address: string | undefined;
      for await (const line of createInterface({ input: server.stdout })) {
        address = /listening at (\S+)/.exec(line)?.[1];
        if (address) break;
      }
      if (!address) throw new Error(`The server in ${appDir} stopped before it published its address.`);
      await use(address);
    } finally {
      // Bookings live in memory, so there is nothing to shut down cleanly.
      server.kill('SIGKILL');
    }
  },
});

export { expect } from '@playwright/test';
