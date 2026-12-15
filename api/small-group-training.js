const { readJsonBody } = require('../lib/body');
const { submitSmallGroupInterest, SEND_ERROR } = require('../lib/small-group-interest');

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const result = await submitSmallGroupInterest(readJsonBody(req));
    return res.status(result.status).json(result.body);
  } catch (err) {
    console.error('Small-group interest error:', err.message);
    return res.status(500).json({ error: SEND_ERROR });
  }
};
