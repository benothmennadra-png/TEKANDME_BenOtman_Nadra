const express = require('express');
const router = express.Router();
const Task = require('../models/Task');

//
// 🟢 CREATE
//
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

//
// 🟢 READ ALL
//
router.get('/', async (req, res) => {
  try {
    const tasks = await Task.find();
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

//
// 🟢 CALENDAR VIEW (grouped by date)
// GET /tasks/calendar
//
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

//
// 🟢 GET TASKS BY DATE
// GET /tasks/by-date/:date
//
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

//
// 🟢 SEARCH TASKS
// GET /tasks/search?q=motclé&status=pending&from=2025-08-10&to=2025-08-15&sortBy=dueDate&order=asc
//
router.get('/search', async (req, res) => {
  try {
    const { q, status, from, to, sortBy, order } = req.query;
    const filters = {};

    if (q) {
      const regex = new RegExp(q, 'i');
      filters.$or = [
        { title: { $regex: regex } },
        { description: { $regex: regex } }
      ];
    }

    if (status) {
      filters.status = status;
    }

    if (from || to) {
      filters.dueDate = {};
      if (from) filters.dueDate.$gte = new Date(from);
      if (to) filters.dueDate.$lte = new Date(to);
    }

    const sortField = sortBy || 'createdAt';
    const sortOrder = order === 'desc' ? -1 : 1;

    const tasks = await Task.find(filters).sort({ [sortField]: sortOrder });
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

//
// 🟢 READ ONE BY ID
// GET /tasks/:id
//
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

//
// 🟢 UPDATE BY ID
// PUT /tasks/:id
//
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

//
// 🟢 DELETE BY ID
// DELETE /tasks/:id
//
router.delete('/:id', async (req, res) => {
  try {
    await Task.findByIdAndDelete(req.params.id);
    res.json({ message: 'Task deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;














// const express = require('express');
// const router = express.Router();
// const Task = require('../models/Task');

// // Create
// /* router.post('/', async (req, res) => {
//   try {
//     const task = new Task(req.body);
//     await task.save();
//     res.status(201).json(task);
//   } catch (err) {
//     res.status(400).json({ error: err.message });
//   }
// }); */
// router.post('/', async (req, res) => {
//   try {
//     const { title, description, status, dueDate } = req.body;

//     // Validation manuelle
//     if (!title || !dueDate) {
//       return res.status(400).json({
//         error: 'Title and dueDate are required.'
//       });
//     }

//     const task = new Task({ title, description, status, dueDate });
//     await task.save();
//     res.status(201).json(task);
//   } catch (err) {
//     res.status(500).json({ error: err.message });
//   }
// });

// // Read all
// router.get('/', async (req, res) => {
//   try {
//     const tasks = await Task.find();
//     res.json(tasks);
//   } catch (err) {
//     res.status(500).json({ error: err.message });
//   }
// });

// // Update
// /* router.put('/:id', async (req, res) => {
//   try {
//     const updated = await Task.findByIdAndUpdate(req.params.id, req.body, { new: true });
//     res.json(updated);
//   } catch (err) {
//     res.status(400).json({ error: err.message });
//   }
// });
//  */
// router.get('/:id', async (req, res) => {
//   try {
//     const task = await Task.findById(req.params.id);
//     if (!task) {
//       return res.status(404).json({ error: 'Task not found.' });
//     }
//     res.json(task);
//   } catch (err) {
//     res.status(400).json({ error: 'Invalid task ID.' });
//   }
// });
// // Update
// router.put('/:id', async (req, res) => {
//   try {
//     const { title, dueDate } = req.body;

//     if (title === '' || dueDate === '') {
//       return res.status(400).json({
//         error: 'Title and dueDate cannot be empty.'
//       });
//     }

//     const updatedTask = await Task.findByIdAndUpdate(req.params.id, req.body, { new: true });
//     if (!updatedTask) {
//       return res.status(404).json({ error: 'Task not found.' });
//     }

//     res.json(updatedTask);
//   } catch (err) {
//     res.status(500).json({ error: err.message });
//   }
// });
// // Delete
// router.delete('/:id', async (req, res) => {
//   try {
//     await Task.findByIdAndDelete(req.params.id);
//     res.json({ message: 'Task deleted' });
//   } catch (err) {
//     res.status(500).json({ error: err.message });
//   }
// });
// // GET /tasks/calendar
// router.get('/calendar', async (req, res) => {
//   try {
//     const tasks = await Task.aggregate([
//       {
//         $group: {
//           _id: {
//             $dateToString: { format: "%Y-%m-%d", date: "$dueDate" }
//           },
//           count: { $sum: 1 },
//           tasks: { $push: "$$ROOT" }
//         }
//       },
//       { $sort: { _id: 1 } }
//     ]);

//     res.json(tasks);
//   } catch (err) {
//     res.status(500).json({ error: err.message });
//   }
// });
// // GET /tasks/by-date/:date
// router.get('/by-date/:date', async (req, res) => {
//   try {
//     const date = new Date(req.params.date);
//     const nextDay = new Date(date);
//     nextDay.setDate(date.getDate() + 1);

//     const tasks = await Task.find({
//       dueDate: { $gte: date, $lt: nextDay }
//     });

//     res.json(tasks);
//   } catch (err) {
//     res.status(500).json({ error: err.message });
//   }
// });
// // GET /tasks/search?q=motclé
// router.get('/search', async (req, res) => {
//   try {
//     const query = req.query.q;
//     if (!query) {
//       return res.status(400).json({ error: 'Missing search query' });
//     }

//     const regex = new RegExp(query, 'i'); // 'i' = insensible à la casse

//     const tasks = await Task.find({
//       $or: [
//         { title: { $regex: regex } },
//         { description: { $regex: regex } }
//       ]
//     });

//     res.json(tasks);
//   } catch (err) {
//     res.status(500).json({ error: err.message });
//   }
// });
// // GET /tasks/search?q=motclé&status=pending&from=2025-08-10&to=2025-08-15
// /* router.get('/search', async (req, res) => {
//   try {
//     const { q, status, from, to } = req.query;
//     const filters = {};

//     // Recherche par mot-clé
//     if (q) {
//       const regex = new RegExp(q, 'i');
//       filters.$or = [
//         { title: { $regex: regex } },
//         { description: { $regex: regex } }
//       ];
//     }

//     // Filtrage par statut
//     if (status) {
//       filters.status = status;
//     }

//     // Filtrage par date d’échéance
//     if (from || to) {
//       filters.dueDate = {};
//       if (from) filters.dueDate.$gte = new Date(from);
//       if (to) filters.dueDate.$lte = new Date(to);
//     }

//     const tasks = await Task.find(filters);
//     res.json(tasks);
//   } catch (err) {
//     res.status(500).json({ error: err.message });
//   }
// }); */
// router.get('/search', async (req, res) => {
//   try {
//     const { q, status, from, to, sortBy, order } = req.query;
//     const filters = {};

//     // Recherche par mot-clé
//     if (q) {
//       const regex = new RegExp(q, 'i');
//       filters.$or = [
//         { title: { $regex: regex } },
//         { description: { $regex: regex } }
//       ];
//     }

//     // Filtrage par statut
//     if (status) {
//       filters.status = status;
//     }

//     // Filtrage par date
//     if (from || to) {
//       filters.dueDate = {};
//       if (from) filters.dueDate.$gte = new Date(from);
//       if (to) filters.dueDate.$lte = new Date(to);
//     }

//     // Tri
//     const sortField = sortBy || 'createdAt';
//     const sortOrder = order === 'desc' ? -1 : 1;

//     const tasks = await Task.find(filters).sort({ [sortField]: sortOrder });
//     res.json(tasks);
//   } catch (err) {
//     res.status(500).json({ error: err.message });
//   }
// });

// module.exports = router;