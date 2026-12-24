// The chat context path: Moodle is replaced by a local fake answering the functions TEDDY reads.
import './env';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { after, test } from 'node:test';
import type { AddressInfo } from 'node:net';

const MESSAGE = '<p>Slides are online.</p><p>Best regards,</p><p>Jane Doe</p><p>jane.doe@example.edu</p>';
const REPLIES: Record<string, unknown> = {
  core_webservice_get_site_info: { userid: 1, fullname: 'Test Student', functions: [] },
  core_enrol_get_users_courses: [{ id: 5, shortname: 'ECON101', fullname: 'Economics' }],
  core_course_get_contents: [],
  mod_forum_get_forums_by_courses: [{ id: 9, course: 5, type: 'news' }],
  mod_forum_get_forum_discussions: {
    discussions: [{ discussion: 1, subject: 'Slides', message: MESSAGE, created: Math.floor(Date.now() / 1000) }],
  },
};

const moodle = createServer((req, res) => {
  let body = '';
  req.on('data', (chunk) => (body += chunk));
  req.on('end', () => {
    const name = new URLSearchParams(body || req.url!.split('?')[1]).get('wsfunction') ?? '';
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify(REPLIES[name] ?? {}));
  });
});
after(() => moodle.close());

test('announcement text in the chat context has no signature; the shown text keeps it', async () => {
  await new Promise<void>((resolve) => moodle.listen(0, '127.0.0.1', () => resolve()));
  process.env.MOODLE_URL = `http://127.0.0.1:${(moodle.address() as AddressInfo).port}`;
  process.env.MOODLE_TOKEN = 'test-token';
  const { buildMoodleContext } = await import('../src/services/ai/courseContext');
  const { getCoursePackages } = await import('../src/services/coursePackages');
  const context = await buildMoodleContext('ECON 101 announcements', 'en');
  const sent = JSON.stringify(context?.data);
  assert.match(sent, /Slides are online/);
  assert.doesNotMatch(sent, /Jane|example\.edu/);
  const packages = await getCoursePackages();
  assert.match(packages![0].announcements[0].text, /Jane Doe/);
});
