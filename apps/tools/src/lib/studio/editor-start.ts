// "Start editor" on the Video Editor page: opens D:\Editing\editor-bridge\start.cmd on this PC.
// Only when Content Studio itself runs on the PC and the page was opened there. It takes nothing from
// the request: the file it opens is fixed here (or by EDITOR_BRIDGE_DIR).
import { spawn } from 'child_process';
import { existsSync } from 'fs';
import path from 'path';
import { HttpError } from './server';

const PING = 'http://127.0.0.1:4317/api/ping';
const running = () => fetch(PING, { cache: 'no-store', signal: AbortSignal.timeout(1500) }).then((r) => r.ok, () => false);

export const isLocalHost = (host: string | null) => /^(localhost|127\.0\.0\.1)(:\d+)?$/i.test(host ?? '');

let startedAt = 0; // two quick presses open one window
export async function startEditor(host: string | null, origin: string | null) {
  const page = (() => { try { return new URL(origin ?? '').host; } catch { return null; } })();
  if (process.platform !== 'win32' || !isLocalHost(host) || !isLocalHost(page)) throw new HttpError(400, 'The editor can only be started from Content Studio opened on the editing PC.');
  if (await running()) return { running: true };
  const file = path.join(process.env.EDITOR_BRIDGE_DIR || 'D:\\Editing\\editor-bridge', 'start.cmd');
  if (!existsSync(file)) throw new HttpError(404, `${file} is not on this PC.`);
  if (Date.now() - startedAt < 10_000) return { running: false };
  startedAt = Date.now();
  // Through Explorer, the same as a double-click: the window is its own program, so it stays open when
  // Content Studio stops, and it does not get Content Studio's settings and keys.
  await new Promise<void>((resolve, reject) => {
    const child = spawn('explorer.exe', [file], { detached: true, stdio: 'ignore' });
    child.once('error', () => { startedAt = 0; reject(new HttpError(500, 'Windows could not open the editor.')); });
    child.once('spawn', () => { child.unref(); resolve(); });
  });
  return { running: false };
}
