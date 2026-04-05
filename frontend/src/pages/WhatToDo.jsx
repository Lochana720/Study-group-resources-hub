import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../utils/api";
import {
  ArrowLeft,
  Clock,
  AlertCircle,
  CheckCircle,
  Flame,
  ArrowRight,
  Lock,
} from "lucide-react";

const WhatToDo = () => {
  const [topSubtasks, setTopSubtasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const getSubtaskScore = (st) => {
    let base =
      st.difficultyLevel === "High"
        ? 70
        : st.difficultyLevel === "Medium"
          ? 40
          : 15;
    let score = Math.min(base + (st.estimatedHours || 0) * 3, 99);
    let band =
      score >= 70
        ? "Critical"
        : score >= 40
          ? "High"
          : score >= 20
            ? "Medium"
            : "Low";
    return { score, band };
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        // Fetch all assignments
        const assignmentsRes = await api.get("/assignments");
        const assignments = assignmentsRes.data || [];

        // Filter for "Active" and "Overdue"
        const pending = assignments.filter(
          (a) => a.status === "Active" || a.status === "Overdue",
        );

        let highestPrioritySubtasks = [];

        await Promise.all(
          pending.map(async (assignment) => {
            try {
              const res = await api.get(`/priority/${assignment._id}`);
              const allSubtasks = res.data.subtasks || [];

              // Tag with original sequence index to determine what comes "before"
              allSubtasks.forEach((st, idx) => {
                st._originalIndex = idx;
              });

              const uncompletedSubtasks = allSubtasks.filter(
                (st) => !st.completed,
              );

              if (uncompletedSubtasks.length > 0) {
                // Find absolute highest priority uncompleted subtask
                let maxSubtask = null;
                let maxScore = -1;
                let maxBand = "Low";

                uncompletedSubtasks.forEach((st) => {
                  const { score, band } = getSubtaskScore(st);
                  if (score > maxScore) {
                    maxScore = score;
                    maxSubtask = st;
                    maxBand = band;
                  }
                });

                if (maxSubtask) {
                  // Find blocking tasks: any uncompleted task that appears BEFORE the priority task in the sequence
                  const blockingTasks = uncompletedSubtasks.filter(
                    (st) => st._originalIndex < maxSubtask._originalIndex,
                  );

                  highestPrioritySubtasks.push({
                    assignmentId: assignment._id,
                    assignmentTitle: assignment.title,
                    course: assignment.course,
                    assignmentDeadline: assignment.deadline,
                    subtask: maxSubtask,
                    score: maxScore,
                    band: maxBand,
                    blockingTasks: blockingTasks,
                  });
                }
              }
            } catch (err) {
              console.error(
                `Failed to fetch subtasks for ${assignment._id}`,
                err,
              );
            }
          }),
        );

        // Sort globally descending by score
        highestPrioritySubtasks.sort((a, b) => b.score - a.score);
        setTopSubtasks(highestPrioritySubtasks);
      } catch (err) {
        console.error("Failed to fetch data", err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <div className="w-10 h-10 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin mb-4"></div>
        <p className="text-slate-500 font-medium animate-pulse">
          Analyzing priorities...
        </p>
      </div>
    );
  }

  if (topSubtasks.length === 0) {
    return (
      <div className="w-full space-y-6 pb-6">
        <button
          onClick={() => navigate("/dashboard")}
          className="flex items-center text-slate-500 hover:text-indigo-600 transition-colors font-medium mb-4"
        >
          <ArrowLeft size={16} className="mr-2" /> Back to Dashboard
        </button>
        <div className="bg-white rounded-2xl p-10 text-center shadow-sm max-w-lg mx-auto">
          <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle size={32} className="text-slate-300" />
          </div>
          <h2 className="text-2xl font-bold text-slate-700">All caught up!</h2>
          <p className="text-slate-500 mt-2">
            You don't have any pending or overdue subtasks right now.
          </p>
        </div>
      </div>
    );
  }

  const overallHighest = topSubtasks[0];
  const remainingSubtasks = topSubtasks.slice(1);

  const getBadgeColor = (band) => {
    switch (band) {
      case "Critical":
        return "bg-red-500 text-white shadow-red-200";
      case "High":
        return "bg-orange-500 text-white shadow-orange-200";
      case "Medium":
        return "bg-yellow-500 text-white shadow-yellow-200";
      default:
        return "bg-green-500 text-white shadow-green-200";
    }
  };

  const getBandBackground = (band) => {
    switch (band) {
      case "Critical":
        return "bg-red-50 hover:bg-red-100 border-red-100";
      case "High":
        return "bg-orange-50 hover:bg-orange-100 border-orange-100";
      case "Medium":
        return "bg-yellow-50 hover:bg-yellow-100 border-yellow-100";
      default:
        return "bg-green-50 hover:bg-green-100 border-green-100";
    }
  };

  return (
    <div className="w-full space-y-8 pb-10 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-4 mb-2">
        {/*
        <button
          onClick={() => navigate("/dashboard")}
          className="flex items-center text-slate-500 hover:text-indigo-600 transition-colors font-medium p-2 rounded-lg hover:bg-slate-100"
        >
          <ArrowLeft size={20} />
        </button>
        */}
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-slate-800 flex items-center gap-3">
            What Should I Do Now?{" "}
            <Flame
              className="text-orange-500 fill-orange-500 drop-shadow-sm"
              size={28}
            />
          </h1>
          <p className="text-slate-500 mt-1 text-sm">
            Your intelligent priority analysis.
          </p>
        </div>
      </div>

      {/* #1 Overall Priority Section */}
      <div className="bg-white border border-slate-200 rounded-3xl p-6 md:p-8 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 relative overflow-hidden group pb-14 sm:pb-8">
        {/* Subtle decorative background stripe */}
        <div className="absolute top-0 right-0 w-64 h-full bg-gradient-to-l from-indigo-50 to-transparent pointer-events-none"></div>

        <div className="relative z-10 grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          {/* Main Info */}
          <div className="md:col-span-8 flex flex-col justify-center">
            <div className="flex items-center gap-2 mb-4">
              <span className="bg-red-100 text-red-700 font-bold px-3 py-1 rounded-md text-xs uppercase tracking-wider flex items-center gap-1.5 border border-red-200">
                <AlertCircle size={14} /> System Top Priority
              </span>
            </div>

            <h2 className="text-3xl md:text-4xl font-bold text-slate-800 leading-tight mb-4">
              {overallHighest.subtask.title}
            </h2>

            <div className="flex flex-wrap items-center gap-3 text-sm font-medium text-slate-600 mb-6">
              <span className="bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-200 text-slate-700">
                <span className="text-slate-400 mr-1">For:</span>{" "}
                {overallHighest.assignmentTitle}
              </span>
              <span className="bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-200 text-slate-700">
                {overallHighest.course}
              </span>
              <span className="flex items-center gap-1.5 bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-200 text-slate-700">
                <Clock size={16} className="text-slate-400" />{" "}
                {overallHighest.subtask.estimatedHours}h
              </span>
              <span className="bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-200 text-slate-700">
                {overallHighest.subtask.difficultyLevel} Level
              </span>
            </div>

            {/* Warning: Blocking Tasks */}
            {overallHighest.blockingTasks &&
              overallHighest.blockingTasks.length > 0 && (
                <div className="mt-2 bg-orange-50 border border-orange-200 rounded-2xl p-5 shadow-sm">
                  <h3 className="text-sm font-bold text-orange-800 flex items-center gap-2 mb-4">
                    <Lock size={16} /> Blocked! You must complete these first:
                  </h3>
                  <div className="space-y-2">
                    {overallHighest.blockingTasks
                      .slice(0, 3)
                      .map((blocker, idx) => (
                        <div
                          key={idx}
                          className="flex items-center justify-between bg-white border border-orange-100 hover:border-orange-300 transition-colors rounded-xl p-3"
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-6 h-6 rounded-md bg-orange-100 text-orange-600 flex items-center justify-center font-bold text-xs">
                              {idx + 1}
                            </div>
                            <span className="font-semibold text-slate-700 text-sm">
                              {blocker.title}
                            </span>
                          </div>
                          <button
                            onClick={() =>
                              navigate(
                                `/assignments/${overallHighest.assignmentId}`,
                              )
                            }
                            className="text-orange-600 hover:text-orange-700 font-medium text-sm flex items-center gap-1"
                          >
                            Action <ArrowRight size={14} />
                          </button>
                        </div>
                      ))}
                    {overallHighest.blockingTasks.length > 3 && (
                      <div className="text-center font-medium text-orange-600 text-xs pt-1">
                        + {overallHighest.blockingTasks.length - 3} more
                        preceding steps
                      </div>
                    )}
                  </div>
                </div>
              )}
          </div>

          {/* Right Side: Score Circle */}
          <div className="md:col-span-4 flex items-center justify-center md:justify-end">
            <div
              className={`w-40 h-40 rounded-full flex flex-col items-center justify-center shadow-lg transform transition-transform hover:scale-105 ${getBadgeColor(overallHighest.band)}`}
            >
              <span className="text-xs uppercase font-bold tracking-widest opacity-80 mb-1">
                Score
              </span>
              <span className="text-6xl font-black leading-none drop-shadow-md">
                {overallHighest.score}
              </span>
              <span className="text-[10px] uppercase font-bold mt-2 bg-white/20 px-2 py-0.5 rounded shadow-sm">
                {overallHighest.band}
              </span>
            </div>
          </div>
        </div>

        {/* Navigation Button */}
        <button
          onClick={() =>
            navigate(`/assignments/${overallHighest.assignmentId}`)
          }
          className="absolute bottom-4 right-4 md:bottom-6 md:right-6 w-12 h-12 bg-slate-50 text-slate-500 border border-slate-200 hover:bg-slate-800 hover:text-white hover:border-slate-800 rounded-2xl flex items-center justify-center transition-all shadow-sm z-20 group-hover:shadow-md"
          title="Navigate to assignment"
        >
          <ArrowRight size={20} />
        </button>
      </div>

      {/* Remaining Tasks */}
      {remainingSubtasks.length > 0 && (
        <div className="mt-10">
          <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
            Other Top Priorities{" "}
            <span className="bg-slate-100 text-slate-500 py-0.5 px-2.5 rounded-full text-xs border border-slate-200">
              {remainingSubtasks.length}
            </span>
          </h3>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {remainingSubtasks.map((item, index) => {
              const isBlocked =
                item.blockingTasks && item.blockingTasks.length > 0;

              return (
                <div
                  key={`${item.assignmentId}-${item.subtask._id || index}`}
                  className={`p-5 rounded-2xl border transition-all duration-300 hover:shadow-md cursor-pointer ${getBandBackground(item.band)} group flex gap-4`}
                  onClick={() => navigate(`/assignments/${item.assignmentId}`)}
                >
                  <div
                    className={`w-14 h-14 shrink-0 rounded-xl flex items-center justify-center font-black text-xl shadow-md ${getBadgeColor(item.band)}`}
                  >
                    {item.score}
                  </div>

                  <div className="flex-1 min-w-0">
                    <h4 className="font-bold text-slate-800 text-base line-clamp-1 group-hover:text-indigo-700 transition-colors mb-1.5">
                      {item.subtask.title}
                    </h4>

                    <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-500 mb-2">
                      <span className="bg-white/70 px-2 py-1 rounded-md border border-black/5">
                        {item.assignmentTitle}
                      </span>
                      <span className="flex items-center gap-1 bg-white/70 px-2 py-1 rounded-md border border-black/5">
                        <Clock size={12} className="text-slate-400" />{" "}
                        {item.subtask.estimatedHours}h
                      </span>
                    </div>

                    {isBlocked && (
                      <div className="inline-flex items-center gap-1.5 text-[11px] font-bold text-orange-700 bg-orange-100/50 px-2 py-1 rounded-md border border-orange-200">
                        <Lock size={10} /> Blocked by{" "}
                        {item.blockingTasks.length} earlier step
                        {item.blockingTasks.length > 1 ? "s" : ""}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default WhatToDo;
