import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../utils/api";
import { ArrowLeft, Clock, AlertCircle, CheckCircle, Flame } from "lucide-react";

const WhatToDo = () => {
  const [topSubtasks, setTopSubtasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const getSubtaskScore = (st) => {
    let base = st.difficultyLevel === "High" ? 70 : st.difficultyLevel === "Medium" ? 40 : 15;
    let score = Math.min(base + (st.estimatedHours || 0) * 3, 99);
    let band = score >= 70 ? "Critical" : score >= 40 ? "High" : score >= 20 ? "Medium" : "Low";
    return { score, band };
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        // Fetch all assignments
        const assignmentsRes = await api.get("/assignments");
        const assignments = assignmentsRes.data || [];
        
        // Filter for "Active" (in progress) and "Overdue"
        const pending = assignments.filter(
          (a) => a.status === "Active" || a.status === "Overdue"
        );

        let highestPrioritySubtasks = [];

        // For each pending assignment, fetch its subtasks
        await Promise.all(
          pending.map(async (assignment) => {
            try {
              const res = await api.get(`/priority/${assignment._id}`);
              const subtasks = (res.data.subtasks || []).filter(st => !st.completed);
              
              if (subtasks.length > 0) {
                // Find highest priority subtask for this assignment
                let maxSubtask = null;
                let maxScore = -1;
                let maxBand = "Low";

                subtasks.forEach(st => {
                  const { score, band } = getSubtaskScore(st);
                  if (score > maxScore) {
                    maxScore = score;
                    maxSubtask = st;
                    maxBand = band;
                  }
                });

                if (maxSubtask) {
                  highestPrioritySubtasks.push({
                    assignmentId: assignment._id,
                    assignmentTitle: assignment.title,
                    course: assignment.course,
                    assignmentDeadline: assignment.deadline,
                    subtask: maxSubtask,
                    score: maxScore,
                    band: maxBand
                  });
                }
              }
            } catch (err) {
              console.error(`Failed to fetch subtasks for ${assignment._id}`, err);
            }
          })
        );

        // Sort descending by score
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
        <p className="text-slate-500 font-medium animate-pulse">Analyzing priorities...</p>
      </div>
    );
  }

  if (topSubtasks.length === 0) {
    return (
      <div className="w-full space-y-8 pb-8">
        <button
          onClick={() => navigate("/dashboard")}
          className="flex items-center text-slate-500 hover:text-indigo-600 transition-colors font-medium mb-6"
        >
          <ArrowLeft size={16} className="mr-2" /> Back to Dashboard
        </button>
        <div className="bg-white rounded-3xl p-10 text-center shadow-sm">
          <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle size={40} className="text-slate-300" />
          </div>
          <h2 className="text-2xl font-bold text-slate-700">All caught up!</h2>
          <p className="text-slate-500 mt-2">You don't have any pending or overdue subtasks right now.</p>
        </div>
      </div>
    );
  }

  const overallHighest = topSubtasks[0];
  const remainingSubtasks = topSubtasks.slice(1);

  const getBadgeColor = (band) => {
    switch (band) {
      case "Critical": return "bg-red-500 text-white shadow-red-200";
      case "High": return "bg-orange-500 text-white shadow-orange-200";
      case "Medium": return "bg-yellow-500 text-white shadow-yellow-200";
      default: return "bg-green-500 text-white shadow-green-200";
    }
  };

  const getBandBackground = (band) => {
    switch (band) {
      case "Critical": return "bg-red-50 hover:bg-red-100 border-red-100";
      case "High": return "bg-orange-50 hover:bg-orange-100 border-orange-100";
      case "Medium": return "bg-yellow-50 hover:bg-yellow-100 border-yellow-100";
      default: return "bg-green-50 hover:bg-green-100 border-green-100";
    }
  };

  return (
    <div className="w-full space-y-8 pb-10">
      {/* Header */}
      <div className="flex items-center gap-4 mb-4">
        <button
          onClick={() => navigate("/dashboard")}
          className="flex items-center text-slate-500 hover:text-indigo-600 transition-colors font-medium p-2 rounded-lg hover:bg-slate-100"
        >
          <ArrowLeft size={20} />
        </button>
        <div>
          <h1 className="text-3xl font-extrabold text-slate-800 flex items-center gap-3">
            What Should I Do Now? <Flame className="text-orange-500 fill-orange-500" />
          </h1>
          <p className="text-slate-500 mt-1">Here is your most critical subtask right now.</p>
        </div>
      </div>

      {/* #1 Overall Priority Section */}
      <div className="relative overflow-hidden bg-gradient-to-br from-indigo-600 via-indigo-700 to-indigo-900 rounded-[2rem] p-8 md:p-12 text-white shadow-xl shadow-indigo-200 group">
        <div className="absolute top-0 right-0 -mt-20 -mr-20 w-80 h-80 bg-white/10 blur-3xl rounded-full pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 -mb-20 -ml-20 w-64 h-64 bg-cyan-500/20 blur-3xl rounded-full pointer-events-none"></div>
        
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-6">
            <span className="bg-red-500 text-white font-black px-4 py-1.5 rounded-full text-sm uppercase tracking-widest shadow-lg shadow-red-500/30 flex items-center gap-2">
              <AlertCircle size={16} /> Absolute Top Priority
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
            {/* The Subtask Details */}
            <div className="md:col-span-8 space-y-4">
              <h2 className="text-4xl md:text-5xl font-black leading-tight tracking-tight">
                {overallHighest.subtask.title}
              </h2>
              <div className="flex flex-wrap items-center gap-4 mt-4 text-indigo-100 bg-white/10 p-4 rounded-2xl w-fit backdrop-blur-sm border border-white/10">
                <span className="font-semibold text-lg flex items-center gap-2">
                  <span>From Assignment:</span> <span className="text-white bg-white/20 px-3 py-1 rounded-lg">{overallHighest.assignmentTitle}</span>
                </span>
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-300"></span>
                <span className="font-semibold px-2 py-1 bg-white/10 rounded-lg">{overallHighest.course}</span>
              </div>
            </div>

            {/* Score & Meta */}
            <div className="md:col-span-4 flex flex-col items-start md:items-end space-y-4 md:border-l md:border-white/20 md:pl-8">
              <div className="text-center bg-white/10 p-6 rounded-3xl backdrop-blur-sm border border-white/20 shadow-lg min-w-[200px]">
                <p className="text-indigo-200 text-sm font-bold uppercase tracking-wider mb-2">Priority Score</p>
                <div className={`text-6xl font-black ${overallHighest.band === 'Critical' ? 'text-red-400' : overallHighest.band === 'High' ? 'text-orange-400' : overallHighest.band === 'Medium' ? 'text-yellow-400' : 'text-green-400'} drop-shadow-md`}>
                  {overallHighest.score}
                </div>
                <div className="mt-3 flex justify-center">
                  <span className={`text-xs font-bold px-3 py-1 rounded-full bg-white/20 uppercase tracking-widest`}>
                    {overallHighest.subtask.difficultyLevel} Difficulty
                  </span>
                </div>
              </div>

              <div className="bg-white/10 p-4 rounded-2xl w-full flex justify-between items-center backdrop-blur-sm border border-white/10">
                <div className="flex items-center gap-2">
                  <Clock size={16} className="text-indigo-200" />
                  <span className="text-indigo-100 font-medium text-sm">Est. Time</span>
                </div>
                <span className="font-bold text-lg">{overallHighest.subtask.estimatedHours}h</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Remaining Tasks */}
      {remainingSubtasks.length > 0 && (
        <div className="mt-12">
          <h3 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
            Other Top Priorities <span className="bg-slate-100 text-slate-500 py-0.5 px-2.5 rounded-full text-sm">{remainingSubtasks.length}</span>
          </h3>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {remainingSubtasks.map((item, index) => (
              <div 
                key={`${item.assignmentId}-${item.subtask._id || index}`}
                className={`p-6 rounded-2xl border transition-all duration-300 hover:shadow-md cursor-pointer ${getBandBackground(item.band)} group flex gap-5`}
                onClick={() => navigate(`/assignments/${item.assignmentId}`)}
              >
                <div className={`w-14 h-14 shrink-0 rounded-2xl flex items-center justify-center font-black text-xl shadow-lg ${getBadgeColor(item.band)}`}>
                  {item.score}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-start mb-1">
                    <h4 className="font-bold text-slate-800 text-lg line-clamp-1 group-hover:text-indigo-700 transition-colors">
                      {item.subtask.title}
                    </h4>
                  </div>
                  <p className="text-sm font-semibold text-slate-600 mb-2 truncate bg-white/60 inline-flex px-2 py-0.5 rounded-md border border-slate-200/50">
                    <span className="text-slate-400 mr-1 text-xs">Asgmt:</span> {item.assignmentTitle}
                  </p>
                  <div className="flex items-center gap-3 text-xs font-semibold text-slate-500 mt-2">
                    <span className="flex items-center gap-1 bg-white/80 px-2 py-1 rounded-md">
                      <Clock size={12} className="text-slate-400" /> {item.subtask.estimatedHours}h
                    </span>
                    <span className="bg-white/80 px-2 py-1 rounded-md">
                      {item.subtask.difficultyLevel} Level
                    </span>
                    <span className={`px-2 py-1 rounded-md text-[10px] uppercase tracking-wider ${
                      item.band === "Critical" ? "text-red-700 bg-red-100" : 
                      item.band === "High" ? "text-orange-700 bg-orange-100" : 
                      item.band === "Medium" ? "text-yellow-700 bg-yellow-100" : "text-green-700 bg-green-100"
                    }`}>
                      {item.band}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default WhatToDo;
