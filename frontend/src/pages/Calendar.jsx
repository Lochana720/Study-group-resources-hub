import { useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  Plus,
  MoreVertical,
  Calendar as CalendarIcon,
} from "lucide-react";

const Calendar = () => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());

  // Mock Data: Tasks with due dates
  const tasks = [
    {
      id: 1,
      title: "ITPM Proposal",
      date: new Date(2026, 1, 15),
      type: "deadline",
      color: "bg-red-500",
    }, // Feb 15
    {
      id: 2,
      title: "Web Dev Lab",
      date: new Date(2026, 1, 18),
      type: "lab",
      color: "bg-blue-500",
    }, // Feb 18
    {
      id: 3,
      title: "Study Group",
      date: new Date(2026, 1, 20),
      type: "meeting",
      color: "bg-green-500",
    }, // Feb 20
    {
      id: 4,
      title: "Java Quiz",
      date: new Date(2026, 2, 5),
      type: "exam",
      color: "bg-purple-500",
    }, // Mar 5
  ];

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
      const dayTasks = tasks.filter(
        (t) => t.date.toDateString() === dateObj.toDateString(),
      );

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
            {dayTasks.map((task, i) => (
              <div key={i} className="flex items-center gap-1">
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
  const selectedTasks = tasks.filter(
    (t) => t.date.toDateString() === selectedDate.toDateString(),
  );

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
              onClick={() => setCurrentDate(new Date())}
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
                    className={`px-2 py-0.5 rounded text-[10px] font-bold text-white ${task.color.replace("bg-", "bg-")}`}
                  >
                    {task.type.toUpperCase()}
                  </div>
                  <button className="text-gray-300 hover:text-gray-600">
                    <MoreVertical size={16} />
                  </button>
                </div>
                <h4 className="font-semibold text-gray-800">{task.title}</h4>
                <div className="flex items-center gap-1 text-gray-400 text-xs mt-2">
                  <Clock size={12} /> 10:00 AM (Mock Time)
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-10 text-gray-400">
              <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <CalendarIcon size={20} />
              </div>
              <p>No events for this day.</p>
              <button className="mt-4 text-indigo-600 font-semibold text-sm hover:underline">
                + Add Event
              </button>
            </div>
          )}
        </div>

        <div className="p-4 border-t border-gray-100">
          <button className="w-full py-3 bg-indigo-600 text-white rounded-xl font-semibold shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition flex items-center justify-center gap-2">
            <Plus size={20} /> Add New Task
          </button>
        </div>
      </div>
    </div>
  );
};

export default Calendar;
