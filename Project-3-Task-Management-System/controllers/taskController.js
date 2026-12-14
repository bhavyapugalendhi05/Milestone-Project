const mongoose = require("mongoose");
const Task = require("../models/taskModel");

// POST /api/tasks - create a task
exports.createTask = async (req, res, next) => {
  try {
    const { title, description, status, priority, dueDate } = req.body;
    if (!title || !title.trim()) {
      return res.status(400).json({ success: false, message: "Task title is required" });
    }
    const task = await Task.create({ title, description, status, priority, dueDate });
    res.status(201).json({ success: true, message: "Task created successfully", data: task });
  } catch (error) { next(error); }
};

// GET /api/tasks - list, search, filter and sort
exports.getTasks = async (req, res, next) => {
  try {
    const { status, priority, search, sort } = req.query;
    const filter = {};
    if (status) filter.status = status;
    if (priority) filter.priority = priority;
    if (search) filter.title = { $regex: search, $options: "i" };

    let sortOption = { createdAt: -1 };
    if (sort === "oldest") sortOption = { createdAt: 1 };
    if (sort === "dueDate") sortOption = { dueDate: 1 };
    if (sort === "latest" || !sort) sortOption = { createdAt: -1 };

    const tasks = await Task.find(filter).sort(sortOption);
    res.status(200).json({ success: true, count: tasks.length, data: tasks });
  } catch (error) { next(error); }
};

// GET /api/tasks/stats - task summary
exports.getTaskStats = async (req, res, next) => {
  try {
    const [total, pending, inProgress, completed] = await Promise.all([
      Task.countDocuments(),
      Task.countDocuments({ status: "Pending" }),
      Task.countDocuments({ status: "In Progress" }),
      Task.countDocuments({ status: "Completed" })
    ]);
    res.status(200).json({ success: true, data: { total, pending, inProgress, completed } });
  } catch (error) { next(error); }
};

// GET /api/tasks/:id - get one task
exports.getTaskById = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid task ID" });
    }
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ success: false, message: "Task not found" });
    res.status(200).json({ success: true, data: task });
  } catch (error) { next(error); }
};

// PATCH /api/tasks/:id - update a task
exports.updateTask = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid task ID" });
    }
    const allowed = ["title", "description", "status", "priority", "dueDate"];
    const updates = {};
    allowed.forEach((key) => {
      if (req.body[key] !== undefined) updates[key] = req.body[key];
    });
    if (updates.title !== undefined && !String(updates.title).trim()) {
      return res.status(400).json({ success: false, message: "Task title cannot be empty" });
    }
    const task = await Task.findByIdAndUpdate(req.params.id, updates, {
      new: true, runValidators: true
    });
    if (!task) return res.status(404).json({ success: false, message: "Task not found" });
    res.status(200).json({ success: true, message: "Task updated successfully", data: task });
  } catch (error) { next(error); }
};

// DELETE /api/tasks/:id - delete a task
exports.deleteTask = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid task ID" });
    }
    const task = await Task.findByIdAndDelete(req.params.id);
    if (!task) return res.status(404).json({ success: false, message: "Task not found" });
    res.status(200).json({ success: true, message: "Task deleted successfully" });
  } catch (error) { next(error); }
};
