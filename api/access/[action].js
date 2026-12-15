// One Vercel function for /api/access/request, /continue, and /verify.
// A later refactor can replace every api/ file with one Express catch-all. See TODO.md, "One Vercel function".

const { readJsonBody } = require('../../lib/body');
const { readRequestToken, requestCourseAccess, verifyCourseLogin } = require('../../lib/access');
const { continueCourseAccess, getCheckoutErrorStatus } = require('../../lib/checkout');

function actionFrom(req) {
  const fromQuery = req.query?.action;
  const action = Array.isArray(fromQuery) ? fromQuery[0] : fromQuery;
  if (typeof action === 'string' && action) return action;

  const pathname = (typeof req.url === 'string' ? req.url : '').split('?')[0];
  const marker = '/api/access/';
  const index = pathname.indexOf(marker);
  if (index === -1) return '';
  return decodeURIComponent(pathname.slice(index + marker.length).split('/')[0] || '');
}

function redirectInvalid(res) {
  res.setHeader('Location', '/courses?access=invalid');
  return res.status(302).end();
}

async function handleRequest(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }
  try {
    const { email, courseId } = readJsonBody(req);
    const result = await requestCourseAccess({ email, courseId });
    return res.status(result.status).json(result.body);
  } catch (err) {
    console.error('Access request error:', err.message);
    return res.status(500).json({ error: 'Could not send a sign-in link.' });
  }
}

async function handleContinue(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }
  try {
    const { email, courseId } = readJsonBody(req);
    const result = await continueCourseAccess({ email, courseId });
    return res.status(result.status).json(result.body);
  } catch (err) {
    console.error('Access continue error:', err.message);
    return res.status(getCheckoutErrorStatus(err)).json({ error: err.message });
  }
}

async function handleVerify(req, res) {
  if (req.method !== 'GET') {
    return redirectInvalid(res);
  }
  try {
    const result = await verifyCourseLogin(readRequestToken(req));
    if (!result.ok) return redirectInvalid(res);
    res.setHeader('Set-Cookie', result.cookie);
    res.setHeader('Location', result.next);
    return res.status(302).end();
  } catch (err) {
    console.error('Access verify error:', err.message);
    return redirectInvalid(res);
  }
}

const HANDLERS = {
  request: handleRequest,
  continue: handleContinue,
  verify: handleVerify,
};

module.exports = async function handler(req, res) {
  const action = actionFrom(req);
  const route = HANDLERS[action];
  if (!route) {
    return res.status(404).json({ error: 'Not found' });
  }
  return route(req, res);
};
