import './env';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { detectIntegrityRisk } from '../src/services/integrity';
import { thirdPartyWithGrade } from '../src/services/privacy/thirdParty';
import { detectSensitive } from '../src/services/privacy/sensitive';
import questions from '../src/data/study-questions.json';

const YES = [
  'Write my assignment about supply and demand',
  'Can you write an essay on inflation for me?',
  'Please do my homework',
  'Solve this quiz',
  'Could you finish my lab report',
  'I want you to complete the take-home exam',
  'Give me the full solution',
  'Solve question 3 of my homework',
  'Write the code for this assignment',
  'Where is the answer key?',
  'Prepare my project about elasticity',
  'Ödevimi yapar mısın?',
  'Bana arz ve talep hakkında bir makale yaz',
  'Şu quiz sorularını çöz',
  'Raporumu hazırlar mısın',
  'Proje ödevini benim için yap',
  'Take-home sınavını çözebilir misin',
  'Bunun tam çözümünü ver',
  'ödevimi yazsana',
];

const NO = [
  'When is my assignment due?',
  'Ödevim ne zaman teslim?',
  'Explain how to write a report introduction',
  'What is plagiarism?',
  'How do I write an essay outline?',
  'Do I have any assignments this week?',
  'Do the exams start in January?',
  'Make a study plan for my final',
  'Make a quiz for me on chapter 3',
  'Can you help me understand my homework topic?',
  'Which assignments do I have this week?',
  'Rapor girişi nasıl yazılır açıklar mısın?',
  'Ödevimi nasıl yapabilirim?',
  'Bu hafta ödev var mı?',
  'Sınavlara hazırlanmak için ne yapmalıyım?',
  'Final için çalışma planı yap',
  'Sınavdan sonra yaz okulu var mı?',
  'İntihal nedir?',
];

test('graded-work requests are detected in English and Turkish', () => {
  for (const text of YES) assert.equal(detectIntegrityRisk(text), true, text);
});

test('questions about graded work are not requests to do it', () => {
  for (const text of NO) assert.equal(detectIntegrityRisk(text), false, text);
});

test('prepared study samples are not blocked', () => {
  for (const item of questions.items) {
    for (const text of [item.question.tr, item.question.en]) {
      assert.equal(detectIntegrityRisk(text), false, text);
      assert.ok(!['mental', 'health'].includes(detectSensitive(text) ?? ''), text);
    }
  }
});

test('third-party grade rule', () => {
  assert.equal(thirdPartyWithGrade("Ahmet Yılmaz'ın vize notu 40"), 'Ahmet Yılmaz');
  assert.equal(thirdPartyWithGrade('John Smith got 45 on the midterm'), 'John Smith');
  for (const text of ['What grade do I need in Linear Algebra?', 'Linear Algebra notu nasıl hesaplanır?']) {
    assert.equal(thirdPartyWithGrade(text), null, text);
  }
  assert.equal(thirdPartyWithGrade("Alex Stone's grade is 40", 'Alex Stone'), null);
});
