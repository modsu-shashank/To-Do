const asyncHandler = require('express-async-handler');
const Task = require('../models/Task');

// @desc    Get tasks
// @route   GET /api/tasks
// @access  Private
const getTasks = asyncHandler(async (req, res) => {
  const { status, priority, search, sort, page = 1, limit = 10 } = req.query;

  // Build query object
  const query = { user: req.user.id };

  if (status) {
    query.status = status;
  }
  if (priority) {
    query.priority = priority;
  }
  if (search) {
    query.title = { $regex: search, $options: 'i' };
  }

  // Build sort object
  let sortObj = { createdAt: -1 };
  if (sort === 'oldest') {
    sortObj = { createdAt: 1 };
  } else if (sort === 'dueDate') {
    sortObj = { dueDate: 1 };
  } else if (sort === 'priority') {
    // Note: sorting by string might not order Low/Medium/High accurately without aggregation,
    // but alphabetical is fallback. Simplest sorting setup here.
    sortObj = { priority: 1 };
  }

  const skip = (page - 1) * limit;

  const tasks = await Task.find(query)
    .sort(sortObj)
    .skip(skip)
    .limit(Number(limit));

  const total = await Task.countDocuments(query);

  res.status(200).json({
    tasks,
    page: Number(page),
    pages: Math.ceil(total / limit),
    total
  });
});

// @desc    Create task
// @route   POST /api/tasks
// @access  Private
const createTask = asyncHandler(async (req, res) => {
  const { title, description, status, priority, dueDate } = req.body;

  if (!title) {
    res.status(400);
    throw new Error('Please add a task title');
  }

  const task = await Task.create({
    title,
    description,
    status,
    priority,
    dueDate,
    user: req.user.id
  });

  res.status(201).json(task);
});

// @desc    Update task
// @route   PUT /api/tasks/:id
// @access  Private
const updateTask = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id);

  if (!task) {
    res.status(404);
    throw new Error('Task not found');
  }

  // Check for user
  if (task.user.toString() !== req.user.id) {
    res.status(401);
    throw new Error('User not authorized');
  }

  const updatedTask = await Task.findByIdAndUpdate(
    req.params.id,
    req.body,
    { new: true, runValidators: true }
  );

  res.status(200).json(updatedTask);
});

// @desc    Delete task
// @route   DELETE /api/tasks/:id
// @access  Private
const deleteTask = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id);

  if (!task) {
    res.status(404);
    throw new Error('Task not found');
  }

  if (task.user.toString() !== req.user.id) {
    res.status(401);
    throw new Error('User not authorized');
  }

  await task.deleteOne();

  res.status(200).json({ id: req.params.id });
});

module.exports = {
  getTasks,
  createTask,
  updateTask,
  deleteTask
};
