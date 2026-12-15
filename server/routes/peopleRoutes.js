const express = require('express');
const mongoose = require('mongoose');
const Person = require('../models/Person');
const Expense = require('../models/Expense');

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const people = await Person.find().sort({ name: 1 });
    return res.status(200).json(people);
  } catch (error) {
    return res.status(500).json({ message: 'Could not load people.' });
  }
});

router.post('/', async (req, res) => {
  const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
  if (!name) return res.status(400).json({ message: 'Person name is required.' });
  try {
    const duplicate = await Person.findOne({ name: new RegExp(`^${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') });
    if (duplicate) return res.status(400).json({ message: `${duplicate.name} is already on this trip.` });
    const person = await Person.create({ name });
    return res.status(201).json(person);
  } catch (error) {
    if (error.code === 11000) return res.status(400).json({ message: 'That person is already on this trip.' });
    if (error.name === 'ValidationError') return res.status(400).json({ message: error.message });
    return res.status(500).json({ message: 'Could not add person.' });
  }
});

router.delete('/:id', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: 'Person not found.' });
  try {
    const person = await Person.findById(req.params.id);
    if (!person) return res.status(404).json({ message: 'Person not found.' });
    await Expense.deleteMany({ $or: [{ paidBy: person.name }, { participants: person.name }] });
    await person.deleteOne();
    return res.status(200).json({ message: 'Person and their expenses deleted.', id: person.id });
  } catch (error) {
    return res.status(500).json({ message: 'Could not delete person.' });
  }
});

module.exports = router;
