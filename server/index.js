const fs = require('fs');
const path = require('path');
const express = require('express');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const checkoutRouter = require('./routes/checkout');
const adminRouter = require('./routes/admin');
const webhooksRouter = require('./routes/webhooks');
const accessRouter = require('./routes/access');
const coursesRouter = require('./routes/courses');
const surveyRouter = require('./routes/survey');
const smallGroupRouter = require('./routes/small-group-training');
const { isConfigured } = require('../lib/flute');
const { entitlementStoreMode } = require('../lib/entitlements');

const app = express();
const PORT = process.env.PORT || 8080;
const rootDir = path.join(__dirname, '..');

app.use('/api/webhooks/flute', webhooksRouter);
app.use(express.json());
app.use((err, _req, res, next) => {
  if (err?.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Invalid JSON body' });
  }
  return next(err);
});
app.use('/api/admin', adminRouter);
app.use('/api', checkoutRouter);
app.use('/api/access', accessRouter);
app.use('/api/courses', coursesRouter);
app.use('/api/event-survey', surveyRouter);
app.use('/api/small-group-training', smallGroupRouter);

app.get(['/small-group-training', '/small-group-training.html'], (_req, res) => {
  res.redirect(302, '/classes');
});

/** Match Vercel cleanUrls locally (e.g. /about → about.html). */
function cleanUrls(req, res, next) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    return next();
  }
  const urlPath = req.path;
  if (urlPath.startsWith('/api') || path.basename(urlPath).includes('.')) {
    return next();
  }
  const relative =
    urlPath === '/' || urlPath === ''
      ? 'index.html'
      : `${urlPath.replace(/^\//, '')}.html`;
  const filePath = path.join(rootDir, relative);
  if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
    return res.sendFile(filePath);
  }
  return next();
}

app.use((req, res, next) => {
  if (req.path.startsWith('/content/courses/')) {
    return res.status(404).end();
  }
  return next();
});
app.use(cleanUrls);
app.use(express.static(rootDir));

app.listen(PORT, () => {
  console.log(`LINK Pro running at http://localhost:${PORT}`);
  console.log(isConfigured() ? 'Flute: configured' : 'Flute: add credentials in .env to enable checkout');
  console.log(`Entitlements: ${entitlementStoreMode()}`);
});
