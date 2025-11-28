const express = require('express');
const router = express.Router();
const { submitResponse, getResponses } = require('../controllers/responseController');
router.post('/:formId/responses', submitResponse);
router.get('/:formId/responses', getResponses);

module.exports = router;
