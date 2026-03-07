import { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Pencil,
  Plus,
  Calendar as CalendarIcon,
  X,
} from "lucide-react";
import {
  formatTaskTime,
  getTypeColor,
  getTypeWeight,
  isDuplicateTask,
  loadStudyTasks,
  saveStudyTasks,
  toDateKey,
} from "../utils/studyTasks";

const taskTypes = ["deadline", "lab", "meeting", "exam"];

const getTodayDateKey = () => toDateKey(new Date());

const getDefaultFormData = (dateValue) => ({
  title: "",
  date: toDateKey(dateValue),
  time: "",
  type: "deadline",
  status: "Pending",
});

const isValidTime = (time) => /^([01]\d|2[0-3]):([0-5]\d)$/.test(time);

const Calendar = () => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [tasks, setTasks] = useState(() => loadStudyTasks());
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editingTaskId, setEditingTaskId] = useState(null);
  const [formData, setFormData] = useState(getDefaultFormData(new Date()));
  const [errors, setErrors] = useState({});
  const [formBannerError, setFormBannerError] = useState("");

  useEffect(() => {
    const onStorageUpdate = (event) => {
      if (event.key === "study_calendar_tasks") {
        setTasks(loadStudyTasks());
      }
    };

    window.addEventListener("storage", onStorageUpdate);
    return () => window.removeEventListener("storage", onStorageUpdate);
  }, []);

  const tasksByDate = useMemo(() => {
    return tasks.reduce((accumulator, task) => {
      const key = task.date;
      if (!accumulator[key]) {
        accumulator[key] = [];
      }

      accumulator[key].push(task);
      return accumulator;
    }, {});
  }, [tasks]);

  // Helper: Get days in month
  const getDaysInMonth = (year, month) => {
    return new Date(year, month + 1, 0).getDate();
  };

  // Helper: Get day of week for the 1st of the month (0=Sun, 1=Mon...)
  const getFirstDayOfMonth = (year, month) => {
    return new Date(year, month, 1).getDay();
  };

  // Handlers for Navigation
  const prevMonth = () => {
    setCurrentDate(
      new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1),
    );
  };

  const resetFormState = (dateValue = selectedDate) => {
    setErrors({});
    setFormBannerError("");
    setFormData(getDefaultFormData(dateValue));
  };

  const openAddModal = (dateValue = selectedDate) => {
    resetFormState(dateValue);
    setIsEditOpen(false);
    setEditingTaskId(null);
    setIsAddOpen(true);
  };

  const closeAddModal = () => {
    setIsAddOpen(false);
    resetFormState(selectedDate);
  };

  const openEditModal = (task) => {
    setErrors({});
    setFormBannerError("");
    setIsAddOpen(false);
    setEditingTaskId(task.id);
    setFormData({
      title: task.title,
      date: task.date,
      time: task.time || "",
      type: task.type,
      status: task.status,
    });
    setIsEditOpen(true);
  };

  const closeEditModal = () => {
    setIsEditOpen(false);
    setEditingTaskId(null);
    resetFormState(selectedDate);
  };

  const validateForm = (mode) => {
    const nextErrors = {};

    if (!formData.title.trim()) {
      nextErrors.title = "Task title is required.";
    }

    if (!formData.date || Number.isNaN(new Date(formData.date).getTime())) {
      nextErrors.date = "A valid due date is required.";
    }

    if (!formData.type) {
      nextErrors.type = "Please select a task type.";
    }

    if (formData.time && !isValidTime(formData.time)) {
      nextErrors.time = "Please provide a valid time.";
    }

    if (
      !nextErrors.title &&
      !nextErrors.date &&
      !nextErrors.type &&
      isDuplicateTask(tasks, formData, mode === "edit" ? editingTaskId : undefined)
    ) {
      nextErrors.duplicate = "Duplicate task detected for same title, date, and time.";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const persistTasks = (nextTasks) => {
    setTasks(nextTasks);
    saveStudyTasks(nextTasks);
  };

  const handleCreateTask = () => {
    if (!validateForm("create")) return;

    const now = new Date().toISOString();
    const newTask = {
      id: `t-${Date.now()}`,
      title: formData.title.trim(),
      date: formData.date,
      time: formData.time,
      type: formData.type,
      status: "Pending",
      weight: getTypeWeight(formData.type),
      color: getTypeColor(formData.type),
      createdAt: now,
      updatedAt: now,
    };

    persistTasks([...tasks, newTask]);
    setSelectedDate(new Date(newTask.date));
    setCurrentDate(new Date(newTask.date));
    closeAddModal();
  };

  const handleUpdateTask = () => {
    if (!validateForm("edit")) return;

    const originalTask = tasks.find((task) => task.id === editingTaskId);
    if (!originalTask) {
      setFormBannerError("Task not found. Please retry.");
      return;
    }

    const todayKey = getTodayDateKey();
    const dateChanged = originalTask.date !== formData.date;

    if (
      dateChanged &&
      formData.date < todayKey &&
      formData.status !== "Completed"
    ) {
      setFormBannerError("Cannot move incomplete task to past date.");
      return;
    }

    if (
      originalTask.status === "Completed" &&
      dateChanged &&
      formData.status === "Completed"
    ) {
      setFormBannerError(
        "Completed tasks cannot be rescheduled unless status is reverted first.",
      );
      return;
    }

    const now = new Date().toISOString();
    const nextTasks = tasks.map((task) => {
      if (task.id !== editingTaskId) return task;

      return {
        ...task,
        title: formData.title.trim(),
        date: formData.date,
        time: formData.time,
        type: formData.type,
        status: formData.status,
        weight: getTypeWeight(formData.type),
        color: getTypeColor(formData.type),
        updatedAt: now,
      };
    });

    persistTasks(nextTasks);
    setSelectedDate(new Date(formData.date));
    setCurrentDate(new Date(formData.date));
    closeEditModal();
  };

  const onFormChange = (key, value) => {
    setFormData((previous) => ({ ...previous, [key]: value }));
    setErrors((previous) => ({ ...previous, [key]: undefined, duplicate: undefined }));
    setFormBannerError("");
  };

  const nextMonth = () => {
    setCurrentDate(
      new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1),
    );
  };

  const handleDateClick = (day) => {
    const newDate = new Date(
      currentDate.getFullYear(),
      currentDate.getMonth(),
      day,
    );
    setSelectedDate(newDate);
  };

  // Generate Calendar Grid
  const renderCalendarDays = () => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    const daysInMonth = getDaysInMonth(year, month);
    const firstDay = getFirstDayOfMonth(year, month);

    const days = [];

    // Empty slots for previous month
    for (let i = 0; i < firstDay; i++) {
      days.push(
        <div
          key={`empty-${i}`}
          className="h-24 bg-gray-50/50 border border-gray-100"
        ></div>,
      );
    }

    // Actual Days
    for (let day = 1; day <= daysInMonth; day++) {
      const dateObj = new Date(year, month, day);
      const isToday = new Date().toDateString() === dateObj.toDateString();
      const isSelected = selectedDate.toDateString() === dateObj.toDateString();

      // Find tasks for this day
      const dayTasks = tasksByDate[toDateKey(dateObj)] || [];

      days.push(
        <div
          key={day}
          onClick={() => handleDateClick(day)}
          className={`h-24 border border-gray-100 p-2 cursor-pointer transition relative group
            ${isSelected ? "bg-indigo-50 border-indigo-200" : "hover:bg-gray-50 bg-white"}
          `}
        >
          <div className="flex justify-between items-start">
            <span
              className={`
              text-sm font-semibold w-7 h-7 flex items-center justify-center rounded-full
              ${isToday ? "bg-indigo-600 text-white" : "text-gray-700"}
            `}
            >
              {day}
            </span>
            {dayTasks.length > 0 && (
              <span className="text-[10px] font-bold text-gray-400 bg-gray-100 px-1.5 rounded-md">
                {dayTasks.length}
              </span>
            )}
          </div>

          {/* Task Dots */}
          <div className="mt-2 space-y-1">
            {dayTasks.slice(0, 2).map((task) => (
              <div key={task.id} className="flex items-center gap-1">
                <div className={`w-2 h-2 rounded-full ${task.color}`}></div>
                <span className="text-[10px] text-gray-500 truncate hidden sm:block">
                  {task.title}
                </span>
              </div>
            ))}
          </div>
        </div>,
      );
    }

    return days;
  };

  // Get tasks for selected date side panel
  const selectedTasks = tasksByDate[toDateKey(selectedDate)] || [];

  const renderTaskModal = (mode) => {
    const isEditMode = mode === "edit";

    return (
      <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
        <div className="w-full max-w-lg bg-white rounded-2xl border border-gray-200 shadow-xl">
          <div className="p-5 border-b border-gray-100 flex justify-between items-center">
            <h3 className="text-lg font-bold text-gray-800">
              {isEditMode ? "Edit / Reschedule Task" : "Add Task"}
            </h3>
            <button
              onClick={isEditMode ? closeEditModal : closeAddModal}
              className="text-gray-500 hover:text-gray-700"
            >
              <X size={18} />
            </button>
          </div>

          <div className="p-5 space-y-4">
            {formBannerError && (
              <div className="flex items-center gap-2 text-sm text-red-600 bg-red-50 border border-red-100 rounded-lg p-3">
                <AlertCircle size={16} /> {formBannerError}
              </div>
            )}
            {errors.duplicate && (
              <div className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-lg p-3">
                {errors.duplicate}
              </div>
            )}

            <div>
              <label className="text-sm font-semibold text-gray-700">Task Title</label>
              <input
                type="text"
                value={formData.title}
                onChange={(event) => onFormChange("title", event.target.value)}
                className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-200"
                placeholder="Enter task title"
              />
              {errors.title && <p className="text-xs text-red-600 mt-1">{errors.title}</p>}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-semibold text-gray-700">Due Date</label>
                <input
                  type="date"
                  value={formData.date}
                  onChange={(event) => onFormChange("date", event.target.value)}
                  className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-200"
                />
                {errors.date && <p className="text-xs text-red-600 mt-1">{errors.date}</p>}
              </div>

              <div>
                <label className="text-sm font-semibold text-gray-700">Time</label>
                <input
                  type="time"
                  value={formData.time}
                  onChange={(event) => onFormChange("time", event.target.value)}
                  className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-200"
                />
                {errors.time && <p className="text-xs text-red-600 mt-1">{errors.time}</p>}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-semibold text-gray-700">Task Type</label>
                <select
                  value={formData.type}
                  onChange={(event) => onFormChange("type", event.target.value)}
                  className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 capitalize focus:outline-none focus:ring-2 focus:ring-indigo-200"
                >
                  {taskTypes.map((type) => (
                    <option value={type} key={type} className="capitalize">
                      {type}
                    </option>
                  ))}
                </select>
                {errors.type && <p className="text-xs text-red-600 mt-1">{errors.type}</p>}
              </div>

              {isEditMode && (
                <div>
                  <label className="text-sm font-semibold text-gray-700">Status</label>
                  <select
                    value={formData.status}
                    onChange={(event) => onFormChange("status", event.target.value)}
                    className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-200"
                  >
                    <option value="Pending">Pending</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>
              )}
            </div>
          </div>

          <div className="p-5 border-t border-gray-100 flex justify-end gap-2">
            <button
              onClick={isEditMode ? closeEditModal : closeAddModal}
              className="px-4 py-2 rounded-lg border border-gray-300 text-gray-700 font-semibold hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              onClick={isEditMode ? handleUpdateTask : handleCreateTask}
              className="px-4 py-2 rounded-lg bg-indigo-600 text-white font-semibold hover:bg-indigo-700"
            >
              {isEditMode ? "Save Changes" : "Create Task"}
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="flex flex-col lg:flex-row h-[calc(100vh-100px)] gap-6">
      {/* --- LEFT: CALENDAR GRID --- */}
      <div className="flex-1 bg-white rounded-2xl shadow-sm border border-gray-200 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="p-4 flex justify-between items-center border-b border-gray-200">
          <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
            <CalendarIcon className="text-indigo-600" />
            {currentDate.toLocaleDateString("en-US", {
              month: "long",
              year: "numeric",
            })}
          </h2>
          <div className="flex items-center gap-2">
            <button
              onClick={prevMonth}
              className="p-2 hover:bg-gray-100 rounded-lg text-gray-600"
            >
              <ChevronLeft size={20} />
            </button>
            <button
              onClick={() => {
                const today = new Date();
                setCurrentDate(today);
                setSelectedDate(today);
              }}
              className="text-sm font-semibold text-indigo-600 hover:bg-indigo-50 px-3 py-1.5 rounded-lg transition"
            >
              Today
            </button>
            <button
              onClick={nextMonth}
              className="p-2 hover:bg-gray-100 rounded-lg text-gray-600"
            >
              <ChevronRight size={20} />
            </button>
          </div>
        </div>

        {/* Days Header */}
        <div className="grid grid-cols-7 bg-gray-50 border-b border-gray-200">
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
            <div
              key={day}
              className="py-2 text-center text-xs font-semibold text-gray-500 uppercase tracking-wider"
            >
              {day}
            </div>
          ))}
        </div>

        {/* Calendar Grid */}
        <div className="grid grid-cols-7 flex-1 overflow-y-auto">
          {renderCalendarDays()}
        </div>
      </div>

      {/* --- RIGHT: SIDE PANEL (SELECTED DATE) --- */}
      <div className="w-full lg:w-80 bg-white rounded-2xl shadow-sm border border-gray-200 flex flex-col">
        <div className="p-6 border-b border-gray-100 bg-indigo-50/50 rounded-t-2xl">
          <h3 className="text-lg font-bold text-gray-800">
            {selectedDate.toLocaleDateString("en-US", {
              weekday: "long",
              month: "short",
              day: "numeric",
            })}
          </h3>
          <p className="text-gray-500 text-sm">
            {selectedTasks.length} events scheduled
          </p>
        </div>

        <div className="flex-1 p-4 overflow-y-auto space-y-3">
          {selectedTasks.length > 0 ? (
            selectedTasks.map((task) => (
              <div
                key={task.id}
                className="p-3 bg-white border border-gray-100 rounded-xl shadow-sm hover:shadow-md transition group"
              >
                <div className="flex justify-between items-start mb-1">
                  <div
                    className={`px-2 py-0.5 rounded text-[10px] font-bold text-white ${task.color}`}
                  >
                    {task.type.toUpperCase()}
                  </div>
                  <button
                    className="text-gray-300 hover:text-gray-600"
                    onClick={() => openEditModal(task)}
                  >
                    <Pencil size={14} />
                  </button>
                </div>
                <h4 className="font-semibold text-gray-800">{task.title}</h4>
                <div className="flex items-center gap-1 text-gray-400 text-xs mt-2">
                  <Clock size={12} /> {formatTaskTime(task.time)}
                </div>
                {task.status === "Completed" && (
                  <div className="mt-2 inline-flex items-center gap-1 text-[10px] text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full font-semibold">
                    <Check size={10} /> Completed
                  </div>
                )}
              </div>
            ))
          ) : (
            <div className="text-center py-10 text-gray-400">
              <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <CalendarIcon size={20} />
              </div>
              <p>No events for this day.</p>
              <button
                onClick={() => openAddModal(selectedDate)}
                className="mt-4 text-indigo-600 font-semibold text-sm hover:underline"
              >
                + Add Event
              </button>
            </div>
          )}
        </div>

        <div className="p-4 border-t border-gray-100">
          <button
            onClick={() => openAddModal(selectedDate)}
            className="w-full py-3 bg-indigo-600 text-white rounded-xl font-semibold shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition flex items-center justify-center gap-2"
          >
            <Plus size={20} /> Add New Task
          </button>
        </div>
      </div>

      {isAddOpen && renderTaskModal("create")}
      {isEditOpen && renderTaskModal("edit")}
    </div>
  );
};

export default Calendar;
