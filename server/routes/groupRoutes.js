const express = require('express');
const mongoose = require('mongoose');

const Group = require('../models/Group');
const Expense = require('../models/Expense');
const authMiddleware = require('../middleware/authMiddleware');
const { calculateSettlements } = require('../services/calculateSettlements');

const router = express.Router();

// Protect every route in this file
router.use(authMiddleware);

// Helper: Find a group belonging to the logged-in user
async function findUserGroup(groupId, userId) {
  if (!mongoose.Types.ObjectId.isValid(groupId)) {
    return null;
  }

  return Group.findOne({
    _id: groupId,
    owner: userId
  });
}

// GET: Calculate the payments needed to settle this group's expenses.
router.get('/:id/settlements', async (req, res) => {
  try {
    const group = await findUserGroup(req.params.id, req.user.id);
    if (!group) {
      return res.status(404).json({ message: 'Group not found.' });
    }
    const expenses = await Expense.find({ group: group._id });
    return res.json(calculateSettlements(group.members, expenses));
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Could not calculate settlements.' });
  }
});

// GET: View all groups belonging to the logged-in user
router.get('/', async (req, res) => {
  try {
    const groups = await Group.find({
      owner: req.user.id
    }).sort({ createdAt: -1 });

    res.status(200).json(groups);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Could not fetch groups.' });
  }
});

// POST: Create a group
router.post('/', async (req, res) => {
  try {
    const { name, members } = req.body ?? {};

    if (
      typeof name !== 'string' ||
      !name.trim() ||
      !Array.isArray(members)
    ) {
      return res.status(400).json({
        message: 'Group name and members are required.'
      });
    }

    const cleanMembers = members.map(member =>
      typeof member === 'string' ? member.trim() : ''
    );

    if (
      cleanMembers.some(member => !member) ||
      cleanMembers.length < 2 ||
      cleanMembers.length > 6
    ) {
      return res.status(400).json({
        message: 'A group must have between 2 and 6 valid members.'
      });
    }

    const uniqueMembers = [
      ...new Map(
        cleanMembers.map(member => [
          member.toLowerCase(),
          member
        ])
      ).values()
    ];

    if (uniqueMembers.length !== cleanMembers.length) {
      return res.status(400).json({
        message: 'Member names must be unique.'
      });
    }

    const group = await Group.create({
      name: name.trim(),
      owner: req.user.id,
      members: uniqueMembers
    });

    res.status(201).json({
      message: 'Group created successfully.',
      group
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Could not create group.' });
  }
});

// DELETE: Delete a group and all its expenses
router.delete('/:id', async (req, res) => {
  try {
    const group = await findUserGroup(req.params.id, req.user.id);

    if (!group) {
      return res.status(404).json({ message: 'Group not found.' });
    }

    await Expense.deleteMany({ group: group._id });
    await group.deleteOne();

    res.status(200).json({
      message: 'Group and its expenses deleted successfully.'
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Could not delete group.' });
  }
});

// GET: View expenses inside a group
router.get('/:id/expenses', async (req, res) => {
  try {
    const group = await findUserGroup(req.params.id, req.user.id);

    if (!group) {
      return res.status(404).json({ message: 'Group not found.' });
    }

    const expenses = await Expense.find({
      group: group._id
    }).sort({ date: -1 });

    res.status(200).json(expenses);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Could not fetch expenses.' });
  }
});

// POST: Add an expense to a group
router.post('/:id/expenses', async (req, res) => {
  try {
    const group = await findUserGroup(req.params.id, req.user.id);

    if (!group) {
      return res.status(404).json({ message: 'Group not found.' });
    }

    const {
      description,
      amount,
      paidBy,
      category,
      participants,
      date
    } = req.body ?? {};

    if (
      typeof description !== 'string' ||
      !description.trim() ||
      typeof amount !== 'number' ||
      !Number.isFinite(amount) ||
      amount <= 0 ||
      typeof paidBy !== 'string' ||
      !paidBy.trim()
    ) {
      return res.status(400).json({
        message: 'Valid description, amount and payer are required.'
      });
    }

    const payer = group.members.find(
      member => member.toLowerCase() === paidBy.trim().toLowerCase()
    );

    if (!payer) {
      return res.status(400).json({
        message: 'The payer must be a member of this group.'
      });
    }

    const expense = await Expense.create({
      group: group._id,
      description: description.trim(),
      amount,
      paidBy: payer,
      category: typeof category === 'string' ? category.trim() : '',
      participants: Array.isArray(participants) ? participants : [],
      ...(date ? { date } : {})
    });

    res.status(201).json({
      message: 'Expense added successfully.',
      expense
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Could not add expense.' });
  }
});

// PUT: Update an expense
router.put('/:id/expenses/:expenseId', async (req, res) => {
  try {
    const group = await findUserGroup(req.params.id, req.user.id);

    if (!group) {
      return res.status(404).json({ message: 'Group not found.' });
    }

    if (!mongoose.Types.ObjectId.isValid(req.params.expenseId)) {
      return res.status(404).json({ message: 'Expense not found.' });
    }

    const expense = await Expense.findOne({
      _id: req.params.expenseId,
      group: group._id
    });

    if (!expense) {
      return res.status(404).json({ message: 'Expense not found.' });
    }

    const {
      description,
      amount,
      paidBy,
      category,
      participants,
      date
    } = req.body ?? {};

    if (
      typeof description !== 'string' ||
      !description.trim() ||
      typeof amount !== 'number' ||
      !Number.isFinite(amount) ||
      amount <= 0 ||
      typeof paidBy !== 'string' ||
      !paidBy.trim()
    ) {
      return res.status(400).json({
        message: 'Valid description, amount and payer are required.'
      });
    }

    const payer = group.members.find(
      member => member.toLowerCase() === paidBy.trim().toLowerCase()
    );

    if (!payer) {
      return res.status(400).json({
        message: 'The payer must be a member of this group.'
      });
    }

    expense.description = description.trim();
    expense.amount = amount;
    expense.paidBy = payer;

    if (category !== undefined) {
      expense.category = typeof category === 'string' ? category.trim() : '';
    }

    if (participants !== undefined) {
      if (!Array.isArray(participants)) {
        return res.status(400).json({
          message: 'Participants must be an array.'
        });
      }

      expense.participants = participants;
    }

    if (date !== undefined) {
      expense.date = date;
    }

    await expense.save();

    res.status(200).json({
      message: 'Expense updated successfully.',
      expense
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Could not update expense.' });
  }
});

// DELETE: Delete an expense
router.delete('/:id/expenses/:expenseId', async (req, res) => {
  try {
    const group = await findUserGroup(req.params.id, req.user.id);

    if (!group) {
      return res.status(404).json({ message: 'Group not found.' });
    }

    if (!mongoose.Types.ObjectId.isValid(req.params.expenseId)) {
      return res.status(404).json({ message: 'Expense not found.' });
    }

    const expense = await Expense.findOneAndDelete({
      _id: req.params.expenseId,
      group: group._id
    });

    if (!expense) {
      return res.status(404).json({ message: 'Expense not found.' });
    }

    res.status(200).json({
      message: 'Expense deleted successfully.'
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Could not delete expense.' });
  }
});

module.exports = router;
