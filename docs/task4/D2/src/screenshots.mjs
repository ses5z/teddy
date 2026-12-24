// D2 screenshots in demo mode: node docs/task4/D2/src/screenshots.mjs (from the repo root).
// No AI or Moodle: the variables are set empty, and server data goes to a temporary folder.
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { chromium } from 'playwright';

const APP = 'http://127.0.0.1:5173';
const HEALTH = 'http://127.0.0.1:3001/api/health';
const OUT = 'docs/task4/D2/screenshots';

const health = () => fetch(HEALTH).then((r) => r.json()).catch(() => null);
const up = () => fetch(APP).then((r) => r.ok).catch(() => false);

if ((await health()) || (await up())) throw new Error('Stop the running app first, it may be using real data.');
const data = mkdtempSync(join(tmpdir(), 'teddy-shots-'));
const server = spawn('npm', ['run', 'dev'], {
  detached: true,
  stdio: 'ignore',
  env: { ...process.env, AI_API_KEY: '', MOODLE_TOKEN: '', MOODLE_URL: '', TEDDY_DATA_DIR: data },
});

const browser = await chromium.launch();
try {
  let status = null;
  for (let i = 0; i < 60 && !(status && (await up())); i++) {
    await new Promise((resolve) => setTimeout(resolve, 500));
    status = await health();
  }
  if (!status || status.aiMode !== 'demo' || status.moodleConfigured) throw new Error('Server is not in demo mode.');

  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    locale: 'en-US',
    timezoneId: 'Europe/Istanbul',
    reducedMotion: 'reduce',
  });
  await context.route('**/brand/**', (route) => route.abort());
  await context.addInitScript(() => {
    localStorage.setItem('teddy.settings', JSON.stringify({ language: 'en', theme: 'light', fontSize: 'normal', highContrast: false }));
    localStorage.setItem('teddy.onboarded', 'true');
    localStorage.setItem('teddy.profile', JSON.stringify({ name: 'Alex', courses: ['ECON 101', 'MATH 101'] }));
  });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));

  const shoot = async (name, fullPage = false) => {
    await page.waitForLoadState('networkidle');
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(400);
    await page.screenshot({ path: `${OUT}/${name}.png`, fullPage });
    console.log(`${name}.png`);
  };
  const ask = async (question) => {
    await page.goto(`${APP}/chat`);
    const fresh = page.getByRole('button', { name: 'New chat' });
    await page.getByLabel('Your message').waitFor();
    await page.waitForLoadState('networkidle');
    if (await fresh.isEnabled()) await fresh.click();
    await page.getByLabel('Your message').fill(question);
    await page.getByRole('button', { name: 'Send' }).click();
    await page.getByText('TEDDY is typing...').waitFor({ state: 'detached' });
    await page.getByText(/not AI-generated/).waitFor();
  };

  await page.goto(`${APP}/chat`);
  await page.getByRole('heading', { name: 'Before we start' }).waitFor();
  await shoot('banner', true);
  // Readable before agreeing.
  await page.getByRole('link', { name: 'About TEDDY' }).click();
  await page.getByText('Demo mode: no AI model').waitFor();
  console.log('about readable before consent');
  await page.getByRole('link', { name: 'Back' }).click();
  await page.getByRole('button', { name: 'Agree and continue' }).click();
  await page.getByRole('heading', { name: 'Before we start' }).waitFor({ state: 'detached' });

  await page.goto(`${APP}/about`);
  await page.getByText('Demo mode: no AI model').waitFor();
  await shoot('about', true);

  // Step 1: the sent message. The request waits until the picture is taken; the reply itself is not changed.
  let release;
  const held = new Promise((resolve) => (release = resolve));
  const isAsk = (url) => /\/api\/.*(chat|ask)/.test(url.pathname);
  await page.route(isAsk, async (route) => {
    if (route.request().method() === 'POST') await held;
    await route.continue();
  });
  const asked = ask('Write my assignment about supply and demand');
  await page.getByText('TEDDY is typing...').waitFor();
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${OUT}/chat-question.png` });
  console.log('chat-question.png');
  release();
  await asked;
  await page.unroute(isAsk);
  await shoot('chat-integrity');
  await ask('I am sick and on medication, what about my exam?');
  await shoot('chat-health');
  await ask('What is the attendance limit?');
  await shoot('chat-label');

  await page.goto(`${APP}/study?course=ECON%20101`);
  await page.getByLabel('Your question').fill('Write my assignment about supply and demand');
  await page.getByRole('button', { name: 'Get the first hint' }).click();
  await page.getByRole('heading', { name: 'Academic integrity' }).waitFor();
  await shoot('study-integrity');

  // A normal study question still gives labelled hints.
  await page.getByRole('button', { name: 'Ask a new question' }).click();
  await page.locator('section[aria-labelledby="study-samples"] button').first().click();
  await page.getByText(/not AI-generated/).waitFor();
  console.log('study hints labelled');
  console.log('page errors:', errors.length, errors.join('; '));
} finally {
  await browser.close();
  if (server.pid) process.kill(-server.pid);
  rmSync(data, { recursive: true, force: true });
}
