const mongoose = require('mongoose');

/**
 * Task Schema
 * Represents a task in the system.
 */
const taskSchema = new mongoose.Schema({
  // Title of the task (required)
  title: { type: String, required: true },

  // Optional description of the task
  description: { type: String },

  // Status of the task: 'pending' or 'completed'
  status: { 
    type: String, 
    enum: ['pending', 'completed'], 
    default: 'pending' 
  },

  // Due date for the task (required)
  dueDate: { type: Date, required: true },

  // Date when the task was created (defaults to now)
  createdAt: { type: Date, default: Date.now }
});

// Export the Task model
module.exports = mongoose.model('Task', taskSchema);