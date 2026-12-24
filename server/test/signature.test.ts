import './env';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { mkdtempSync } from 'node:fs';
import { join } from 'node:path';
import { announcementForAi, stripSignature } from '../src/services/privacy/signature';

const BODY_EN = 'The midterm is on 5 January at 10:00 in room A-203.';
const BODY_TR = 'Vize 5 Ocak saat 10.00’da A-203 dersliğinde yapılacaktır.';

test('English signature blocks are removed', () => {
  for (const tail of [
    'Best regards,\nJane Doe\nAssistant Professor\nDepartment of Economics\njane.doe@example.edu',
    'Kind regards, Jane Doe',
    'Sincerely\nJane',
    '--\nJane Doe\nOffice: B-12',
    'Dr. Jane Doe\nPhone: +90 312 555 00 00',
  ]) {
    assert.equal(stripSignature(`${BODY_EN}\n${tail}`), BODY_EN, tail);
  }
});

test('Turkish signature blocks are removed', () => {
  for (const tail of [
    'Saygılarımla,\nAyşe Yılmaz',
    'İyi çalışmalar dilerim.\nDoç. Dr. Ayşe Yılmaz\nİktisat Bölümü',
    'Sevgiler\nAyşe',
    'Prof. Dr. Ayşe Yılmaz',
    'Arş. Gör. Mehmet Demir\nOfis: A-101',
  ]) {
    assert.equal(stripSignature(`${BODY_TR}\n${tail}`), BODY_TR, tail);
  }
});

test('body text after a closing-like word is kept', () => {
  for (const text of [
    `İyi çalışmalar\n${BODY_TR}`,
    `Thank you\n${BODY_EN}`,
    `Best regards\n${BODY_EN}\nBring your student card.`,
    'Dr. Smith will give the guest lecture.',
    'Sevgiler Günü etkinliği iptal edildi.',
    `${BODY_EN}\nThanks\nNew date: 7 January`,
  ]) {
    assert.equal(stripSignature(text), text);
  }
});

test('text without a signature is unchanged', () => {
  assert.equal(stripSignature(BODY_EN), BODY_EN);
  assert.equal(stripSignature(''), '');
});

test('e-mail and phone inside the body are removed for the AI', () => {
  const text = announcementForAi('Write to jane@example.edu or call 0312 555 00 00.');
  assert.equal(text, 'Write to [email] or call [phone].');
});

const SIGNED = `${BODY_EN}\nBest regards,\nJane Doe\njane.doe@example.edu`;

test('the importance classifier never receives the signature', async () => {
  const { createClassifier } = await import('../src/services/importance/classifier');
  const sent: string[] = [];
  const classifier = createClassifier({
    llm: {
      async completeJson({ user }) {
        sent.push(user);
        return { data: { level: 'info', reason_tr: 'a', reason_en: 'b' }, model: 'spy' };
      },
    },
    cachePath: join(mkdtempSync(join(process.env.TEDDY_DATA_DIR!, 'c-')), 'importance.json'),
  });
  const item = { id: '1', courseCode: 'ECON 101', title: 'Hello', message: SIGNED, postedAt: new Date().toISOString().slice(0, 10) };
  // Exam words would be decided by the rules without the AI, so they are replaced.
  await classifier.schedule([{ ...item, message: SIGNED.replace(BODY_EN, 'Slides are online.') }]);
  assert.equal(sent.length, 1);
  assert.match(sent[0], /Slides are online/);
  assert.doesNotMatch(sent[0], /Jane|example\.edu/);
});
