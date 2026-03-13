const STORAGE_KEY = "study_calendar_tasks";

const DEFAULT_TASKS = [
  {
    id: "t-1",
    title: "ITPM Proposal",
    date: "2026-03-15",
    time: "10:00",
    type: "deadline",
    status: "Pending",
    weight: 30,
    color: "bg-red-500",
    createdAt: new Date("2026-03-01T08:00:00").toISOString(),
    updatedAt: new Date("2026-03-01T08:00:00").toISOString(),
  },
  {
    id: "t-2",
    title: "Web Dev Lab",
    date: "2026-03-18",
    time: "14:00",
    type: "lab",
    status: "Pending",
    weight: 20,
    color: "bg-blue-500",
    createdAt: new Date("2026-03-02T09:00:00").toISOString(),
    updatedAt: new Date("2026-03-02T09:00:00").toISOString(),
  },
  {
    id: "t-3",
    title: "Study Group",
    date: "2026-03-20",
    time: "16:00",
    type: "meeting",
    status: "Pending",
    weight: 15,
    color: "bg-green-500",
    createdAt: new Date("2026-03-03T11:00:00").toISOString(),
    updatedAt: new Date("2026-03-03T11:00:00").toISOString(),
  },
  {
    id: "t-4",
    title: "Java Quiz",
    date: "2026-03-25",
    time: "09:00",
    type: "exam",
    status: "Pending",
    weight: 25,
    color: "bg-purple-500",
    createdAt: new Date("2026-03-04T07:30:00").toISOString(),
    updatedAt: new Date("2026-03-04T07:30:00").toISOString(),
  },
];

const TYPE_COLORS = {
  deadline: "bg-red-500",
  lab: "bg-blue-500",
  meeting: "bg-green-500",
  exam: "bg-purple-500",
};

const TYPE_WEIGHTS = {
  deadline: 30,
  lab: 20,
  meeting: 15,
  exam: 25,
};

const normalizeTask = (task) => ({
  ...task,
  status: task.status || "Pending",
  color: task.color || TYPE_COLORS[task.type] || "bg-indigo-500",
  weight: Number(task.weight ?? TYPE_WEIGHTS[task.type] ?? 10),
});

export const getTypeColor = (type) => TYPE_COLORS[type] || "bg-indigo-500";

export const getTypeWeight = (type) => TYPE_WEIGHTS[type] || 10;

export const loadStudyTasks = () => {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_TASKS));
    return DEFAULT_TASKS;
  }

  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_TASKS));
      return DEFAULT_TASKS;
    }

    return parsed.map(normalizeTask);
  } catch {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_TASKS));
    return DEFAULT_TASKS;
  }
};

export const saveStudyTasks = (tasks) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks.map(normalizeTask)));
};

export const isDuplicateTask = (tasks, candidate, excludeTaskId) => {
  return tasks.some(
    (task) =>
      task.id !== excludeTaskId &&
      task.title.trim().toLowerCase() === candidate.title.trim().toLowerCase() &&
      task.date === candidate.date &&
      (task.time || "") === (candidate.time || ""),
  );
};

export const toDateKey = (value) => {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "";

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

export const formatTaskTime = (time) => {
  if (!time) return "No time";
  const [hourText = "", minuteText = ""] = time.split(":");
  const hour = Number(hourText);
  const minute = Number(minuteText);

  if (Number.isNaN(hour) || Number.isNaN(minute)) return "Invalid time";

  const period = hour >= 12 ? "PM" : "AM";
  const hour12 = hour % 12 || 12;
  return `${hour12}:${String(minute).padStart(2, "0")} ${period}`;
};
