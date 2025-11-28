const express = require('express');
const router = express.Router();
const { getBases } = require('../controllers/authController');

router.get('/bases', getBases);

module.exports = router;
