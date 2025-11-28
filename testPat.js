const axios = require('axios');
require('dotenv').config();

axios.get('https://api.airtable.com/v0/meta/bases', {
  headers: { Authorization: `Bearer ${process.env.AIRTABLE_PAT}` }
})
.then(res => console.log(res.data))
.catch(err => console.error(err.response?.data || err.message));
