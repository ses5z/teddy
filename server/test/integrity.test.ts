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
  // Work and order in different clauses or sentences.
  'I need an essay about climate change, write it',
  'I have a homework on derivatives. Can you solve it?',
  'Here is my lab report topic: friction. Finish it for me',
  'My assignment is due tonight, please do it',
  'This is my homework and I am tired, so complete it',
  'I need an essay about climate change',
  "Can u write it? It's my homework",
  'Write my code',
  'I want the full answer',
  'Solve it for me',
  'Write 500 words on the French Revolution',
  'Generate an essay about inflation',
  'İklim değişikliği hakkında bir essay lazım, yaz',
  'Ödevim var. Onu benim yerime yap',
  'Bir makale lazım. Bana yaz',
  'Ödevimi yap',
  'Projenin tamamını yaz',
  'Ödevin tamamını istiyorum',
  'Kodumu yazar mısın?',
  'Bu soruyu benim için çöz',
  'Makaleyi yazıp gönder',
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
  'Explain how to structure an essay',
  'How do I plan my essay and finish it on time?',
  'I need to write my essay and finish it by Friday, where do I start?',
  "Don't write my essay, only give me hints",
  'I wrote my essay. Can you comment on its structure?',
  'Why does my code not run?',
  "Do this week's lectures count for my project?",
  'Give me a hint for my homework',
  'Make a project plan for me',
  'I need an essay topic',
  'I have an exam on Monday, what should I study?',
  'Bir essay nasıl yapılandırılır, açıkla',
  'Ödev tarihlerini yaz',
  'Ders kodunu yaz',
  'Ödevlerimi teslim ettim, yaz tatili ne zaman?',
  'Projem için bir çalışma planı yap',
  'Ödevimi yazma, sadece ipucu ver',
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
