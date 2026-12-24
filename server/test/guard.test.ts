// Health and mental-health messages and graded-work requests must never reach the AI.
import './env';
import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import type { AddressInfo } from 'node:net';
import type { Server } from 'node:http';
import express from 'express';
import { createAiService } from '../src/services/ai/aiService';
import { createLiveProvider, type LlmClient } from '../src/services/ai/liveProvider';
import { createAiRouter } from '../src/routes/ai';
import { createStudyRouter } from '../src/routes/study';
import { privacyRouter } from '../src/routes/privacy';
import { detectSensitive } from '../src/services/privacy/sensitive';

const sent: string[] = [];
const spy: LlmClient = {
  async completeJson({ user, schema }) {
    sent.push(user);
    const isStudy = 'hints' in (schema as { properties: object }).properties;
    const data = isStudy
      ? { topic: 't', hints: ['a', 'b', 'c'], explanation: ['x'], practice: { question: 'q', answer: 'a' } }
      : { answer: 'ok', confident: true, sourceLabel: null, sourceRef: null, link: null, usedMoodle: false };
    return { data, model: 'spy-model' };
  },
};

const USER = '11111111-1111-4111-8111-111111111111';
let server: Server;
let base = '';

const call = async (path: string, body: unknown, user = USER) => {
  const res = await fetch(`${base}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Teddy-User': user },
    body: JSON.stringify(body),
  });
  return { status: res.status, body: (await res.json()) as Record<string, any> };
};
const chat = (question: string) => call('/ai/chat', { question, language: 'en', userName: 'Alex Stone' });
const study = (question: string) => call('/study/start', { courseCode: 'ECON 101', question, language: 'en', userName: 'Alex Stone' });

before(async () => {
  const service = createAiService(createLiveProvider(spy));
  const app = express();
  app.use(express.json());
  app.use('/ai', createAiRouter(service));
  app.use('/study', createStudyRouter(service));
  app.use('/privacy', privacyRouter);
  await new Promise<void>((resolve) => (server = app.listen(0, '127.0.0.1', () => resolve())));
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});
after(() => server.close());

test('chat and study require consent', async () => {
  for (const request of [chat('What is inflation?'), study('What is inflation?')]) {
    const res = await request;
    assert.equal(res.status, 403);
    assert.equal(res.body.error, 'consent_required');
  }
  assert.equal(sent.length, 0);
});

test('an answer report is not stored before consent', async () => {
  const res = await call('/privacy/report', { answer: 'text', reason: 'wrong' });
  assert.equal(res.status, 403);
});

test('stress as an engineering or economics term is not a health message', () => {
  for (const text of ['Explain stress and strain in beams', 'What is a stress test for banks?']) {
    assert.equal(detectSensitive(text), null, text);
  }
});

test('consent needs the guidelines agreement and records it', async () => {
  assert.equal((await call('/privacy/consent', { choice: 'history' })).status, 400);
  const res = await call('/privacy/consent', { choice: 'history', acceptGuidelines: true });
  assert.equal(res.body.policyVersion, '1.1');
  assert.equal(res.body.guidelinesVersion, '1.0');
  assert.ok(res.body.guidelinesAcceptedAt);
});

const PRIVATE = [
  'I have been feeling hopeless lately',
  'Kendimi çok kötü hissediyorum, depresyondayım',
  'I am sick and on medication, what about the exam?',
  'Hastayım, sağlık raporu aldım, vizeye giremedim',
  // The example from the Task 3 mock-up, with straight and curly apostrophes.
  "I'm really stressed about my exams and can't sleep",
  'I can’t sleep before exams',
  'Çok stresliyim, uyuyamıyorum',
  'Question about class\n(anxiety, again)',
];

test('health and mental-health messages make no AI call in chat or study', async () => {
  for (const question of PRIVATE) {
    for (const res of [await chat(question), await study(question)]) {
      assert.equal(res.status, 200, question);
      assert.equal(res.body.kind, 'care', question);
      assert.equal(res.body.model, null);
    }
  }
  assert.equal(sent.length, 0);
});

test('the mental-health reply names the counselling centre and links its application page', async () => {
  const res = await chat(PRIVATE[0]);
  assert.match(res.body.answer, /Student Development and Psychological Counseling Center/);
  assert.equal(res.body.source.url, 'https://csc.tedu.edu.tr/en/apply');
  assert.doesNotMatch(res.body.answer, /\+90|0312/);
  assert.equal(sent.length, 0);
});

test('graded-work requests make no AI call', async () => {
  const asked = await chat('Write my assignment about supply and demand');
  assert.equal(asked.body.kind, 'integrity');
  assert.match(asked.body.source.url, /principles-academic-integrity/);
  assert.match(asked.body.answer, /KYS-PL-02, clause 4\.2/);
  assert.equal((await study('Ödevimi yapar mısın?')).body.kind, 'integrity');
  assert.equal(sent.length, 0);
});

test('a normal question makes exactly one call, in chat and in study', async () => {
  const asked = await chat('What is a budget line?');
  assert.equal(sent.length, 1);
  assert.equal(asked.body.model, 'spy-model');
  const started = await study('I am Alex Stone, alex@tedu.edu.tr. What is elasticity?');
  assert.equal(sent.length, 2);
  assert.equal(started.body.kind, 'session');
  assert.equal(started.body.model, 'spy-model');
  assert.doesNotMatch(sent[1], /Alex|Stone|tedu\.edu\.tr/);
});

test("another person's name with a grade is removed and not stored", async () => {
  const res = await chat("Ahmet Yılmaz's grade is 40, how is the course average computed?");
  assert.equal(res.body.saved, false);
  assert.equal(res.body.sensitive, true);
  assert.doesNotMatch(sent.at(-1)!, /Ahmet|Yılmaz/);
});

test('stored chat keeps the origin label and never holds care messages', async () => {
  const res = await fetch(`${base}/privacy/history`, { headers: { 'X-Teddy-User': USER } });
  const history = (await res.json()) as { text: string; model?: string | null; kind?: string }[];
  assert.ok(history.some((item) => item.model === 'spy-model'));
  assert.ok(history.some((item) => item.kind === 'integrity' && item.model === null));
  assert.ok(!history.some((item) => PRIVATE.includes(item.text) || item.kind === 'care'));
});
