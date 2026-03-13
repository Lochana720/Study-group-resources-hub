import { useEffect, useMemo, useState } from "react";
import {
  Flame,
  AlertCircle,
  ArrowUp,
  CheckCircle,
  Clock,
  Filter,
} from "lucide-react";
import { loadStudyTasks, toDateKey } from "../utils/studyTasks";

const CRITICAL_DAILY_THRESHOLD = 2;

const getDaysRemaining = (dateText) => {
  const now = new Date();
  const taskDate = new Date(`${dateText}T23:59:59`);

  const diffMs = taskDate.getTime() - now.getTime();
  return Math.max(0, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
};

const getBandFromScore = (score) => {
  if (score >= 90) return "Critical";
  if (score >= 65) return "High";
  if (score >= 40) return "Medium";
  return "Low";
};

const scoreTask = (task) => {
  const daysRemaining = getDaysRemaining(task.date);
  const urgencyScore = Math.max(0, 30 - daysRemaining) * 3;
  const impactScore = Number(task.weight || 10) * 2;
  const score = Math.min(100, urgencyScore + impactScore);

  return {
    ...task,
    daysRemaining,
    score,
    band: getBandFromScore(score),
  };
};

const PriorityTracking = () => {
  const [tasks, setTasks] = useState(() => loadStudyTasks());
  const [activeFilter, setActiveFilter] = useState("All");

  useEffect(() => {
    const onStorageUpdate = (event) => {
      if (event.key === "study_calendar_tasks") {
        setTasks(loadStudyTasks());
      }
    };

    window.addEventListener("storage", onStorageUpdate);
    return () => window.removeEventListener("storage", onStorageUpdate);
  }, []);

  const scoredTasks = useMemo(() => {
    return [...tasks]
      .filter((task) => task.status !== "Completed")
      .map(scoreTask)
      .sort((a, b) => b.score - a.score);
  }, [tasks]);

  const visibleTasks = useMemo(() => {
    if (activeFilter === "All") return scoredTasks;
    return scoredTasks.filter((task) => task.band === activeFilter);
  }, [scoredTasks, activeFilter]);

  const criticalCountsByDay = useMemo(() => {
    return scoredTasks
      .filter((task) => task.band === "Critical")
      .reduce((accumulator, task) => {
        const key = task.date;
        accumulator[key] = (accumulator[key] || 0) + 1;
        return accumulator;
      }, {});
  }, [scoredTasks]);

  const overloadDays = Object.entries(criticalCountsByDay)
    .filter(([, count]) => count > CRITICAL_DAILY_THRESHOLD)
    .map(([date, count]) => ({ date, count }));

  const averageScore =
    scoredTasks.length > 0
      ? Math.round(
          scoredTasks.reduce((total, task) => total + task.score, 0) /
            scoredTasks.length,
        )
      : 0;

  const filterOptions = ["All", "Critical", "High", "Medium", "Low"];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      
      {/* --- LEFT: SMART PRIORITY LIST --- */}
      <div className="lg:col-span-2 space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
              Smart Priority <Flame className="text-orange-500 fill-orange-500" />
            </h1>
            <p className="text-gray-500">Tasks automatically sorted by urgency and impact.</p>
          </div>
          <div className="flex items-center gap-2">
            <Filter size={16} className="text-gray-400" />
            <select
              value={activeFilter}
              onChange={(event) => setActiveFilter(event.target.value)}
              className="text-sm font-semibold text-gray-600 bg-white border border-gray-300 px-3 py-2 rounded-lg hover:bg-gray-50"
            >
              {filterOptions.map((option) => (
                <option value={option} key={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>
        </div>

        {overloadDays.length > 0 && (
          <div className="bg-amber-50 border border-amber-200 text-amber-800 rounded-xl p-4 text-sm">
            <div className="font-semibold flex items-center gap-2">
              <AlertCircle size={16} /> Workload overload warning
            </div>
            <p className="mt-1">
              Critical tasks exceed the daily threshold on {overloadDays[0].date} ({overloadDays[0].count} tasks). Consider rescheduling.
            </p>
          </div>
        )}

        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
          {/* Table Header */}
          <div className="grid grid-cols-12 gap-4 p-4 border-b border-gray-200 bg-gray-50 text-xs font-bold text-gray-500 uppercase tracking-wider">
            <div className="col-span-1 text-center">Score</div>
            <div className="col-span-6">Task Name</div>
            <div className="col-span-3">Due Date</div>
            <div className="col-span-2 text-center">Impact</div>
          </div>

          {/* Task Rows */}
          {visibleTasks.length > 0 ? (
            visibleTasks.map((task, index) => (
            <div key={task.id} className="grid grid-cols-12 gap-4 p-4 border-b border-gray-100 items-center hover:bg-gray-50 transition group">
              
              {/* Score Badge */}
              <div className="col-span-1 flex justify-center">
                <div className={`
                  w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm
                  ${index === 0 ? "bg-red-100 text-red-600" : "bg-gray-100 text-gray-600"}
                `}>
                  {task.score}
                </div>
              </div>

              {/* Task Details */}
              <div className="col-span-6">
                <h3 className="font-semibold text-gray-800">{task.title}</h3>
                {index === 0 && (
                  <span className="text-[10px] bg-red-50 text-red-600 px-2 py-0.5 rounded flex items-center gap-1 w-fit mt-1">
                    <AlertCircle size={10} /> Most Urgent
                  </span>
                )}
                <p className="text-xs text-gray-500 mt-1">
                  Due on {task.date}
                </p>
              </div>

              {/* Due Date */}
              <div className="col-span-3 text-sm text-gray-500 flex items-center gap-2">
                <Clock size={14} className={task.daysRemaining <= 2 ? "text-red-500" : "text-gray-400"} />
                <span className={task.daysRemaining <= 2 ? "font-bold text-red-500" : ""}>
                  {task.daysRemaining} Days left
                </span>
              </div>

              {/* Weight/Impact */}
              <div className="col-span-2 flex justify-center">
                <span className={`text-xs font-bold px-2 py-1 rounded-full ${
                  task.weight > 20 ? "bg-purple-100 text-purple-700" : "bg-blue-50 text-blue-600"
                }`}>
                  {task.weight}%
                </span>
              </div>

            </div>
            ))
          ) : (
            <div className="p-6 text-sm text-gray-500">No tasks found for selected filter.</div>
          )}
        </div>
      </div>

      {/* --- RIGHT: ANALYTICS & BURNDOWN --- */}
      <div className="space-y-6">
        
        {/* Burndown Chart Widget */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200">
          <h3 className="font-bold text-gray-800 mb-2">Burndown Chart</h3>
          <p className="text-xs text-gray-500 mb-6">Estimated vs Actual Completion</p>
          
          {/* Simulated Chart using CSS Grid/Flex */}
          <div className="h-40 flex items-end gap-2 relative border-b border-l border-gray-300 pb-2 pl-2">
            {/* Y-Axis Lines */}
            <div className="absolute top-0 w-full border-t border-gray-100 border-dashed"></div>
            <div className="absolute top-1/2 w-full border-t border-gray-100 border-dashed"></div>

            {/* Bars */}
            {[80, 65, 55, 40, 30, 15, 5].map((h, i) => (
              <div key={i} className="flex-1 flex flex-col justify-end h-full gap-1 group relative">
                {/* Ideal Line Point */}
                <div className="w-1.5 h-1.5 bg-gray-300 rounded-full absolute -top-[2px] left-1/2 transform -translate-x-1/2 z-10"></div>
                
                {/* Actual Bar */}
                <div 
                  className="bg-indigo-500 w-full rounded-t-sm hover:bg-indigo-600 transition-all cursor-pointer relative"
                  style={{ height: `${h}%` }}
                >
                  <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-gray-800 text-white text-[10px] px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition">
                    {h}pts
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="flex justify-between text-xs text-gray-400 mt-2">
            <span>Day 1</span>
            <span>Day 7</span>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="bg-indigo-600 p-6 rounded-2xl text-white shadow-lg shadow-indigo-200">
          <div className="flex justify-between items-start mb-4">
            <div>
              <p className="text-indigo-200 text-sm font-medium">Velocity</p>
              <h3 className="text-3xl font-bold">{averageScore} pts</h3>
            </div>
            <div className="bg-white/20 p-2 rounded-lg">
              <ArrowUp size={20} className="text-white" />
            </div>
          </div>
          <div className="text-xs text-indigo-100 flex items-center gap-1">
            <CheckCircle size={12} /> {scoredTasks.length} active tasks validated ({toDateKey(new Date())}).
          </div>
        </div>

      </div>

    </div>
  );
};

export default PriorityTracking;