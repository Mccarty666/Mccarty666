import { readdirSync } from 'node:fs';

const BASE = 'http://127.0.0.1:9444';
const DIR = process.argv[2] ?? '';
const files = readdirSync(DIR).filter((f) => f.endsWith('.svg') && !f.startsWith('hero') && !f.startsWith('languages'));

const list = async (): Promise<Array<{ id: string; url: string; webSocketDebuggerUrl?: string }>> =>
  (await (await fetch(`${BASE}/json/list`)).json()) as Array<{ id: string; url: string; webSocketDebuggerUrl?: string }>;

for (const file of files) {
  await fetch(`${BASE}/json/new?${encodeURIComponent(`file:///${DIR.replace(/\\/g, '/')}/${file}`)}`, { method: 'PUT' });
  await new Promise((r) => setTimeout(r, 650));
  const target = (await list()).find((t) => t.url.endsWith(file));
  if (!target?.webSocketDebuggerUrl) continue;
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((r) => ws.addEventListener('open', r, { once: true }));
  const value = await new Promise<any>((resolve) => {
    ws.addEventListener('message', (e) => {
      const d = JSON.parse(String(e.data));
      if (d.id === 1) resolve(d.result?.result?.value);
    });
    ws.send(
      JSON.stringify({
        id: 1,
        method: 'Runtime.evaluate',
        params: {
          returnByValue: true,
          expression: `(() => {
            const svg = document.querySelector('svg');
            const rects = [...svg.querySelectorAll('rect')].filter((r) => !r.closest('defs') && !r.closest('mask') && !r.closest('clipPath')).map((r) => { const b = r.getBBox(); return { x: b.x, y: b.y, w: b.width, h: b.height, rx: r.getAttribute('rx') ?? r.getAttribute('width') }; });
            const out = [];
            for (const t of svg.querySelectorAll('text')) {
              if (t.closest('defs') || t.closest('mask')) continue;
              const b = t.getBBox();
              const pill = rects.some((r) => Math.abs(r.x - b.x) >= 0 && b.x >= r.x - 1 && b.y >= r.y - 1 && b.x + b.width <= r.x + r.w + 1 && b.y + b.height <= r.y + r.h + 1 && r.w < 400);
              if (!pill) out.push({ s: (t.textContent ?? '').slice(0, 28), x: Math.round(b.x), w: Math.round(b.width), fs: t.getAttribute('font-size') });
            }
            return out;
          })()`,
        },
      }),
    );
  });
  console.log(file, '->', JSON.stringify(value));
  ws.close();
}
process.exit(0);
