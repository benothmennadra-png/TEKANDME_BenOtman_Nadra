
// Import dependencies
const express = require('express');
const router = express.Router();
const Task = require('../models/Task');


// =========================
//   CREATE A NEW TASK
// =========================
/**
 * @route POST /
 * @desc Create a new task
 * @access Public
 */
router.post('/', async (req, res) => {
  try {
    const { title, description, status, dueDate } = req.body;
    if (!title || !dueDate) {
      return res.status(400).json({ error: 'Title and dueDate are required.' });
    }
    const task = new Task({ title, description, status, dueDate });
    await task.save();
    res.status(201).json(task);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// =========================
//   GET ALL TASKS
// =========================
/**
 * @route GET /
 * @desc Get all tasks
 * @access Public
 */
router.get('/', async (req, res) => {
  try {
    const tasks = await Task.find();
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// =========================
//   CALENDAR VIEW (grouped by date)
// =========================
/**
 * @route GET /calendar
 * @desc Get tasks grouped by due date
 * @access Public
 */
router.get('/calendar', async (req, res) => {
  try {
    const tasks = await Task.aggregate([
      {
        $group: {
          _id: {
            $dateToString: { format: "%Y-%m-%d", date: "$dueDate" }
          },
          count: { $sum: 1 },
          tasks: { $push: "$$ROOT" }
        }
      },
      { $sort: { _id: 1 } }
    ]);
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// =========================
//   GET TASKS BY DATE
// =========================
/**
 * @route GET /by-date/:date
 * @desc Get tasks for a specific date
 * @access Public
 */
router.get('/by-date/:date', async (req, res) => {
  try {
    const date = new Date(req.params.date);
    const nextDay = new Date(date);
    nextDay.setDate(date.getDate() + 1);
    const tasks = await Task.find({
      dueDate: { $gte: date, $lt: nextDay }
    });
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// =========================
//   SEARCH TASKS
// =========================
/**
 * @route GET /search
 * @desc Search tasks by query, status, date range, and sort
 * @access Public
 */
router.get('/search', async (req, res) => {
  try {
    const { q, status, from, to, sortBy, order } = req.query;
    const filters = {};

    // Text search in title or description
    if (q) {
      const regex = new RegExp(q, 'i');
      filters.$or = [
        { title: { $regex: regex } },
        { description: { $regex: regex } }
      ];
    }

    // Filter by status
    if (status) {
      filters.status = status;
    }

    // Filter by due date range
    if (from || to) {
      filters.dueDate = {};
      if (from) filters.dueDate.$gte = new Date(from);
      if (to) filters.dueDate.$lte = new Date(to);
    }

    // Sorting
    const sortField = sortBy || 'createdAt';
    const sortOrder = order === 'desc' ? -1 : 1;

    const tasks = await Task.find(filters).sort({ [sortField]: sortOrder });
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// =========================
//   GET TASK BY ID
// =========================
/**
 * @route GET /:id
 * @desc Get a single task by ID
 * @access Public
 */
router.get('/:id', async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ error: 'Task not found.' });
    }
    res.json(task);
  } catch (err) {
    res.status(400).json({ error: 'Invalid task ID.' });
  }
});


// =========================
//   UPDATE TASK BY ID
// =========================
/**
 * @route PUT /:id
 * @desc Update a task by ID
 * @access Public
 */
router.put('/:id', async (req, res) => {
  try {
    const { title, dueDate } = req.body;
    if (title === '' || dueDate === '') {
      return res.status(400).json({ error: 'Title and dueDate cannot be empty.' });
    }
    const updatedTask = await Task.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!updatedTask) {
      return res.status(404).json({ error: 'Task not found.' });
    }
    res.json(updatedTask);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// =========================
//   DELETE TASK BY ID
// =========================
/**
 * @route DELETE /:id
 * @desc Delete a task by ID
 * @access Public
 */
router.delete('/:id', async (req, res) => {
  try {
    await Task.findByIdAndDelete(req.params.id);
    res.json({ message: 'Task deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// Export the router
module.exports = router;










