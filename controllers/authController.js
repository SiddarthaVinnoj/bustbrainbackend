const axios = require('axios');
const getBases = async (req, res) => {
  try {
    const response = await axios.get('https://api.airtable.com/v0/meta/bases', {
      headers: { Authorization: `Bearer ${process.env.AIRTABLE_PAT}` }
    });
    res.json(response.data.bases || response.data);
  } catch (err) {
    console.error('getBases error:', err?.response?.data || err.message);
    res.status(500).json({ message: 'Failed to fetch bases' });
  }
};

module.exports = { getBases };
