import { useState, useEffect } from "react";
import api from "../utils/api";
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
} from "chart.js";
import { Pie, Bar } from "react-chartjs-2";
import {
  TrendingUp,
  PieChart as PieChartIcon,
  BarChart2,
  Calendar,
  CheckCircle2,
  Clock,
  LayoutDashboard,
  BookOpen,
} from "lucide-react";

ChartJS.register(
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
  Title
);

const Analytics = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        const res = await api.get("/assignments/analytics/summary");
        setStats(res.data);
      } catch (err) {
        console.error("Failed to fetch analytics stats", err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <div className="w-12 h-12 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin mb-4"></div>
        <p className="text-slate-500 font-medium animate-pulse">
          Analyzing your productivity...
        </p>
      </div>
    );
  }

  if (!stats) return <div className="text-center p-10">No data available</div>;

  // Pie Chart Data - Completion Rate
  const completionData = {
    labels: ["Completed", "Pending"],
    datasets: [
      {
        data: [stats.completionRate.completed, stats.completionRate.pending],
        backgroundColor: ["#10b981", "#6366f1"],
        borderColor: ["#059669", "#4f46e5"],
        borderWidth: 1,
      },
    ],
  };

  // Bar Chart Data - Type Breakdown
  const typeLabels = Object.keys(stats.typeBreakdown).filter(l => stats.typeBreakdown[l] > 0);
  const typeData = {
    labels: typeLabels.map(l => l.charAt(0).toUpperCase() + l.slice(1)),
    datasets: [
      {
        label: "Tasks by Category",
        data: typeLabels.map((l) => stats.typeBreakdown[l]),
        backgroundColor: [
          "#6366f1", // indigo
          "#f43f5e", // rose
          "#3b82f6", // blue
          "#a855f7", // purple
          "#f59e0b", // amber
          "#94a3b8", // slate
        ],
        borderColor: "rgba(255, 255, 255, 0.5)",
        borderWidth: 2,
        borderRadius: 8,
      },
    ],
  };

  // Bar Chart Data - Course Breakdown
  const courseLabels = Object.keys(stats.courseBreakdown);
  const courseData = {
    labels: courseLabels,
    datasets: [
      {
        label: "Assignments by Subject",
        data: courseLabels.map((l) => stats.courseBreakdown[l]),
        backgroundColor: "rgba(99, 102, 241, 0.5)",
        borderColor: "rgb(99, 102, 241)",
        borderWidth: 1,
        borderRadius: 8,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "bottom",
        labels: {
          usePointStyle: true,
          padding: 20,
          font: { weight: "600", family: "Inter" },
        },
      },
    },
  };

  const barOptions = {
    ...chartOptions,
    scales: {
      y: { beginAtZero: true, grid: { display: false } },
      x: { grid: { display: false } },
    },
  };

  return (
    <div className="w-full space-y-8 animate-in fade-in duration-500 pb-10">
      {/* HEADER */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight flex items-center gap-3">
            <TrendingUp className="text-indigo-600" size={32} />
            Unified Task Analytics
          </h1>
          <p className="text-slate-500 mt-1 font-medium">
            Visualize your overall productivity across assignments and calendar events.
          </p>
        </div>
      </div>

      {/* QUICK STATS */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm flex items-center gap-4 hover:shadow-md transition-shadow">
          <div className="w-14 h-14 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
            <LayoutDashboard size={28} />
          </div>
          <div>
            <p className="text-sm font-bold text-slate-400 uppercase tracking-wider">Total Actions</p>
            <h3 className="text-2xl font-black text-slate-800">{stats.totalTasks}</h3>
          </div>
        </div>

        <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm flex items-center gap-4 hover:shadow-md transition-shadow">
          <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <CheckCircle2 size={28} />
          </div>
          <div>
            <p className="text-sm font-bold text-slate-400 uppercase tracking-wider">Completed</p>
            <h3 className="text-2xl font-black text-slate-800">{stats.completionRate.completed}</h3>
          </div>
        </div>

        <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm flex items-center gap-4 hover:shadow-md transition-shadow">
          <div className="w-14 h-14 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
            <Calendar size={20} />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Activity (7d)</p>
            <h3 className="text-2xl font-black text-slate-800">{stats.thisWeek.total}</h3>
            <p className="text-[10px] font-bold text-emerald-600">{stats.thisWeek.completed} completed</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm flex items-center gap-4 hover:shadow-md transition-shadow">
          <div className="w-14 h-14 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
            <Clock size={24} />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider"> Activity (30d)</p>
            <h3 className="text-2xl font-black text-slate-800">{stats.thisMonth.total}</h3>
            <p className="text-[10px] font-bold text-emerald-600">{stats.thisMonth.completed} completed</p>
          </div>
        </div>
      </div>

      {/* CHARTS GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Completion Pie Chart */}
        <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <PieChartIcon size={20} />
              </div>
              <h3 className="text-xl font-bold text-slate-800">Completion rate</h3>
            </div>
            <span className="px-3 py-1 bg-emerald-100 text-emerald-700 text-xs font-black rounded-full uppercase tracking-tighter">
              {stats.totalTasks > 0 ? Math.round((stats.completionRate.completed / stats.totalTasks) * 100) : 0}% Efficiency
            </span>
          </div>
          <div className="h-64 relative">
            {stats.totalTasks > 0 ? (
              <Pie data={completionData} options={chartOptions} />
            ) : (
              <div className="flex items-center justify-center h-full text-slate-400 font-medium italic">
                No completion data yet
              </div>
            )}
          </div>
        </div>

        {/* Task Category breakdown (NEW) */}
        <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <BarChart2 size={20} />
            </div>
            <h3 className="text-xl font-bold text-slate-800">Breakdown by Type</h3>
          </div>
          <div className="h-64">
            {typeLabels.length > 0 ? (
              <Bar data={typeData} options={barOptions} />
            ) : (
              <div className="flex items-center justify-center h-full text-slate-400 font-medium italic">
                No activity data yet
              </div>
            )}
          </div>
        </div>

        {/* Subjects Bar Chart */}
        <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm lg:col-span-2">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center">
              <BookOpen size={20} />
            </div>
            <h3 className="text-xl font-bold text-slate-800">Subject Distribution (Assignments)</h3>
          </div>
          <div className="h-64">
            {courseLabels.length > 0 ? (
              <Bar data={courseData} options={barOptions} />
            ) : (
              <div className="flex items-center justify-center h-full text-slate-400 font-medium italic">
                No subject data yet
              </div>
            )}
          </div>
        </div>
      </div>

      {/* DETAILED SUMMARY */}
      <div className="bg-slate-900 rounded-[2.5rem] p-8 md:p-12 text-white shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 -mt-10 -mr-10 w-64 h-64 bg-indigo-500/20 blur-3xl rounded-full"></div>
        <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          <div>
            <h2 className="text-3xl font-extrabold mb-4">Monthly Momentum</h2>
            <p className="text-slate-300 text-lg leading-relaxed">
              You have managed <span className="text-white font-bold">{stats.thisMonth.total} items</span> this month, 
              with a <span className="text-indigo-400 font-bold">{stats.thisMonth.total > 0 ? Math.round((stats.thisMonth.completed / stats.thisMonth.total) * 100) : 0}%</span> completion rate for new items.
            </p>
            <div className="mt-8 flex gap-4">
              <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/10 flex-1">
                <p className="text-indigo-300 text-xs font-bold uppercase tracking-wider mb-1">Weekly Focus</p>
                <p className="text-2xl font-black">{stats.thisWeek.total}</p>
                <p className="text-[10px] text-slate-400">Items created/active</p>
              </div>
              <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/10 flex-1">
                <p className="text-emerald-300 text-xs font-bold uppercase tracking-wider mb-1">Success Rate</p>
                <p className="text-2xl font-black">{stats.totalTasks > 0 ? Math.round((stats.completionRate.completed / stats.totalTasks) * 100) : 0}%</p>
                <p className="text-[10px] text-slate-400">Lifetime average</p>
              </div>
            </div>
          </div>
          <div className="hidden md:flex flex-col items-center justify-center">
             <div className="w-48 h-48 rounded-full border-8 border-indigo-500/30 flex items-center justify-center relative">
                <div className="text-center">
                  <p className="text-5xl font-black">{stats.totalTasks > 0 ? Math.round((stats.completionRate.completed / stats.totalTasks) * 100) : 0}%</p>
                  <p className="text-xs font-bold text-indigo-300 uppercase tracking-widest mt-1">Efficiency</p>
                </div>
                <svg className="absolute inset-0 w-full h-full -rotate-90">
                  <circle
                    cx="96"
                    cy="96"
                    r="88"
                    fill="transparent"
                    stroke="currentColor"
                    strokeWidth="8"
                    strokeDasharray={2 * Math.PI * 88}
                    strokeDashoffset={2 * Math.PI * 88 * (1 - (stats.totalTasks > 0 ? stats.completionRate.completed / stats.totalTasks : 0))}
                    className="text-indigo-500"
                  />
                </svg>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Analytics;
