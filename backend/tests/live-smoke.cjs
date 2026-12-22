const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { randomUUID, randomBytes } = require('node:crypto');
const base = process.env.TEST_API_URL || 'http://localhost:5000/api';
const sessionPath = path.join(__dirname, '..', '.smoke-session.local');
const checks = [];
const session = fs.existsSync(sessionPath) ? JSON.parse(fs.readFileSync(sessionPath, 'utf8')) : {
  name: 'NyaySetu Test', email: `nyaysetu-test-${Date.now()}@example.invalid`, password: randomBytes(18).toString('hex'),
};
async function request(method, url, body, token, expected = 200) {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body && !(body instanceof FormData)) headers['Content-Type'] = 'application/json';
  const response = await fetch(base + url, { method, headers, body: body instanceof FormData ? body : body ? JSON.stringify(body) : undefined, signal: AbortSignal.timeout(90000) });
  const data = await response.json();
  assert.equal(response.status, expected, `${method} ${url}: ${response.status} ${data.message || ''}`);
  checks.push(`${method} ${url} → ${response.status}`);
  console.log('PASS', checks[checks.length - 1]);
  return data;
}
(async () => {
  await request('GET', '/health');
  await request('GET', '/chat/threads', null, null, 401);
  await request('POST', '/auth/register', { name: '', email: 'invalid', password: 'short' }, null, 400);
  if (!fs.existsSync(sessionPath)) {
    const registration = await request('POST', '/auth/register', session, null, 201);
    assert.ok(registration.token);
    fs.writeFileSync(sessionPath, JSON.stringify(session));
  }
  await request('POST', '/auth/register', session, null, 409);
  await request('POST', '/auth/login', { email: session.email, password: 'incorrect-password' }, null, 401);
  const login = await request('POST', '/auth/login', session);
  const token = login.token;
  assert.ok(token);
  await request('GET', '/chat/threads', null, token);
  const first = await request('POST', '/chat', { message: 'This is an app test. Remember the test label Cedar. Reply in one short sentence.', threadId: randomUUID() }, token);
  assert.equal(first.thread.messages.length, 2);
  const followup = await request('POST', '/chat', { message: 'What test label did I give you? Answer with the label only.', threadId: first.threadId }, token);
  assert.equal(followup.thread.messages.length, 4);
  assert.match(followup.reply, /cedar/i);
  const reopened = await request('GET', `/chat/threads/${first.threadId}`, null, token);
  assert.equal(reopened.thread.messages.length, 4);
  const second = await request('POST', '/chat', { message: 'Second test conversation. Reply with a short greeting.' }, token);
  let list = await request('GET', '/chat/threads', null, token);
  assert.equal(list.threads[0].threadId, second.threadId);
  await request('POST', '/chat', { message: 'Reply with OK.', threadId: first.threadId }, token);
  list = await request('GET', '/chat/threads', null, token);
  assert.equal(list.threads[0].threadId, first.threadId);
  await request('POST', '/chat', { message: ' ', threadId: first.threadId }, token, 400);
  await request('GET', `/chat/threads/${randomUUID()}`, null, token, 404);
  await request('GET', '/cases', null, token);
  const caseRecord = await request('POST', '/cases', { title: 'App verification case', description: 'Fictional test notes. No real legal matter.' }, token, 201);
  assert.ok(caseRecord._id);
  const savedCases = await request('GET', '/cases', null, token);
  assert.ok(savedCases.some((item) => item._id === caseRecord._id));
  await request('POST', '/cases', { title: '', description: '' }, token, 400);
  const dictionary = await request('GET', '/legal/dictionary');
  assert.ok(dictionary.terms.length);
  const search = await request('GET', '/legal/search?q=Bail');
  assert.ok(search.terms.length);
  const cases = await request('GET', '/kanoon/search?q=property');
  assert.ok(cases.terms.length);
  const rights = await request('GET', '/legal/constitution');
  assert.ok(rights.length);
  const lawyers = await request('GET', '/lawyers');
  assert.ok(lawyers.length);
  const places = await request('GET', '/lawyers/near-me?city=Mumbai');
  assert.ok(Array.isArray(places.lawyers));
  assert.ok(places.lawyers.length);
  const form = new FormData();
  form.append('document', new Blob(['test'], { type: 'text/plain' }), 'test.txt');
  await request('POST', '/upload/document', form, token, 400);
  await request('POST', '/upload/document', new FormData(), token, 400);
  console.log(`LIVE CHECKS PASSED: ${checks.length}`);
})().catch((err) => { console.error('LIVE CHECK FAILED:', err.message); process.exitCode = 1; });
