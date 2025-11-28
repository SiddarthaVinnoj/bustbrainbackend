const axios = require('axios');
const Form = require('../models/Form');
const Response = require('../models/Response');
const submitResponse = async (req, res) => {
  const { formId } = req.params;
  const { answers } = req.body;
  if (!answers || typeof answers !== 'object') {
    return res.status(400).json({ message: 'Missing answers object' });
  }

  try {
    const form = await Form.findById(formId);
    if (!form) return res.status(404).json({ message: 'Form not found' });
    for (const q of form.questions) {
      const val = answers[q.questionKey];
      if (q.required && (val === undefined || val === null || val === '')) {
        return res.status(400).json({ message: `Field "${q.label || q.fieldName}" is required` });
      }
      if ((q.type === 'singleSelect' || q.type === 'multipleSelects') && q.options && q.options.length) {
        if (val !== undefined && val !== null) {
          if (q.type === 'singleSelect') {
            if (typeof val !== 'string' || !q.options.includes(val)) {
              return res.status(400).json({ message: `Invalid selection for "${q.label || q.fieldName}"` });
            }
          } else {
            if (!Array.isArray(val) || val.some(item => typeof item !== 'string' || !q.options.includes(item))) {
              return res.status(400).json({ message: `Invalid selection(s) for "${q.label || q.fieldName}"` });
            }
          }
        }
      }
    }
    const airtableData = { fields: {} };
    form.questions.forEach(q => {
      const v = answers[q.questionKey];
      if (v === undefined) return;

      const fieldName = q.fieldName || q.label; 
      if (q.type === 'attachment') {
        if (!Array.isArray(v)) {
          return res.status(400).json({ message: `Attachment field "${q.label}" must be an array of { url } objects` });
        }
        airtableData.fields[fieldName] = v;
      } else if (q.type === 'multipleSelects') {
        airtableData.fields[fieldName] = Array.isArray(v) ? v : [v];
      } else {
        airtableData.fields[fieldName] = v;
      }
    });
    const airtableResp = await axios.post(`https://api.airtable.com/v0/${form.airtableBaseId}/${encodeURIComponent(form.airtableTableId)}`, airtableData, {
      headers: { Authorization: `Bearer ${process.env.AIRTABLE_PAT}`, 'Content-Type': 'application/json' }
    });

    const newResponse = new Response({
      formId: form._id,
      airtableRecordId: airtableResp.data.id || airtableResp.data.recordId || airtableResp.data?.id,
      answers
    });
    await newResponse.save();

    res.json({ message: 'Response submitted successfully', response: newResponse });
  } catch (err) {
    console.error('submitResponse error:', err?.response?.data || err.message);
    res.status(500).json({ message: 'Failed to submit response', error: err?.response?.data || err.message });
  }
};

const getResponses = async (req, res) => {
  const { formId } = req.params;
  try {
    const responses = await Response.find({ formId }).sort({ createdAt: -1 });
    res.json(responses);
  } catch (err) {
    console.error('getResponses error:', err.message);
    res.status(500).json({ message: 'Failed to fetch responses' });
  }
};

module.exports = { submitResponse, getResponses };
