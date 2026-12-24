// Builds the D2 flowcharts (ISO 5807) and wireframes as SVG and PNG: node docs/task4/D2/src/make.mjs
import { writeFileSync } from 'node:fs';
import { chromium } from 'playwright';

const OUT = new URL('../', import.meta.url);
const NAVY = '#1c3a6c';
const GOLD = '#f2b705';
const esc = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;');

function label(x, y, lines, { size = 14, anchor = 'middle', fill = '#111', weight = 400 } = {}) {
  const list = [lines].flat();
  const first = y - ((list.length - 1) * size * 1.3) / 2 + size * 0.35;
  return list
    .map((line, i) => `<text x="${x}" y="${first + i * size * 1.3}" font-size="${size}" font-weight="${weight}" text-anchor="${anchor}" fill="${fill}">${esc(line)}</text>`)
    .join('');
}

const svg = (w, h, title, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" font-family="Helvetica, Arial, sans-serif">
<title>${esc(title)}</title>
<defs><marker id="a" viewBox="0 0 10 10" refX="10" refY="5" markerWidth="9" markerHeight="9" orient="auto"><path d="M0 0L10 5L0 10z" fill="#222"/></marker></defs>
<rect width="${w}" height="${h}" fill="#fff"/>
${label(w / 2, 26, title, { size: 17, weight: 700, fill: NAVY })}
${body}
</svg>\n`;

// Flowchart symbols, centred on (x, y).
const STYLE = `fill="#fff" stroke="${NAVY}" stroke-width="1.8"`;
const term = (x, y, text) => `<rect x="${x - 70}" y="${y - 22}" width="140" height="44" rx="22" ${STYLE}/>${label(x, y, text)}`;
const proc = (x, y, text, w = 240, h = 62) => `<rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" ${STYLE}/>${label(x, y, text)}`;
const sub = (x, y, text, w = 250, h = 62) =>
  `${proc(x, y, text, w, h)}<path d="M${x - w / 2 + 10} ${y - h / 2}v${h}M${x + w / 2 - 10} ${y - h / 2}v${h}" ${STYLE}/>`;
const io = (x, y, text, w = 250, h = 62) =>
  `<path d="M${x - w / 2 + 16} ${y - h / 2}h${w}l-32 ${h}h${-w}z" ${STYLE}/>${label(x, y, text)}`;
const dec = (x, y, text, w = 230, h = 100) =>
  `<path d="M${x} ${y - h / 2}L${x + w / 2} ${y}L${x} ${y + h / 2}L${x - w / 2} ${y}z" ${STYLE}/>${label(x, y, text, { size: 13 })}`;
// Orthogonal connector through the given points; arrow at the end.
const line = (...points) => `<polyline points="${points.map((p) => p.join(',')).join(' ')}" fill="none" stroke="#222" stroke-width="1.5" marker-end="url(#a)"/>`;
const yes = (x, y) => label(x, y, 'Yes', { size: 13, weight: 700 });
const no = (x, y) => label(x, y, 'No', { size: 13, weight: 700 });

const integrity = svg(1000, 870, 'Academic-integrity check (chat and Study Mode)', [
  term(280, 75, 'Start'),
  line([280, 97], [280, 129]),
  io(280, 160, ['Question (consent given,', 'no health or mental-health words)']),
  line([280, 191], [280, 225]),
  proc(280, 256, ['Remove name, e-mail,', 'phone and ID numbers']),
  line([280, 287], [280, 320]),
  dec(280, 370, ['Graded-work', 'request?']),
  line([395, 370], [505, 370]), yes(440, 360),
  dec(620, 370, ['Asked in', 'Study Mode?']),
  line([620, 420], [620, 484]), yes(642, 444),
  io(620, 530, ['Show integrity reminder;', 'ask for the concept or', 'problem (no hints yet)'], 220, 92),
  line([735, 370], [860, 370], [860, 484]), no(775, 360),
  io(860, 530, ['Show refusal, rule link', 'and Study Mode button', '(no AI call)'], 200, 92),
  line([280, 420], [280, 484]), no(300, 444),
  proc(280, 530, ['Get the answer from the', 'AI model (prepared answer', 'in demo mode or on outage)'], 250, 92),
  line([280, 576], [280, 649]),
  io(280, 680, ['Show answer or hints', 'with origin label']),
  line([280, 711], [280, 788]),
  term(280, 810, 'End'),
  line([620, 576], [620, 810], [350, 810]),
  line([860, 576], [860, 810], [350, 810]),
  label(500, 848, 'Storage of chat messages: see the consent flowchart. Study Mode questions are not stored.', { size: 12, fill: '#444' }),
].join('\n'));

const health = svg(1100, 930, 'Health and mental-health check (chat and Study Mode)', [
  term(350, 75, 'Start'),
  line([350, 97], [350, 129]),
  io(350, 160, ['Question from chat', 'or Study Mode']),
  line([350, 191], [350, 230]),
  dec(350, 285, ['Consent for', 'policy 1.1?'], 230, 110),
  line([235, 285], [130, 285], [130, 374]), no(185, 275),
  io(130, 420, ['Show consent step;', 'question is not', 'processed'], 200, 92),
  line([130, 466], [130, 860], [280, 860]),
  line([350, 340], [350, 425]), yes(372, 372),
  dec(350, 480, ['Health or', 'mental-health', 'words?'], 240, 110),
  line([470, 480], [595, 480]), yes(525, 470),
  dec(710, 480, ['Mental-health', 'words?'], 230, 110),
  line([710, 535], [710, 594]), yes(732, 560),
  io(710, 640, ['Show support reply:', 'counselling centre,', 'emergency number 112'], 220, 92),
  line([825, 480], [950, 480], [950, 594]), no(865, 470),
  io(950, 640, ['Show health reply:', 'Health Unit, Student', 'Affairs, 112'], 210, 92),
  line([710, 686], [710, 729]),
  line([950, 686], [950, 760], [830, 760]),
  proc(710, 760, ['No AI call; message text', 'is not stored']),
  line([710, 791], [710, 860], [420, 860]),
  line([350, 535], [350, 634]), no(370, 570),
  sub(350, 665, ['Academic-integrity check', 'and answer']),
  line([350, 696], [350, 838]),
  term(350, 860, 'End'),
  label(550, 908, 'The check is keyword based. It runs on the server before any AI provider is called.', { size: 12, fill: '#444' }),
].join('\n'));

const consent = svg(1100, 1780, 'First launch, consent and storage (updated from Task 3)', [
  term(420, 75, 'Start'),
  line([420, 97], [420, 130]),
  dec(420, 185, ['Consent for', 'policy 1.1?'], 230, 110),
  line([535, 185], [800, 185], [800, 219]), no(590, 175),
  io(800, 255, ['Show data points and', 'usage guidelines'], 250, 72),
  line([800, 291], [800, 339]),
  io(800, 375, ['Choice: "Agree and continue"', 'or "Use without history"'], 270, 72),
  line([800, 411], [800, 459]),
  proc(800, 505, ['Save consent record: choice,', 'policy and guidelines version,', 'time. History on only if agreed'], 280, 92),
  line([800, 551], [800, 590], [420, 590]),
  line([420, 240], [420, 624]), yes(442, 272),
  io(420, 655, ['Student asks', 'a question']),
  line([420, 686], [420, 720]),
  dec(420, 775, ['Health or', 'mental-health', 'words?'], 240, 110),
  line([300, 775], [130, 775], [130, 839]), yes(245, 765),
  io(130, 875, ['Show fixed', 'care reply'], 170, 72),
  line([130, 911], [130, 1700], [350, 1700]),
  line([420, 830], [420, 869]), no(440, 848),
  proc(420, 900, ['Remove personal details']),
  line([420, 931], [420, 960]),
  dec(420, 1010, ['Graded-work', 'request?'], 230, 100),
  line([535, 1010], [800, 1010], [800, 1099]), yes(590, 1000),
  proc(800, 1130, ['Prepare refusal (chat)', 'or reminder (Study Mode)']),
  line([800, 1161], [800, 1245], [544, 1245]),
  line([420, 1060], [420, 1099]), no(440, 1078),
  proc(420, 1130, ['Get AI or prepared answer']),
  line([420, 1161], [420, 1214]),
  io(420, 1245, ['Show answer with', 'origin label']),
  line([420, 1276], [420, 1315]),
  dec(420, 1365, ["Family, money or", "other person's", 'grade?'], 260, 100),
  line([550, 1365], [720, 1365], [720, 1700], [490, 1700]), yes(605, 1355),
  line([420, 1415], [420, 1460]), no(442, 1437),
  dec(420, 1505, ['Chat with', 'history on?'], 220, 90),
  line([310, 1505], [230, 1505], [230, 1700], [350, 1700]), no(280, 1495),
  line([420, 1550], [420, 1589]), yes(442, 1570),
  proc(420, 1620, ['Store de-identified chat', 'for 30 days']),
  line([420, 1651], [420, 1678]),
  term(420, 1700, 'End'),
  label(550, 1755, 'A health or mental-health message never reaches the history decision. Both first-launch choices are recorded.', { size: 12, fill: '#444' }),
].join('\n'));

// Wireframes: a phone with blocks, numbered callouts and a legend.
function wireframe(title, header, blocks, notes) {
  let y = 130;
  const parts = [
    `<rect x="40" y="50" width="360" height="780" rx="34" fill="#f4f6fa" stroke="#14213d" stroke-width="8"/>`,
    `<path d="M44 82a30 30 0 0 1 30-28h292a30 30 0 0 1 30 28v32H44z" fill="${NAVY}"/>`,
    `<circle cx="74" cy="90" r="12" fill="${GOLD}"/>`,
    label(74, 90, 'T', { size: 13, weight: 700, fill: NAVY }),
    label(96, 90, header, { size: 14, weight: 700, anchor: 'start', fill: '#fff' }),
  ];
  blocks.forEach(([lines, height, kind, number]) => {
    const fill = kind === 'primary' ? NAVY : kind === 'tint' ? '#e8eff6' : '#fff';
    const color = kind === 'primary' ? '#fff' : kind === 'link' ? NAVY : '#1a2330';
    parts.push(`<rect x="60" y="${y}" width="320" height="${height}" rx="8" fill="${fill}" stroke="${kind === 'link' ? '#f4f6fa' : '#c5ccd6'}"/>`);
    if (kind === 'tint') parts.push(`<rect x="60" y="${y}" width="5" height="${height}" fill="${GOLD}"/>`);
    parts.push(label(220, y + height / 2, lines, { size: 12.5, fill: color, weight: kind === 'primary' ? 700 : 400 }));
    if (number) parts.push(`<circle cx="392" cy="${y + height / 2}" r="12" fill="${GOLD}" stroke="${NAVY}"/>${label(392, y + height / 2, String(number), { size: 13, weight: 700 })}`);
    y += height + 8;
  });
  notes.forEach((note, i) => {
    const top = 150 + i * 92;
    parts.push(`<circle cx="450" cy="${top}" r="13" fill="${GOLD}" stroke="${NAVY}"/>${label(450, top, String(i + 1), { size: 13, weight: 700 })}`);
    parts.push(label(478, top + ((note.length - 1) * 17.5) / 2, note, { size: 13.5, anchor: 'start' }));
  });
  return svg(860, 860, title, parts.join('\n'));
}

const banner = wireframe('Wireframe: first-launch consent and usage guidelines', 'TEDDY', [
  [['Türkçe  |  English'], 34, 'box', 1],
  [['Before we start'], 34, 'link'],
  [['AI assistant, student project,', 'not an official TEDU service, can be wrong'], 46, 'box', 2],
  [['30-day history, can be turned off', 'Personal details filtered before the AI', 'Instructors never see questions', 'Health messages never reach the AI'], 90, 'box', 3],
  [['Usage guidelines: Do', 'Learn with hints, check facts, follow course rules'], 50, 'box', 4],
  [["Usage guidelines: Don't", 'No graded work, others’ data, medical or legal advice'], 50, 'box'],
  [['Either button means you agree'], 38, 'tint', 5],
  [['Agree and continue'], 44, 'primary', 6],
  [['Use without history'], 44, 'box'],
  [['Privacy policy   ·   About TEDDY'], 34, 'link', 7],
], [
  ['Language can be changed before reading.'],
  ['Says it is an AI and can be wrong', '(KYS-PL-02 1.2).'],
  ['The same data points as the privacy policy', '(KVKK and GDPR).'],
  ['Short do and don’t rules, shown at first', 'launch (KYS-PL-02 4.2).'],
  ['One combined step: nothing is stored on the', 'server before a button is pressed.'],
  ['Both choices record the guidelines version', 'and the time with the consent record.'],
  ['Both pages can be read before agreeing.'],
]);

const about = wireframe('Wireframe: About TEDDY (/about)', 'TEDDY', [
  [['About TEDDY', 'What it does'], 50, 'box'],
  [['An AI, not a human; can be wrong.', 'Course project, not an official TEDU service.'], 54, 'tint', 1],
  [['Active model and mode', '(read from the server health check)'], 50, 'box', 2],
  [['Data sources', 'Moodle · academic calendar · sample data'], 50, 'box', 3],
  [['Limits', 'No graded work, diagnosis or legal advice'], 50, 'box', 4],
  [['How to report · Who to contact'], 44, 'box', 5],
  [['Governance: TEDU AI Committee', 'No approval is claimed'], 50, 'box', 6],
  [['Rules TEDDY is designed around'], 44, 'box', 7],
  [['Privacy policy'], 34, 'link'],
], [
  ['Honest identity statement, first on the page.'],
  ['Demo mode, or live mode with the configured', 'model name.'],
  ['Says where information comes from and', 'what is sample data.'],
  ['States what TEDDY will not do.'],
  ['“Report this answer” and the course team.'],
  ['A pilot would be submitted to the Committee', '(KYS-PL-02 2.1-2.2, 7; KYS-YN-48 6(1)(a), (d)).'],
  ['Policy references without claims of approval.'],
]);

const files = {
  'flowchart-integrity': integrity,
  'flowchart-health': health,
  'flowchart-consent-updated': consent,
  'wireframe-banner': banner,
  'wireframe-about': about,
};

const browser = await chromium.launch();
const page = await browser.newPage({ deviceScaleFactor: 2 });
for (const [name, source] of Object.entries(files)) {
  writeFileSync(new URL(`${name}.svg`, OUT), source);
  const [, width, height] = source.match(/width="(\d+)" height="(\d+)"/);
  await page.setViewportSize({ width: Number(width), height: Number(height) });
  await page.setContent(`<style>body{margin:0}</style>${source}`);
  await page.screenshot({ path: new URL(`${name}.png`, OUT).pathname });
  console.log(name);
}
await browser.close();
