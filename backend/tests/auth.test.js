const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
function setup() {
  const routes = {};
  const users = [];
  const secret = 'test-only-signing-secret-for-auth-regression-tests';
  const model = {
    exists: async ({ email }) => users.some((user) => user.email === email),
    findOne: async ({ email }) => users.find((user) => user.email === email),
    create: async (user) => { const saved = { ...user, _id: '507f1f77bcf86cd799439011' }; users.push(saved); return saved; },
  };
  const deps = { express: { Router: () => ({ post(path, handler) { routes[path] = handler; } }) }, '../models/User': model, bcryptjs: bcrypt, jsonwebtoken: jwt };
  vm.runInNewContext(fs.readFileSync(require.resolve('../routes/auth'), 'utf8'), {
    require: (name) => deps[name], module: { exports: {} }, process: { env: { JWT_SECRET: secret } }, Buffer, console,
  });
  return { users, secret, async call(path, body) {
    const res = { code: 200, status(code) { this.code = code; return this; }, json(data) { this.data = data; return this; } };
    await routes[path]({ body }, res); return res;
  } };
}
const valid = { name: 'App Test', email: 'test@example.invalid', password: 'Valid-Test-Password!' };
test('registration returns a usable token and stores a hashed password', async () => {
  const app = setup();
  const result = await app.call('/register', valid);
  assert.equal(result.code, 201);
  assert.equal(jwt.verify(result.data.token, app.secret).id, app.users[0]._id);
  assert.notEqual(app.users[0].password, valid.password);
  assert.equal(await bcrypt.compare(valid.password, app.users[0].password), true);
});
test('login validates credentials before issuing a token', async () => {
  const app = setup();
  await app.call('/register', valid);
  assert.equal((await app.call('/login', { ...valid, password: 'wrong' })).code, 401);
  const result = await app.call('/login', { ...valid, email: valid.email.toUpperCase() });
  assert.equal(result.code, 200);
  assert.equal(jwt.verify(result.data.token, app.secret).id, app.users[0]._id);
});
test('registration rejects duplicate emails and invalid input', async () => {
  const app = setup();
  assert.equal((await app.call('/register', { ...valid, password: 'short' })).code, 400);
  assert.equal((await app.call('/register', { ...valid, email: { unexpected: 'object' } })).code, 400);
  await app.call('/register', valid);
  assert.equal((await app.call('/register', valid)).code, 409);
  assert.equal(app.users.length, 1);
});
test('missing JSON body returns a validation error', async () => {
  const app = setup();
  assert.equal((await app.call('/login')).code, 400);
  assert.equal((await app.call('/register')).code, 400);
});
