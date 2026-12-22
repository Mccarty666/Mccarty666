const BASE = 'http://127.0.0.1:9444';
const file = process.argv[2] ?? '';
const url = `file:///${file.replace(/\\/g, '/')}`;
await fetch(`${BASE}/json/new?${encodeURIComponent(url)}`, { method: 'PUT' });
await new Promise((r) => setTimeout(r, 800));
const target = ((await (await fetch(`${BASE}/json/list`)).json()) as Array<{ id: string; url: string; webSocketDebuggerUrl?: string }>).find((t) => t.url.endsWith('.svg'));
if (!target?.webSocketDebuggerUrl) process.exit(1);
const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener('open', r, { once: true }));
ws.addEventListener('message', (e) => {
  const d = JSON.parse(String(e.data));
  if (d.id === 1) {
    console.log(JSON.stringify(d.result?.result?.value, null, 1));
    ws.close();
    process.exit(0);
  }
});
ws.send(
  JSON.stringify({
    id: 1,
    method: 'Runtime.evaluate',
    params: {
      returnByValue: true,
      expression: `(() => {
        const svg = document.querySelector('svg');
        const texts = [...svg.querySelectorAll('text')].filter((t) => !t.closest('defs') && !t.closest('mask'));
        return texts.map((t) => { const b = t.getBBox(); return { s: t.textContent, x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.width), h: Math.round(b.height) }; });
      })()`,
    },
  }),
);
