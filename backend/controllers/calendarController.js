import CalendarTask from "../models/CalendarTask.js";

// @desc    Get all tasks for logged-in user
// @route   GET /api/calendar
// @access  Private
export const getTasks = async (req, res) => {
  try {
    const tasks = await CalendarTask.find({ userId: req.user._id });
    res.status(200).json(tasks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create a new task
// @route   POST /api/calendar
// @access  Private
export const createTask = async (req, res) => {
  try {
    const {
      title,
      description,
      date,
      startTime,
      endTime,
      subjectModule,
      priority,
      status,
      estimatedHours,
    } = req.body;

    const task = new CalendarTask({
      userId: req.user._id,
      title,
      description,
      date,
      startTime,
      endTime,
      subjectModule,
      priority,
      status,
      estimatedHours,
    });

    const createdTask = await task.save();
    res.status(201).json(createdTask);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Get one task
// @route   GET /api/calendar/:id
// @access  Private
export const getTaskById = async (req, res) => {
  try {
    const task = await CalendarTask.findById(req.params.id);

    if (task) {
      if (task.userId.toString() !== req.user._id.toString()) {
        return res.status(401).json({ message: "Not authorized" });
      }
      res.status(200).json(task);
    } else {
      res.status(404).json({ message: "Task not found" });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update/reschedule a task
// @route   PUT /api/calendar/:id
// @access  Private
export const updateTask = async (req, res) => {
  try {
    const task = await CalendarTask.findById(req.params.id);

    if (task) {
      if (task.userId.toString() !== req.user._id.toString()) {
        return res.status(401).json({ message: "Not authorized" });
      }

      task.title = req.body.title || task.title;
      task.description = req.body.description !== undefined ? req.body.description : task.description;
      task.date = req.body.date || task.date;
      task.startTime = req.body.startTime || task.startTime;
      task.endTime = req.body.endTime || task.endTime;
      task.subjectModule = req.body.subjectModule !== undefined ? req.body.subjectModule : task.subjectModule;
      task.priority = req.body.priority || task.priority;
      task.status = req.body.status || task.status;
      task.estimatedHours = req.body.estimatedHours !== undefined ? req.body.estimatedHours : task.estimatedHours;

      const updatedTask = await task.save();
      res.status(200).json(updatedTask);
    } else {
      res.status(404).json({ message: "Task not found" });
    }
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Delete a task
// @route   DELETE /api/calendar/:id
// @access  Private
export const deleteTask = async (req, res) => {
  try {
    const task = await CalendarTask.findById(req.params.id);

    if (task) {
      if (task.userId.toString() !== req.user._id.toString()) {
        return res.status(401).json({ message: "Not authorized" });
      }
      await CalendarTask.deleteOne({ _id: task._id });
      res.status(200).json({ message: "Task removed" });
    } else {
      res.status(404).json({ message: "Task not found" });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
