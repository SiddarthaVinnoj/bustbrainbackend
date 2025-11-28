const crypto = require('crypto');
const Response = require('../models/Response');
const handleAirtableWebhook = async (req, res) => {
  try {
    const sigHeader = req.headers['x-airtable-signature'];
    const secret = process.env.WEBHOOK_SECRET;
    if (!secret) {
      console.error('Webhook secret not configured (WEBHOOK_SECRET)');
      return res.status(500).json({ message: 'Webhook not configured' });
    }
    const raw = req.body;
    const computed = crypto.createHmac('sha256', secret).update(raw).digest('hex');

    if (!sigHeader || sigHeader !== computed) {
      console.warn('Invalid webhook signature:', { received: sigHeader, computed });
      return res.status(401).json({ message: 'Unauthorized webhook request' });
    }
    const event = JSON.parse(raw.toString('utf8'));
    const { type, record } = event;
    if (!record || !record.id) {
      console.warn('Webhook missing record id');
      return res.status(400).json({ message: 'Invalid payload' });
    }
    const recordId = record.id;

    if (type === 'update' || type === 'create') {
      await Response.findOneAndUpdate({ airtableRecordId: recordId }, { answers: record.fields }, { new: true });
    } else if (type === 'delete') {
      await Response.findOneAndUpdate({ airtableRecordId: recordId }, { deletedInAirtable: true }, { new: true });
    } else {
      console.log('Webhook received unknown type:', type);
    }

    res.status(200).json({ message: 'Webhook processed' });
  } catch (err) {
    console.error('handleAirtableWebhook error:', err?.message || err);
    res.status(500).json({ message: 'Failed to process webhook' });
  }
};

module.exports = { handleAirtableWebhook };
