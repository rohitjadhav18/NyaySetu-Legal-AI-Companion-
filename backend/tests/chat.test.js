const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const { randomUUID } = require('node:crypto');

function setup(failAI = false) {
    const records = [];
    const routes = {};
    let contents;
    const router = {
        use(fn) { routes.auth = fn; },
        get(path, fn) { routes[`GET ${path}`] = fn; },
        post(path, fn) { routes[`POST ${path}`] = fn; },
    };
    const matches = (record, filter) => Object.entries(filter).every(([key, value]) => record[key] === value);
    const model = {
        async findOne(filter) { return records.find((record) => matches(record, filter)) || null; },
        async exists(filter) { return records.some((record) => matches(record, filter)); },
        async create(data) { const record = { ...data, messages: [] }; records.push(record); return record; },
        async findOneAndUpdate(filter, update) {
            const record = records.find((item) => matches(item, filter));
            record.messages.push(update.$push.messages);
            record.updatedAt = new Date();
            return record;
        },
        find(filter) {
            return { select() { return this; }, sort(order) {
                assert.equal(order.updatedAt, -1);
                return this;
            }, async lean() { return records.filter((item) => matches(item, filter)); } };
        },
    };
    const deps = {
        express: { Router: () => router },
        'node:crypto': { randomUUID },
        jsonwebtoken: { verify(token) { if (token !== 'valid') throw Error(); return { id: 'owner' }; } },
        '@google/genai': { GoogleGenAI: class { models = { generateContent: async (args) => {
            contents = args.contents;
            if (failAI) throw Object.assign(Error('Busy'), { status: 429 });
            return { text: 'Saved reply' };
        } }; } },
        translate: async (text) => text,
        '../models/Thread': model,
    };
    vm.runInNewContext(fs.readFileSync(require.resolve('../routes/chat'), 'utf8'), {
        require: (name) => deps[name], module: { exports: {} }, process, console: { error() {} },
    });
    async function call(path, body = {}, userId = 'owner') {
        const res = { code: 200, status(code) { this.code = code; return this; }, json(data) { this.data = data; return this; } };
        await routes[path]({ body, userId }, res);
        return res;
    }
    return { routes, records, call, getContents: () => contents };
}

test('creates a UUID thread, title, UUID messages, and retains context for follow-ups', async () => {
    const app = setup();
    const first = await app.call('POST /', { message: '  My property rights  ' });
    assert.equal(first.code, 200);
    assert.match(first.data.threadId, /^[0-9a-f-]{36}$/);
    assert.equal(first.data.thread.title, 'My property rights');
    assert.equal(first.data.thread.messages.length, 2);
    assert.notEqual(first.data.thread.messages[0].id, first.data.thread.messages[1].id);
    await app.call('POST /', { threadId: first.data.threadId, message: 'Tell me more' });
    assert.equal(app.records.length, 1);
    assert.deepEqual(app.getContents().map((item) => item.role), ['user', 'model', 'user']);
    assert.equal(app.records[0].messages.length, 4);
});

test('rejects invalid input without creating threads', async () => {
    const app = setup();
    assert.equal((await app.call('POST /', { message: ' ' })).code, 400);
    assert.equal((await app.call('POST /', { message: 'hello', threadId: 'invalid' })).code, 400);
    assert.equal(app.records.length, 0);
});

test('another user cannot append to an existing thread', async () => {
    const app = setup();
    const first = await app.call('POST /', { message: 'Private chat' });
    assert.equal((await app.call('POST /', { message: 'intrusion', threadId: first.data.threadId }, 'other')).code, 404);
    assert.equal(app.records[0].messages.length, 2);
    const list = await app.call('GET /threads', {}, 'other');
    assert.equal(list.data.threads.length, 0);
});

test('AI failure preserves the user message and returns its thread', async () => {
    const app = setup(true);
    const response = await app.call('POST /', { message: 'Keep this question' });
    assert.equal(response.code, 429);
    assert.equal(response.data.thread.messages.length, 1);
    assert.equal(response.data.thread.messages[0].parts[0].text, 'Keep this question');
});

test('requires a valid login token', () => {
    const app = setup();
    let next = false;
    const res = { status(code) { this.code = code; return this; }, json() {} };
    app.routes.auth({ headers: {} }, res, () => { next = true; });
    assert.equal(res.code, 401);
    assert.equal(next, false);
    app.routes.auth({ headers: { authorization: 'Bearer valid' } }, res, () => { next = true; });
    assert.equal(next, true);
});
