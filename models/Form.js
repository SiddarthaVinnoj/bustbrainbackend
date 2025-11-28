const mongoose = require('mongoose');

const conditionSchema = new mongoose.Schema({
  questionKey: String,
  operator: { type: String, enum: ['equals', 'notEquals', 'contains'] },
  value: mongoose.Schema.Types.Mixed
}, { _id: false });

const questionSchema = new mongoose.Schema({
  questionKey: { type: String, required: true },
  fieldId: String,      
  fieldName: String,    
  label: String,
  type: String,
  required: { type: Boolean, default: false },
  options: [String],    
  conditionalRules: {
    logic: { type: String, enum: ['AND', 'OR'], default: 'AND' },
    conditions: [conditionSchema]
  }
}, { _id: false });

const formSchema = new mongoose.Schema({
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  airtableBaseId: String,
  airtableTableId: String,
  title: String,
  questions: [questionSchema]
}, { timestamps: true });

module.exports = mongoose.model('Form', formSchema);
