// One Vercel function for /api/admin/session, /events, and /events/:slug.
// A later refactor can replace every api/ file with one Express catch-all. See TODO.md, "One Vercel function".

const { readJsonBody } = require('../../lib/body');
const {
  handleAdminEvent,
  handleAdminEvents,
  handleAdminSession,
  sendAdminResult,
} = require('../../lib/admin-http');

function segmentsFrom(req) {
  const fromQuery = req.query?.path;
  if (Array.isArray(fromQuery)) return fromQuery.filter(Boolean);
  if (typeof fromQuery === 'string' && fromQuery) return [fromQuery];

  const pathname = (typeof req.url === 'string' ? req.url : '').split('?')[0];
  const marker = '/api/admin/';
  const index = pathname.indexOf(marker);
  if (index === -1) return [];
  return pathname
    .slice(index + marker.length)
    .split('/')
    .filter(Boolean)
    .map((segment) => {
      try {
        return decodeURIComponent(segment);
      } catch {
        return segment;
      }
    });
}

module.exports = async function handler(req, res) {
  const segments = segmentsFrom(req);
  try {
    if (segments.length === 1 && segments[0] === 'session') {
      if (req.method === 'POST') req.body = readJsonBody(req);
      return sendAdminResult(res, await handleAdminSession(req));
    }

    if (segments.length === 1 && segments[0] === 'events') {
      if (req.method === 'POST') req.body = readJsonBody(req);
      return sendAdminResult(res, await handleAdminEvents(req));
    }

    if (segments.length === 2 && segments[0] === 'events') {
      if (req.method === 'PUT' || req.method === 'PATCH') req.body = readJsonBody(req);
      return sendAdminResult(res, await handleAdminEvent(req, segments[1]));
    }

    return res.status(404).json({ error: 'Not found' });
  } catch (err) {
    console.error('Admin error:', err.message);
    const message =
      segments[0] === 'session'
        ? 'The admin hub could not sign in.'
        : 'The admin hub could not save that event.';
    return res.status(500).json({ error: message });
  }
};
