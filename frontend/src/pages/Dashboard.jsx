import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../utils/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  CheckCircle,
  Clock,
  Flame,
  Calendar as CalendarIcon,
  ArrowRight,
  Plus,
  AlertCircle,
  CalendarDays,
} from "lucide-react";

const Dashboard = ({ user }) => {
  const [assignments, setAssignments] = useState([]);
  const [calendarEvents, setCalendarEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        // Fetch both assignments and calendar events in parallel
        const [assignmentsRes, calendarRes] = await Promise.all([
          api.get("/assignments"),
          api.get("/calendar"),
        ]);

        setAssignments(assignmentsRes.data || []);
        setCalendarEvents(calendarRes.data || []);
      } catch (err) {
        console.error("Failed to fetch dashboard data", err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  // Compute Stats
  const pendingAssignments = assignments.filter(
    (a) => a.status === "Active" || a.status === "Overdue",
  );

  const totalSubtasks = assignments.reduce(
    (sum, a) => sum + (a.subtaskCount || 0),
    0,
  );
  const completedSubtasks = assignments.reduce(
    (sum, a) => sum + (a.completed || 0),
    0,
  );
  const completionRate =
    totalSubtasks > 0
      ? Math.floor((completedSubtasks / totalSubtasks) * 100)
      : 0;

  // Process Calendar Events for "Today"
  const today = new Date();
  const todayString = today.toISOString().split("T")[0];
  const todaysEvents = calendarEvents
    .filter((event) => {
      const eventDate = new Date(event.date).toISOString().split("T")[0];
      return eventDate === todayString;
    })
    .sort((a, b) => a.startTime.localeCompare(b.startTime));

  // Upcoming priority assignments (High priority or due soon)
  const priorityAssignments = [...pendingAssignments]
    .sort((a, b) => {
      if (a.priority === "High" && b.priority !== "High") return -1;
      if (a.priority !== "High" && b.priority === "High") return 1;
      const dateA = new Date(a.deadline || "9999-12-31").getTime();
      const dateB = new Date(b.deadline || "9999-12-31").getTime();
      return dateA - dateB;
    })
    .slice(0, 4); // Top 4

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <div className="w-10 h-10 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin mb-4"></div>
        <p className="text-slate-500 font-medium animate-pulse">
          Loading dashboard...
        </p>
      </div>
    );
  }

  return (
    <div className="w-full space-y-8 pb-8">
      {/* Welcome Section */}
      <div className="relative overflow-hidden bg-gradient-to-br from-indigo-700 via-blue-700 to-indigo-900 rounded-3xl p-8 md:p-10 text-white shadow-xl">
        <div className="absolute top-0 right-0 -mt-10 -mr-10 w-64 h-64 bg-white/10 blur-3xl rounded-full"></div>
        <div className="absolute bottom-0 left-0 -mb-10 -ml-10 w-48 h-48 bg-blue-500/20 blur-3xl rounded-full"></div>

        <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="space-y-2">
            <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">
              Welcome back, {user?.name ? user.name.split(" ")[0] : "Student"}!
              👋
            </h1>
            <p className="text-indigo-100/90 text-lg max-w-xl">
              You have{" "}
              <span className="font-bold text-white">
                {pendingAssignments.length} pending assignments
              </span>{" "}
              and{" "}
              <span className="font-bold text-white">
                {todaysEvents.length} events scheduled
              </span>{" "}
              for today. Let's make it a productive day!
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 mt-4 md:mt-0">
            <button
              onClick={() => navigate("/what-to-do")}
              className="group shrink-0 bg-orange-500 hover:bg-orange-400 border border-orange-400 text-white px-6 py-3.5 rounded-2xl font-bold flex items-center gap-2 transition-all duration-300 shadow-lg shadow-orange-500/30"
            >
              <Flame
                size={20}
                className="group-hover:scale-110 transition-transform duration-300"
              />
              What should I do now?
            </button>
            <button
              onClick={() => navigate("/assignments")}
              className="group shrink-0 bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 text-white px-6 py-3.5 rounded-2xl font-semibold flex items-center gap-2 transition-all duration-300 shadow-lg"
            >
              <Plus
                size={20}
                className="group-hover:rotate-90 transition-transform duration-300"
              />
              New Assignment
            </button>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="border-none shadow-sm shadow-orange-100 hover:shadow-md transition-shadow">
          <CardContent className="p-6 flex items-center gap-5">
            <div className="w-14 h-14 bg-gradient-to-br from-orange-100 to-orange-50 text-orange-600 rounded-2xl flex items-center justify-center shadow-inner">
              <Clock size={28} strokeWidth={2.5} />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-500 uppercase tracking-wider">
                Pending Assignments
              </p>
              <h3 className="text-3xl font-extrabold text-slate-800">
                {pendingAssignments.length}
              </h3>
            </div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-sm shadow-emerald-100 hover:shadow-md transition-shadow">
          <CardContent className="p-6 flex items-center gap-5">
            <div className="w-14 h-14 bg-gradient-to-br from-emerald-100 to-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center shadow-inner">
              <CheckCircle size={28} strokeWidth={2.5} />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-500 uppercase tracking-wider">
                Completion Rate
              </p>
              <h3 className="text-3xl font-extrabold text-slate-800">
                {completionRate}%
              </h3>
            </div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-sm shadow-blue-100 hover:shadow-md transition-shadow">
          <CardContent className="p-6 flex items-center gap-5">
            <div className="w-14 h-14 bg-gradient-to-br from-blue-100 to-blue-50 text-blue-600 rounded-2xl flex items-center justify-center shadow-inner">
              <CalendarIcon size={28} strokeWidth={2.5} />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-500 uppercase tracking-wider">
                Today's Events
              </p>
              <h3 className="text-3xl font-extrabold text-slate-800">
                {todaysEvents.length}
              </h3>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Priority Tasks */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex justify-between items-end px-1">
            <div>
              <h2 className="text-2xl font-bold text-slate-800">
                Priority Assignments
              </h2>
              <p className="text-slate-500 text-sm mt-1">
                Tasks demanding your immediate attention
              </p>
            </div>
            <button
              onClick={() => navigate("/assignments")}
              className="text-indigo-600 text-sm font-semibold flex items-center gap-1 hover:text-indigo-800 transition-colors group"
            >
              View All{" "}
              <ArrowRight
                size={16}
                className="group-hover:translate-x-1 transition-transform"
              />
            </button>
          </div>

          <div className="space-y-4">
            {priorityAssignments.length === 0 ? (
              <div className="bg-white rounded-2xl p-10 text-center border border-dashed border-slate-200">
                <div className="mx-auto w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4">
                  <CheckCircle size={32} className="text-slate-300" />
                </div>
                <h3 className="text-lg font-bold text-slate-700">
                  All caught up!
                </h3>
                <p className="text-slate-500 mt-1">
                  No pending or priority assignments right now.
                </p>
              </div>
            ) : (
              priorityAssignments.map((task) => {
                const progressPercent =
                  task.subtaskCount > 0
                    ? Math.floor(
                        ((task.completed || 0) / task.subtaskCount) * 100,
                      )
                    : 0;
                const isOverdue = task.status === "Overdue";
                const isHighPriority = task.priority === "High";

                return (
                  <Card
                    key={task._id}
                    onClick={() => navigate(`/assignments/${task._id}`)}
                    className="group border border-slate-100 hover:border-indigo-200 hover:shadow-lg transition-all duration-300 cursor-pointer overflow-hidden rounded-2xl"
                  >
                    <CardContent className="p-5 flex flex-col sm:flex-row sm:items-center gap-5">
                      <div className="flex-1 space-y-3">
                        <div className="flex items-start justify-between">
                          <div>
                            <h4 className="font-bold text-lg text-slate-800 group-hover:text-indigo-700 transition-colors line-clamp-1">
                              {task.title}
                            </h4>
                            <p className="text-sm font-medium text-slate-500">
                              {task.course}
                            </p>
                          </div>
                          <div className="flex gap-2 shrink-0">
                            {isHighPriority && (
                              <Badge
                                variant="secondary"
                                className="bg-red-50 text-red-600 hover:bg-neutral-100 px-2.5"
                              >
                                <Flame
                                  size={12}
                                  className="mr-1 inline-block -mt-0.5"
                                />{" "}
                                High
                              </Badge>
                            )}
                            <Badge
                              variant="secondary"
                              className={`px-2.5 ${isOverdue ? "bg-red-100 text-red-700" : "bg-blue-50 text-blue-700"}`}
                            >
                              {task.status}
                            </Badge>
                          </div>
                        </div>

                        <div className="flex items-center gap-6 text-sm">
                          <div
                            className={`flex items-center gap-1.5 font-semibold ${isOverdue ? "text-red-500" : "text-slate-600"}`}
                          >
                            {isOverdue ? (
                              <AlertCircle size={15} />
                            ) : (
                              <CalendarIcon size={15} />
                            )}
                            <span>
                              {task.deadline
                                ? new Date(task.deadline).toLocaleDateString(
                                    undefined,
                                    { month: "short", day: "numeric" },
                                  )
                                : "No Date"}
                            </span>
                          </div>

                          <div className="flex-1 max-w-[200px] flex items-center gap-3">
                            <Progress
                              value={progressPercent}
                              className="h-1.5 bg-slate-100 [&>div]:bg-indigo-500 flex-1"
                            />
                            <span className="text-xs font-bold text-slate-500 w-8">
                              {progressPercent}%
                            </span>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })
            )}
          </div>
        </div>

        {/* Right Column: Today's Schedule */}
        <div className="space-y-6">
          <div className="flex justify-between items-end px-1">
            <div>
              <h2 className="text-2xl font-bold text-slate-800">
                Today's Schedule
              </h2>
              <p className="text-slate-500 text-sm mt-1">Your planned events</p>
            </div>
          </div>

          <Card className="border-none shadow-lg shadow-slate-200/40 rounded-3xl overflow-hidden bg-gradient-to-b from-white to-slate-50">
            <div className="h-2 bg-gradient-to-r from-blue-400 to-indigo-500 w-full"></div>
            <CardContent className="p-6">
              <div className="flex items-center gap-4 mb-6 pb-6 border-b border-slate-100">
                <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-xl flex flex-col items-center justify-center font-bold">
                  <span className="text-xs uppercase">
                    {today.toLocaleDateString("en-US", { month: "short" })}
                  </span>
                  <span className="text-lg leading-none">
                    {today.getDate()}
                  </span>
                </div>
                <div>
                  <h3 className="font-bold text-slate-800">Daily Agenda</h3>
                  <p className="text-xs font-medium text-slate-500">
                    {todaysEvents.length} events scheduled
                  </p>
                </div>
              </div>

              <div className="space-y-5">
                {todaysEvents.length === 0 ? (
                  <div className="text-center py-6">
                    <CalendarDays className="w-12 h-12 text-slate-200 mx-auto mb-3" />
                    <p className="text-sm font-semibold text-slate-600">
                      Your day is clear!
                    </p>
                    <p className="text-xs text-slate-400 mt-1">
                      Enjoy your free time or add a new task.
                    </p>
                  </div>
                ) : (
                  <div className="relative before:absolute before:inset-0 before:ml-2.5 before:-translate-x-px before:h-full before:w-0.5 before:bg-slate-200 space-y-6">
                    {todaysEvents.map((event, idx) => {
                      // Determine color based on priority or default
                      let circleColor = "border-indigo-500 text-indigo-500";
                      if (event.priority === "High")
                        circleColor = "border-red-500 text-red-500";
                      else if (event.priority === "Medium")
                        circleColor = "border-orange-500 text-orange-500";
                      else if (event.priority === "Low")
                        circleColor = "border-green-500 text-green-500";

                      return (
                        <div
                          key={event._id || idx}
                          className="relative flex items-start gap-4"
                        >
                          <div
                            className={`mt-1 w-5 h-5 rounded-full border-4 border-white bg-slate-200 shadow-sm shrink-0 flex items-center justify-center ${event.priority === "High" ? "bg-red-500" : event.priority === "Medium" ? "bg-orange-500" : "bg-indigo-500"}`}
                          ></div>
                          <div
                            className="flex-1 bg-white p-4 rounded-2xl shadow-sm border border-slate-100 hover:border-indigo-200 hover:shadow-md transition-all cursor-pointer group"
                            onClick={() => navigate("/calendar")}
                          >
                            <div className="flex justify-between items-start mb-1">
                              <h4 className="font-bold text-sm text-slate-800 group-hover:text-indigo-600 transition-colors line-clamp-1">
                                {event.title}
                              </h4>
                            </div>
                            <p className="text-xs font-semibold text-slate-500 mb-2">
                              {event.subjectModule}
                            </p>
                            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 bg-slate-50 px-2 py-1 rounded-md">
                              <Clock size={12} className="text-slate-400" />
                              {event.startTime} - {event.endTime}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                <button
                  onClick={() => navigate("/calendar")}
                  className="w-full mt-4 bg-slate-50 hover:bg-slate-100 text-slate-600 text-sm font-semibold py-3 rounded-xl transition-colors flex items-center justify-center gap-2"
                >
                  <CalendarDays size={16} />
                  Open Full Calendar
                </button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
