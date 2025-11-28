const express = require('express');
const router = express.Router();
const { getTables, getFields, createForm, getFormById } = require('../controllers/formController');

router.get('/tables', getTables);
router.get('/fields', getFields);
router.post('/', createForm);
router.get('/:formId', getFormById);

module.exports = router;
