const mongoose = require('mongoose');

const groupSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },

    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },

    members: {
      type: [String],
      required: true,
      validate: {
        validator: members =>
          members.length >= 2 && members.length <= 6,
        message: 'A group must have between 2 and 6 members.'
      }
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Group', groupSchema);