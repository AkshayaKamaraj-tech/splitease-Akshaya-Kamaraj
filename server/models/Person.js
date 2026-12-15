const mongoose = require('mongoose');

const personSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
});

personSchema.index({ name: 1 }, { unique: true, collation: { locale: 'en', strength: 2 } });

module.exports = mongoose.model('Person', personSchema);
