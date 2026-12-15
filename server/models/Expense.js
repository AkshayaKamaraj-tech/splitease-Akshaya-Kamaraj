const mongoose = require('mongoose');

const expenseSchema = new mongoose.Schema({
    description: {
        type: String,
        required: true,
        trim: true
    },

    amount: {
        type: Number,
        required: true,
        min: 0.01
    },

    paidBy: {
        type: String,
        required: true,
        trim: true
    },

    category: {
        type: String,
        trim: true,
        default: ''
    },

    participants: {
        type: [String],
        default: []
    },

    date: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('Expense', expenseSchema);
