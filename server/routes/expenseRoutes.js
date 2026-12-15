const express = require('express');
const mongoose = require('mongoose');
const Expense = require('../models/Expense');
const Person = require('../models/Person');

const router = express.Router();

function validId(id) {
  return mongoose.isValidObjectId(id);
}

function validateExpense(body) {
  const { description, amount, paidBy } = body;
  if (typeof description !== 'string' || !description.trim()) {
    return 'Description is required.';
  }
  if (amount === '' || amount === null || amount === undefined || !Number.isFinite(Number(amount)) || Number(amount) <= 0) {
    return 'Amount must be a number above 0.';
  }
  if (typeof paidBy !== 'string' || !paidBy.trim()) {
    return 'Please choose who paid.';
  }
  return null;
}

async function findPayer(name) {
  return Person.findOne({ name: new RegExp(`^${name.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') });
}

router.get('/', async (req, res) => {
  try {
    const expenses = await Expense.find().sort({ date: -1 });
    return res.status(200).json(expenses);
  } catch (error) {
    return res.status(500).json({ message: 'Could not load expenses.' });
  }
});

router.post('/', async (req, res) => {
  try {
    const validationMessage = validateExpense(req.body ?? {});
    if (validationMessage) return res.status(400).json({ message: validationMessage });

    const person = await findPayer(req.body.paidBy);
    if (!person) return res.status(400).json({ message: `Unknown person: ${req.body.paidBy}. Add them before creating an expense.` });

    const expense = await Expense.create({
      description: req.body.description.trim(),
      amount: Number(req.body.amount),
      paidBy: person.name,
      category: typeof req.body.category === 'string' ? req.body.category.trim() : '',
      participants: Array.isArray(req.body.participants) ? req.body.participants.filter((name) => typeof name === 'string') : [],
    });
    return res.status(201).json(expense);
  } catch (error) {
    if (error.name === 'ValidationError') return res.status(400).json({ message: error.message });
    return res.status(500).json({ message: 'Could not create expense.' });
  }
});

router.put('/:id', async (req, res) => {
  if (!validId(req.params.id)) return res.status(404).json({ message: 'Expense not found.' });
  try {
    const expense = await Expense.findById(req.params.id);
    if (!expense) return res.status(404).json({ message: 'Expense not found.' });

    const nextValues = {
      description: req.body?.description ?? expense.description,
      amount: req.body?.amount ?? expense.amount,
      paidBy: req.body?.paidBy ?? expense.paidBy,
    };
    const validationMessage = validateExpense(nextValues);
    if (validationMessage) return res.status(400).json({ message: validationMessage });

    const person = await findPayer(nextValues.paidBy);
    if (!person) return res.status(400).json({ message: `Unknown person: ${nextValues.paidBy}. Add them before creating an expense.` });

    expense.description = nextValues.description.trim();
    expense.amount = Number(nextValues.amount);
    expense.paidBy = person.name;
    if (typeof req.body?.category === 'string') expense.category = req.body.category.trim();
    if (Array.isArray(req.body?.participants)) expense.participants = req.body.participants.filter((name) => typeof name === 'string');
    await expense.save();
    return res.status(200).json(expense);
  } catch (error) {
    if (error.name === 'ValidationError') return res.status(400).json({ message: error.message });
    return res.status(500).json({ message: 'Could not update expense.' });
  }
});

router.delete('/:id', async (req, res) => {
  if (!validId(req.params.id)) return res.status(404).json({ message: 'Expense not found.' });
  try {
    const expense = await Expense.findByIdAndDelete(req.params.id);
    if (!expense) return res.status(404).json({ message: 'Expense not found.' });
    return res.status(200).json({ message: 'Expense deleted.', id: expense.id });
  } catch (error) {
    return res.status(500).json({ message: 'Could not delete expense.' });
  }
});

module.exports = router;
