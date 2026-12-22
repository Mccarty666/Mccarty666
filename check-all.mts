import { readdirSync } from 'node:fs';
import { join } from 'node:path';

const BASE = 'http://127.0.0.1:9444';
const DIR = process.argv[2] ?? '';
const files = readdirSync(DIR).filter((name) => name.endsWith('.svg')).sort();

const list = async (): Promise<Array<{ id: string; url: string; webSocketDebuggerUrl?: string }>> =>
  (await (await fetch(`${BASE}/json/list`)).json()) as Array<{ id: string; url: string; webSocketDebuggerUrl?: string }>;

for (const file of files) {
  const url = `file:///${DIR.replace(/\\/g, '/')}/${file}`;
  await fetch(`${BASE}/json/new?${encodeURIComponent(url)}`, { method: 'PUT' });
  await new Promise((r) => setTimeout(r, 700));

  const target = (await list()).find((t) => t.url.endsWith(file));
  if (!target?.webSocketDebuggerUrl) {
    console.log(`NO TARGET ${file}`);
    continue;
  }

  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((r) => ws.addEventListener('open', r, { once: true }));
  let id = 0;
  const pending = new Map<number, (d: any) => void>();
  ws.addEventListener('message', (e) => {
    const d = JSON.parse(String(e.data));
    if (typeof d.id === 'number') {
      pending.get(d.id)?.(d);
      pending.delete(d.id);
    }
  });
  const send = (method: string, params: Record<string, unknown> = {}): Promise<any> =>
    new Promise((res) => {
      const i = ++id;
      pending.set(i, res);
      ws.send(JSON.stringify({ id: i, method, params }));
    });

  const result = await send('Runtime.evaluate', {
    awaitPromise: true,
    returnByValue: true,
    expression: `(() => {
      const svg = document.querySelector('svg');
      if (!svg) return { err: 'no svg' };
      const vb = svg.viewBox.baseVal;
      const issues = [];
      const texts = [...svg.querySelectorAll('text')].filter((t) => !t.closest('defs') && !t.closest('mask'));
      const boxes = texts.map((t) => ({ el: t, b: t.getBBox() }));
      for (const { el, b } of boxes) {
        const x1 = b.x, y1 = b.y, x2 = b.x + b.width, y2 = b.y + b.height;
        if (x1 < -0.5 || y1 < -0.5 || x2 > vb.width + 0.5 || y2 > vb.height + 0.5) {
          issues.push('OOB ' + (el.textContent ?? '').slice(0, 24) + ' [' + [x1, y1, x2, y2].map(Math.round).join(',') + ']');
        }
      }
      for (let i = 0; i < boxes.length; i++) {
        for (let j = i + 1; j < boxes.length; j++) {
          const a = boxes[i].b, c = boxes[j].b;
          const ox = Math.min(a.x + a.width, c.x + c.width) - Math.max(a.x, c.x);
          const oy = Math.min(a.y + a.height, c.y + c.height) - Math.max(a.y, c.y);
          if (ox > 1 && oy > 1) {
            issues.push('OVERLAP "' + (boxes[i].el.textContent ?? '').slice(18) + '" x "' + (boxes[j].el.textContent ?? '').slice(18) + '"');
          }
        }
      }
      return { vb: [vb.width, vb.height], texts: texts.length, issues };
    })()`,
  });

  const value = result.result?.result?.value;
  const status = (value.issues ?? []).length === 0 ? 'OK ' : 'BAD';
  console.log(`${status} ${file} (${value.vb?.join('x')}, ${value.texts} texts)`);
  for (const issue of value.issues ?? []) console.log('    !', issue);
  ws.close();
}
process.exit(0);
