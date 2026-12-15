const express = require('express');
const { readJsonBody } = require('../../lib/body');
const { submitSmallGroupInterest, SEND_ERROR } = require('../../lib/small-group-interest');

const router = express.Router();

router.post('/', async (req, res) => {
  try {
    const result = await submitSmallGroupInterest(readJsonBody(req));
    res.status(result.status).json(result.body);
  } catch (err) {
    console.error('Small-group interest error:', err.message);
    res.status(500).json({ error: SEND_ERROR });
  }
});

router.use((req, res) => {
  res.status(405).json({ error: 'Method not allowed' });
});

module.exports = router;
