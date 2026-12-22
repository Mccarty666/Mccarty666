const BASE = 'http://127.0.0.1:9444';
const DIR = process.argv[2] ?? '';
const files = ['hero.svg', 'divider.svg', 'stats.svg', 'stack.svg', 'languages.svg', 'projects.svg', 'contact.svg'];

const list = async (): Promise<Array<{ id: string; url: string; webSocketDebuggerUrl?: string }>> =>
  (await (await fetch(`${BASE}/json/list`)).json()) as Array<{ id: string; url: string; webSocketDebuggerUrl?: string }>;

const open = async (url: string): Promise<void> => {
  await fetch(`${BASE}/json/new?${encodeURIComponent(url)}`, { method: 'PUT' });
};

for (const file of files) {
  const url = `file:///${DIR.replace(/\\/g, '/')}/${file}`;
  await open(url);
  await new Promise((r) => setTimeout(r, 1200));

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
      const out = [];
      const issues = [];
      for (const el of svg.querySelectorAll('text, rect')) {
        if (el.closest('defs') || el.closest('mask') || el.closest('clipPath')) continue;
        let box;
        try { box = el.getBBox(); } catch { continue; }
        if (box.width === 0 || box.height === 0) continue;
        const x1 = box.x;
        const y1 = box.y;
        const x2 = box.x + box.width;
        const y2 = box.y + box.height;
        if (x1 < -1 || y1 < -1 || x2 > vb.width + 1 || y2 > vb.height + 1) {
          issues.push((el.tagName === 'text' ? 'TEXT: ' + (el.textContent ?? '').slice(0, 30) : 'RECT') + ' @ ' + [x1, y1, x2, y2].map((v) => Math.round(v)).join(','));
        }
      }
      return {
        vb: [vb.width, vb.height],
        textCount: svg.querySelectorAll('text').length,
        issues,
      };
    })()`,
  });

  const value = result.result?.result?.value;
  console.log(`${file}: vb=${value.vb?.join('x')} texts=${value.textCount} outOfBounds=${value.issues.length}`);
  for (const issue of value.issues ?? []) console.log('   !', issue);
  ws.close();
}

process.exit(0);
