import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const outDir = process.argv[2];
if (!outDir) throw new Error('usage: gen-assets.mts <outDir>');
mkdirSync(outDir, { recursive: true });

const write = (name: string, content: string): void => {
  writeFileSync(join(outDir, name), content, 'utf8');
  console.log('wrote', name);
};

const MONO = "ui-monospace,Consolas,'Courier New',monospace";
const SANS = "'Segoe UI',system-ui,-apple-system,Roboto,Helvetica,Arial,sans-serif";

/** Heading section: 1200x80, gradient title, flanking animated lines. */
function heading(label: string): string {
  const size = 25;
  const spacing = 6;
  const textWidth = label.length * (size * 0.62 + spacing);
  const half = textWidth / 2;
  const inner = 600 - half - 34;
  const outer = Math.max(70, inner - 230);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="80" viewBox="0 0 1200 80" fill="none" role="img" aria-label="${label}">
  <defs>
    <linearGradient id="tg" x1="320" y1="0" x2="880" y2="0" gradientUnits="userSpaceOnUse">
      <stop stop-color="#818cf8"/><stop offset=".5" stop-color="#22d3ee"/><stop offset="1" stop-color="#c084fc"/>
    </linearGradient>
    <linearGradient id="ll" x1="${outer}" y1="0" x2="${inner}" y2="0" gradientUnits="userSpaceOnUse">
      <stop stop-color="#6366f1" stop-opacity="0"/><stop offset="1" stop-color="#22d3ee" stop-opacity=".85"/>
    </linearGradient>
    <linearGradient id="rl" x1="${1200 - inner}" y1="0" x2="${1200 - outer}" y2="0" gradientUnits="userSpaceOnUse">
      <stop stop-color="#22d3ee" stop-opacity=".85"/><stop offset="1" stop-color="#a855f7" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="sh" x1="0" y1="0" x2="140" y2="0" gradientUnits="userSpaceOnUse">
      <stop stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="#fff" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <line x1="${outer}" y1="40" x2="${inner}" y2="40" stroke="url(#ll)" stroke-width="1.5"/>
  <line x1="${1200 - inner}" y1="40" x2="${1200 - outer}" y2="40" stroke="url(#rl)" stroke-width="1.5"/>
  <text x="600" y="50" text-anchor="middle" font-family="${SANS}" font-size="${size}" font-weight="800" letter-spacing="${spacing}" fill="url(#tg)">${label}</text>
  <g>
    <animateTransform attributeName="transform" type="rotate" from="0 ${inner} 40" to="360 ${inner} 40" dur="10s" repeatCount="indefinite"/>
    <rect x="${inner - 6}" y="34" width="12" height="12" rx="2" fill="#0a1020" stroke="#22d3ee" stroke-width="1.5" transform="rotate(45 ${inner} 40)"/>
  </g>
  <g>
    <animateTransform attributeName="transform" type="rotate" from="360 ${1200 - inner} 40" to="0 ${1200 - inner} 40" dur="10s" repeatCount="indefinite"/>
    <rect x="${1200 - inner - 6}" y="34" width="12" height="12" rx="2" fill="#0a1020" stroke="#c084fc" stroke-width="1.5" transform="rotate(45 ${1200 - inner} 40)"/>
  </g>
  <circle cx="${outer + 14}" cy="40" r="2.5" fill="#818cf8"/>
  <circle cx="${1200 - outer - 14}" cy="40" r="2.5" fill="#c084fc"/>
</svg>
`;
}

write('head-stats.svg', heading('GITHUB SNAPSHOT'));
write('head-stack.svg', heading('TOOLBOX'));
write('head-languages.svg', heading('LANGUAGE DNA'));
write('head-projects.svg', heading('FEATURED PROJECTS'));
write('head-activity.svg', heading('CONTRIBUTION ACTIVITY'));
write('head-contact.svg', heading('FIND ME ONLINE'));

/** Project card: 1200x132, clickable wrapper handled by README <a>. */
interface CardSpec {
  index: string;
  chip: string;
  title: string;
  desc: string;
  tags: string[];
  accent: string;
  accentSoft: string;
  url: string;
}

const cards: CardSpec[] = [
  {
    index: '01',
    chip: 'FEATURED',
    title: 'TubeMemo',
    desc: 'YouTube transcript, timestamped notes & on-device translation — local-first.',
    tags: ['TypeScript', 'Chrome MV3', 'React'],
    accent: '#22d3ee',
    accentSoft: '#67e8f9',
    url: 'https://github.com/Mccarty666/tubememo',
  },
  {
    index: '02',
    chip: 'FULL-STACK',
    title: 'SmartLocker',
    desc: 'Campus locker management with IoT & face-recognition simulation.',
    tags: ['Laravel', 'PHP', 'MySQL'],
    accent: '#fb923c',
    accentSoft: '#fdba74',
    url: 'https://github.com/Mccarty666/smartlocker',
  },
  {
    index: '03',
    chip: 'NLP · AI',
    title: 'SpamBuster',
    desc: 'Indonesian SMS spam classification with a fine-tuned IndoBERT transformer.',
    tags: ['Python', 'IndoBERT'],
    accent: '#c084fc',
    accentSoft: '#d8b4fe',
    url: 'https://github.com/Mccarty666/spambuster-nlp',
  },
  {
    index: '04',
    chip: 'GAME',
    title: 'Royal 21',
    desc: 'Multiplayer blackjack for up to 7 players per room, no dealer, virtual points.',
    tags: ['JavaScript', 'Cloudflare'],
    accent: '#facc15',
    accentSoft: '#fde68a',
    url: 'https://github.com/Mccarty666/blackjack',
  },
  {
    index: '05',
    chip: 'VISION',
    title: 'People Counting',
    desc: 'Real-time people detection & tracking with YOLO11-Small + multi-object tracking.',
    tags: ['Python', 'YOLO11'],
    accent: '#4ade80',
    accentSoft: '#86efac',
    url: 'https://github.com/Mccarty666/people-counting-yolo11',
  },
  {
    index: '06',
    chip: 'HEALTH',
    title: 'TemuDokter',
    desc: 'Doctor appointment platform built on Laravel & Blade.',
    tags: ['Laravel', 'Blade'],
    accent: '#f472b6',
    accentSoft: '#f9a8d4',
    url: 'https://github.com/Mccarty666/temudokter',
  },
];

const tagWidth = (label: string): number => Math.round(label.length * 7.3 + 26);

function card(spec: CardSpec): string {
  const chipWidth = Math.round(spec.chip.length * 6.9 + 24);
  const pillWidths = spec.tags.map(tagWidth);
  const gap = 8;
  const totalTags = pillWidths.reduce((a, b) => a + b, 0) + gap * (pillWidths.length - 1);
  let cursor = 1104 - totalTags;
  const tagEls = spec.tags
    .map((tag, i) => {
      const w = pillWidths[i] ?? 80;
      const x = cursor;
      cursor += w + gap;
      const cx = x + w / 2;
      return `      <rect x="${x}" y="51" width="${w}" height="30" rx="15" fill="#94a3b8" fill-opacity=".08" stroke="#475569" stroke-opacity=".8"/>
      <text x="${cx}" y="70.5" text-anchor="middle" font-family="${MONO}" font-size="12" font-weight="700" fill="#cbd5e1">${tag}</text>`;
    })
    .join('\n');

  const dim = spec.desc.length > 66 ? 14.5 : 15;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="132" viewBox="0 0 1200 132" fill="none" role="img" aria-label="${spec.title}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="0" y2="132" gradientUnits="userSpaceOnUse">
      <stop stop-color="#0c1426"/><stop offset="1" stop-color="#080d1a"/>
    </linearGradient>
    <radialGradient id="glow" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(60 66) rotate(0) scale(420 190)">
      <stop stop-color="${spec.accent}" stop-opacity=".17"/><stop offset="1" stop-color="${spec.accent}" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="edge" x1="0" y1="0" x2="520" y2="0" gradientUnits="userSpaceOnUse">
      <stop stop-color="${spec.accent}" stop-opacity=".9"/><stop offset="1" stop-color="${spec.accent}" stop-opacity="0"/>
    </linearGradient>
    <clipPath id="frame"><rect x="1" y="1" width="1198" height="130" rx="20"/></clipPath>
  </defs>
  <g clip-path="url(#frame)">
    <rect x="1" y="1" width="1198" height="130" fill="url(#bg)"/>
    <rect x="1" y="1" width="1198" height="130" fill="url(#glow)"/>
    <rect x="1" y="1" width="1198" height="2.5" fill="url(#edge)"/>
    <rect x="28" y="22" width="${chipWidth}" height="24" rx="12" fill="${spec.accent}" fill-opacity=".13" stroke="${spec.accent}" stroke-opacity=".55"/>
    <text x="${28 + chipWidth / 2}" y="37.5" text-anchor="middle" font-family="${MONO}" font-size="11.5" font-weight="700" letter-spacing="1.2" fill="${spec.accentSoft}">${spec.chip}</text>
    <text x="1124" y="45" text-anchor="end" font-family="${MONO}" font-size="11.5" font-weight="700" letter-spacing="1.6" fill="#475569">${spec.index} / 06</text>
    <text x="28" y="84" font-family="${SANS}" font-size="27" font-weight="800" letter-spacing=".2" fill="#f8fafc">${spec.title}</text>
    <text x="28" y="110" font-family="${SANS}" font-size="${dim}" fill="#94a3b8">${spec.desc}</text>
${tagEls}
    <circle cx="1142" cy="66" r="20" fill="${spec.accent}" fill-opacity=".12" stroke="${spec.accent}" stroke-opacity=".6"/>
    <g>
      <animateTransform attributeName="transform" type="translate" values="0 0;4 0;0 0" dur="2.8s" repeatCount="indefinite"/>
      <path d="M1133 66h17m0 0-5.5-5.5m5.5 5.5-5.5 5.5" stroke="${spec.accentSoft}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
    </g>
  </g>
  <rect x="1" y="1" width="1198" height="130" rx="20" stroke="#1e293b"/>
</svg>
`;
}

cards.forEach((spec, i) => write(`card-${String(i + 1).padStart(2, '0')}.svg`, card(spec)));

/** Languages chart without internal header: 1200x240. */
const bars = [
  { label: 'BLADE', pct: '38.4%', fill: 'url(#t1)', x: 70, h: 112, color: '#fdba74' },
  { label: 'TYPESCRIPT', pct: '18.6%', fill: 'url(#t2)', x: 232, h: 54, color: '#93c5fd' },
  { label: 'PHP', pct: '17.7%', fill: 'url(#t3)', x: 394, h: 52, color: '#d8b4fe' },
  { label: 'JAVASCRIPT', pct: '17.1%', fill: 'url(#t4)', x: 556, h: 50, color: '#fef08a' },
  { label: 'PYTHON', pct: '5.8%', fill: 'url(#t5)', x: 718, h: 17, color: '#7dd3fc' },
  { label: 'CSS', pct: '1.6%', fill: 'url(#t6)', x: 880, h: 5, color: '#f9a8d4' },
  { label: 'HTML', pct: '0.9%', fill: 'url(#t7)', x: 1042, h: 3, color: '#cbd5e1' },
];
const BASE_Y = 202;
const barEls = bars
  .map((b, i) => {
    const y = BASE_Y - b.h;
    const cx = b.x + 55;
    return `      <rect x="${b.x}" y="${y}" width="110" height="${b.h}" rx="8" fill="${b.fill}" opacity=".92">
        <animate attributeName="opacity" values="0;.92" dur=".7s" begin="${(i * 0.08).toFixed(2)}s" fill="freeze"/>
      </rect>
      <text x="${cx}" y="${y - 10}" text-anchor="middle" font-family="${SANS}" font-size="16" font-weight="700" fill="${b.color}">${b.pct}</text>
      <text x="${cx}" y="226" text-anchor="middle" font-family="${MONO}" font-size="12" letter-spacing="1.2" fill="#94a3b8">${b.label}</text>`;
  })
  .join('\n');

write(
  'languages.svg',
  `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="240" viewBox="0 0 1200 240" fill="none" role="img" aria-label="Language distribution by bytes across public repositories">
  <defs>
    <linearGradient id="panel" x1="0" y1="0" x2="0" y2="240" gradientUnits="userSpaceOnUse">
      <stop stop-color="#0c1426"/><stop offset="1" stop-color="#080d1a"/>
    </linearGradient>
    <linearGradient id="t1" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fb923c"/><stop offset="1" stop-color="#c2410c"/></linearGradient>
    <linearGradient id="t2" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#60a5fa"/><stop offset="1" stop-color="#1d4ed8"/></linearGradient>
    <linearGradient id="t3" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#c084fc"/><stop offset="1" stop-color="#7e22ce"/></linearGradient>
    <linearGradient id="t4" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fde047"/><stop offset="1" stop-color="#a16207"/></linearGradient>
    <linearGradient id="t5" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#38bdf8"/><stop offset="1" stop-color="#0369a1"/></linearGradient>
    <linearGradient id="t6" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#f472b6"/><stop offset="1" stop-color="#9d174d"/></linearGradient>
    <linearGradient id="t7" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#94a3b8"/><stop offset="1" stop-color="#475569"/></linearGradient>
  </defs>
  <rect x="10" y="10" width="1180" height="220" rx="22" fill="url(#panel)" stroke="#1e293b"/>
  <line x1="42" y1="${BASE_Y}" x2="1158" y2="${BASE_Y}" stroke="#334155"/>
  <rect x="${bars[0]!.x}" y="${BASE_Y - 6}" width="1080" height="6" rx="3" fill="#0f1a30"/>
${barEls}
</svg>
`,
);

/** Contact buttons: 250x58 each. */
function button(kind: 'linkedin' | 'email' | 'github' | 'projects'): string {
  const styles = {
    linkedin: { fill: '#0a66c2', stroke: '#0a66c2', label: 'LinkedIn', color: '#e2e8f0', icon: '' },
    email: { fill: '#ea4335', stroke: '#ea4335', label: 'Email me', color: '#e2e8f0', icon: '' },
    github: { fill: '#94a3b8', stroke: '#94a3b8', label: 'GitHub', color: '#e2e8f0', icon: '' },
    projects: { fill: '#22d3ee', stroke: '#22d3ee', label: 'All projects', color: '#e2e8f0', icon: '' },
  }[kind];

  const icon: Record<typeof kind, string> = {
    linkedin: `<circle cx="42" cy="30" r="14" fill="#0a66c2"/>
      <text x="42" y="35.5" text-anchor="middle" font-family="${SANS}" font-size="14" font-weight="800" fill="#fff">in</text>`,
    email: `<g transform="translate(28 20)" fill="none" stroke="#ea4335" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
        <rect x="0" y="2" width="28" height="19" rx="4"/><path d="M1.5 5l12.5 9.5L26.5 5"/>
      </g>`,
    github: `<g transform="translate(29 18) scale(1.25)" fill="#e2e8f0">
        <path d="M11 0a11 11 0 0 0-3.5 21.4c.6.1.8-.2.8-.5v-2c-3 .7-3.7-1.3-3.7-1.3-.5-1.2-1.2-1.6-1.2-1.6-1-.7.1-.7.1-.7 1.1.1 1.7 1.1 1.7 1.1 1 1.7 2.6 1.2 3.2.9.1-.7.4-1.2.7-1.5-2.4-.3-5-1.2-5-5.4 0-1.2.4-2.2 1.1-3-.1-.3-.5-1.4.1-2.9 0 0 .9-.3 3 1.1a10.4 10.4 0 0 1 5.4 0c2.1-1.4 3-1.1 3-1.1.6 1.5.2 2.6.1 2.9.7.8 1.1 1.8 1.1 3 0 4.2-2.6 5.1-5 5.4.4.3.7 1 .7 2v3c0 .3.2.6.8.5A11 11 0 0 0 11 0Z"/>
      </g>`,
    projects: `<g transform="translate(28 19)" fill="none" stroke="#22d3ee" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M5 2h13l5 5v19H5z"/><path d="M18 2v5h5M10 14h8M10 19h8"/>
      </g>`,
  };

  return `<svg xmlns="http://www.w3.org/2000/svg" width="250" height="60" viewBox="0 0 250 60" fill="none" role="img" aria-label="${styles.label}">
  <defs>
    <linearGradient id="b" x1="0" y1="0" x2="0" y2="60" gradientUnits="userSpaceOnUse">
      <stop stop-color="#0c1426"/><stop offset="1" stop-color="#080d1a"/>
    </linearGradient>
  </defs>
  <rect x="1" y="1" width="248" height="58" rx="29" fill="url(#b)"/>
  <rect x="1" y="1" width="248" height="58" rx="29" fill="${styles.fill}" fill-opacity=".13"/>
  <rect x="1" y="1" width="248" height="58" rx="29" stroke="${styles.stroke}" stroke-opacity=".65"/>
  ${icon[kind]}
  <text x="72" y="36" font-family="${SANS}" font-size="16" font-weight="700" fill="${styles.color}">${STYLES_LABEL[kind]}</text>
</svg>
`;
}
const STYLES_LABEL = { linkedin: 'LinkedIn', email: 'Email me', github: 'GitHub', projects: 'All projects' } as const;

(['linkedin', 'email', 'github', 'projects'] as const).forEach((kind) => write(`btn-${kind}.svg`, button(kind)));
