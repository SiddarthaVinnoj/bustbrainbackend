const express = require('express');
const router = express.Router();
const { handleAirtableWebhook } = require('../controllers/webhookController');
router.post('/airtable', handleAirtableWebhook);

module.exports = router;
