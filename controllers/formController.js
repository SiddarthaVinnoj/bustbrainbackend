const axios = require('axios');
const Form = require('../models/Form');
const getTables = async (req, res) => {
  res.json([]); 
};
const getFields = async (req, res) => {
  const { baseId, tableId } = req.query;

  try {
    const token = process.env.AIRTABLE_PAT;

    const response = await axios.get(
      `https://api.airtable.com/v0/meta/bases/${baseId}/tables`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        }
      }
    );

    const allTables = response.data.tables;
    const table = allTables.find(t => t.id === tableId);

    if (!table) {
      return res.status(404).json({ message: "Table not found. Use TABLE ID (tblXXXX)." });
    }

    const fields = table.fields.map(f => ({
      id: f.id,
      name: f.name,
      type: f.type,
      options: f.options?.choices?.map(c => c.name) || []
    }));

    res.json(fields);
    console.log(fields);

  } catch (err) {
    console.error("Meta API error:", err?.response?.data || err.message);
    res.status(500).json({ message: "Failed to fetch fields" });
  }
};
const createForm = async (req, res) => {
  const { owner, baseId, tableId, title, questions } = req.body;
  try {
    if (!baseId || !tableId || !questions || !Array.isArray(questions)) {
      return res.status(400).json({ message: 'Missing required fields' });
    }
    for (const q of questions) {
      if (!q.questionKey || !q.fieldName) {
        return res.status(400).json({ message: 'Each question must include questionKey and fieldName' });
      }
    }
    const form = new Form({
      owner,
      airtableBaseId: baseId,
      airtableTableId: tableId,
      title,
      questions
    });
    await form.save();
    res.json({ message: 'Form created successfully', form });
    console.log(form);
  } catch (err) {
    console.error('createForm error:', err?.response?.data || err.message);
    res.status(500).json({ message: 'Failed to create form' });
  }
};

const getFormById = async (req, res) => {
  const { formId } = req.params;
  try {
    const form = await Form.findById(formId);
    if (!form) return res.status(404).json({ message: 'Form not found' });
    res.json(form);
  } catch (err) {
    console.error('getFormById error:', err?.response?.data || err.message);
    res.status(500).json({ message: 'Failed to fetch form' });
  }
};

module.exports = { getTables, getFields, createForm, getFormById };
