import { CheckCircle, Clock, Flame, ArrowRight, Plus } from "lucide-react";

const Dashboard = ({ user }) => {
  // Mock Data for the Dashboard
  const recentTasks = [
    {
      id: 1,
      title: "ITPM Project Proposal",
      due: "Tomorrow",
      priority: "High",
      status: "Pending",
    },
    {
      id: 2,
      title: "Web Dev Lab 04",
      due: "Friday",
      priority: "Medium",
      status: "In Progress",
    },
    {
      id: 3,
      title: "Math Quiz Preparation",
      due: "Next Monday",
      priority: "Low",
      status: "Pending",
    },
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Welcome Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-gradient-to-r from-indigo-600 to-purple-600 rounded-2xl p-8 text-white shadow-lg">
        <div>
          <h1 className="text-3xl font-bold mb-2">
            Hello, {user?.name || "User"}! 👋
          </h1>
          <p className="text-indigo-100">
            You have 3 high priority tasks due this week. Let's get to work!
          </p>
        </div>
        <button className="mt-4 md:mt-0 bg-white text-indigo-600 px-6 py-3 rounded-xl font-bold flex items-center gap-2 hover:bg-indigo-50 transition shadow-md">
          <Plus size={20} />
          New Assignment
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4 hover:shadow-md transition">
          <div className="w-14 h-14 bg-orange-100 text-orange-600 rounded-2xl flex items-center justify-center">
            <Clock size={28} />
          </div>
          <div>
            <h3 className="text-2xl font-bold text-gray-800">12</h3>
            <p className="text-gray-500 font-medium">Pending Tasks</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4 hover:shadow-md transition">
          <div className="w-14 h-14 bg-green-100 text-green-600 rounded-2xl flex items-center justify-center">
            <CheckCircle size={28} />
          </div>
          <div>
            <h3 className="text-2xl font-bold text-gray-800">85%</h3>
            <p className="text-gray-500 font-medium">Completion Rate</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4 hover:shadow-md transition">
          <div className="w-14 h-14 bg-red-100 text-red-600 rounded-2xl flex items-center justify-center">
            <Flame size={28} />
          </div>
          <div>
            <h3 className="text-2xl font-bold text-gray-800">14 Days</h3>
            <p className="text-gray-500 font-medium">Study Streak</p>
          </div>
        </div>
      </div>

      {/* Content Grid (Tasks & Activity) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Priority Tasks */}
        <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold text-gray-800">Priority Tasks</h2>
            <button className="text-indigo-600 text-sm font-bold flex items-center gap-1 hover:underline">
              View All <ArrowRight size={16} />
            </button>
          </div>

          <div className="space-y-4">
            {recentTasks.map((task) => (
              <div
                key={task.id}
                className="flex items-center justify-between p-4 rounded-xl border border-gray-100 hover:border-indigo-200 transition group"
              >
                <div className="flex items-center gap-4">
                  {/* Custom Checkbox */}
                  <button className="w-6 h-6 rounded border-2 border-gray-300 flex items-center justify-center group-hover:border-indigo-500 transition">
                    <CheckCircle
                      size={16}
                      className="text-transparent group-hover:text-indigo-100"
                    />
                  </button>
                  <div>
                    <h4 className="font-bold text-gray-800">{task.title}</h4>
                    <p className="text-sm text-gray-500">Due: {task.due}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  {task.priority === "High" && (
                    <span className="bg-red-50 text-red-600 text-xs font-bold px-3 py-1 rounded-full flex items-center gap-1">
                      <Flame size={12} /> High Priority
                    </span>
                  )}
                  <span
                    className={`text-xs font-bold px-3 py-1 rounded-full ${
                      task.status === "In Progress"
                        ? "bg-blue-50 text-blue-600"
                        : "bg-gray-100 text-gray-600"
                    }`}
                  >
                    {task.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: Activity Feed & Groups */}
        <div className="space-y-6">
          {/* Active Study Group */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-lg font-bold text-gray-800 mb-4">
              Active Study Group
            </h2>
            <div className="bg-indigo-50 rounded-xl p-4 border border-indigo-100 cursor-pointer hover:bg-indigo-100 transition">
              <div className="flex justify-between items-start mb-2">
                <h4 className="font-bold text-indigo-900">ITPM Project Team</h4>
                <span className="w-2 h-2 bg-green-500 rounded-full"></span>
              </div>
              <p className="text-xs text-indigo-600 mb-3">
                4 Members • Next meeting tomorrow
              </p>

              {/* Avatars */}
              <div className="flex -space-x-2">
                <div className="w-8 h-8 rounded-full bg-blue-400 border-2 border-white flex items-center justify-center text-xs text-white font-bold">
                  L
                </div>
                <div className="w-8 h-8 rounded-full bg-pink-400 border-2 border-white flex items-center justify-center text-xs text-white font-bold">
                  S
                </div>
                <div className="w-8 h-8 rounded-full bg-yellow-400 border-2 border-white flex items-center justify-center text-xs text-white font-bold">
                  A
                </div>
                <div className="w-8 h-8 rounded-full bg-gray-200 border-2 border-white flex items-center justify-center text-xs text-gray-600 font-bold">
                  +1
                </div>
              </div>
            </div>
          </div>

          {/* Recent Activity */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-lg font-bold text-gray-800 mb-4">Activity</h2>
            <div className="space-y-4 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-gray-200 before:to-transparent">
              <div className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                <div className="flex items-center justify-center w-10 h-10 rounded-full border border-white bg-indigo-100 text-indigo-600 shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2">
                  <CheckCircle size={18} />
                </div>
                <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] p-4 rounded-xl border border-gray-100 bg-gray-50 shadow-sm">
                  <div className="flex items-center justify-between space-x-2 mb-1">
                    <div className="font-bold text-gray-800 text-sm">
                      Completed Task
                    </div>
                    <time className="text-xs font-medium text-gray-500">
                      2h ago
                    </time>
                  </div>
                  <div className="text-gray-500 text-xs">
                    Finished "Design Database Schema"
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
