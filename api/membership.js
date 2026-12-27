const { put } = require('@vercel/blob');
const { createHmac } = require('node:crypto');

module.exports = async function membership(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const fail = status => res.status(status).json({ saved: false });
  if (req.method !== 'POST') return fail(405);
  if (req.headers['sec-fetch-site'] && req.headers['sec-fetch-site'] !== 'same-origin') return fail(403);
  if (req.headers['content-type']?.split(';')[0] !== 'application/json') return fail(415);
  if (Number(req.headers['content-length']) > 16384) return fail(413);
  const data = req.body;
  if (!data || data.website || data.consent !== 'yes') return fail(400);
  const record = { submittedAt: new Date().toISOString(), consent: true };
  for (const [key, limit] of Object.entries({name:100,email:254,location:120,work:150,interest:600,offer:600})) {
    const value = data[key];
    if (typeof value !== 'string' || !value.trim() || value.length > limit) return fail(400);
    record[key] = value.trim();
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(record.email)) return fail(400);
  const token = process.env.BLOB_READ_WRITE_TOKEN;
  if (!token) return fail(503);
  const id = createHmac('sha256', token).update(record.email.toLowerCase()).digest('hex');
  try {
    await put('requests/' + record.submittedAt.slice(0,10) + '/' + id + '.json', JSON.stringify(record,null,2), {
      access:'private', contentType:'application/json', addRandomSuffix:false, allowOverwrite:false
    });
    return res.status(201).json({ saved:true });
  } catch {
    return fail(503);
  }
};
