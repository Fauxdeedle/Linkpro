const test = require('node:test');
const assert = require('node:assert/strict');
const accessHandler = require('../api/access/[action]');
const adminHandler = require('../api/admin/[[...path]]');

function mockRes() {
  return {
    statusCode: 200,
    headers: {},
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    },
    setHeader(name, value) {
      this.headers[name] = value;
      return this;
    },
    end() {
      this.ended = true;
      return this;
    },
  };
}

test('access routes keep their methods on one function', async () => {
  const getRequest = mockRes();
  await accessHandler({ method: 'GET', query: { action: 'request' }, url: '/api/access/request' }, getRequest);
  assert.equal(getRequest.statusCode, 405);

  const missing = mockRes();
  await accessHandler({ method: 'POST', query: { action: 'missing' }, url: '/api/access/missing' }, missing);
  assert.equal(missing.statusCode, 404);

  const verify = mockRes();
  await accessHandler({ method: 'GET', query: { action: 'verify' }, url: '/api/access/verify' }, verify);
  assert.equal(verify.statusCode, 302);
  assert.equal(verify.headers.Location, '/courses?access=invalid');

  const postVerify = mockRes();
  await accessHandler({ method: 'POST', query: { action: 'verify' }, url: '/api/access/verify' }, postVerify);
  assert.equal(postVerify.statusCode, 302);
});

test('admin routes keep session, the list, and one event on one function', async () => {
  const unknown = mockRes();
  await adminHandler({ method: 'GET', query: { path: ['nope'] }, url: '/api/admin/nope' }, unknown);
  assert.equal(unknown.statusCode, 404);

  const session = mockRes();
  await adminHandler({ method: 'GET', query: { path: ['session'] }, url: '/api/admin/session' }, session);
  assert.notEqual(session.statusCode, 404);

  const event = mockRes();
  await adminHandler(
    { method: 'GET', query: { path: ['events', 'Not A Slug'] }, url: '/api/admin/events/Not%20A%20Slug' },
    event
  );
  assert.equal(event.statusCode, 404);
  assert.equal(event.body.error, 'That event was not found.');

  const fromUrl = mockRes();
  await adminHandler({ method: 'GET', url: '/api/admin/events/Not%20A%20Slug' }, fromUrl);
  assert.equal(fromUrl.body.error, 'That event was not found.');
});
