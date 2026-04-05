import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../../utils/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Calendar,
  Clock,
  ArrowLeft,
  Edit2,
  CheckCircle2,
  Circle,
} from "lucide-react";

export default function AssignmentDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [assignment, setAssignment] = useState(null);
  const [subtasks, setSubtasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedSubtasks, setExpandedSubtasks] = useState(new Set());

  useEffect(() => {
    fetchAssignment();
  }, []);

  const fetchAssignment = async () => {
    try {
      const res = await api.get(`/assignments/${id}`);
      setAssignment(res.data.assignment);
      setSubtasks(res.data.subtasks);
    } catch (error) {
      console.error("Failed to fetch assignment", error);
    } finally {
      setLoading(false);
    }
  };

  // Toggle description visibility
  const toggleDescription = (subtaskId) => {
    setExpandedSubtasks((prev) => {
      const next = new Set(prev);
      if (next.has(subtaskId)) {
        next.delete(subtaskId);
      } else {
        next.add(subtaskId);
      }
      return next;
    });
  };

  // NEW: Toggle function for checking off subtasks
  const toggleSubtask = async (subtaskId, currentStatus) => {
    const newStatus = !currentStatus;

    // 1. Optimistically update the UI instantly for a snappy feel
    setSubtasks((prevSubtasks) =>
      prevSubtasks.map((task) =>
        task._id === subtaskId ? { ...task, completed: newStatus } : task,
      ),
    );

    // 2. Send the update to the backend
    try {
      // NOTE: Adjust this endpoint string to match your backend routes!
      // Common examples: `/subtasks/${subtaskId}` OR `/assignments/${id}/subtasks/${subtaskId}`
      await api.patch(`/subtasks/${subtaskId}`, { completed: newStatus });
    } catch (error) {
      console.error("Failed to update subtask status", error);
      // 3. Revert the UI if the API call fails
      setSubtasks((prevSubtasks) =>
        prevSubtasks.map((task) =>
          task._id === subtaskId ? { ...task, completed: currentStatus } : task,
        ),
      );
    }
  };

  const completed = subtasks.filter((s) => s.completed).length;
  const completedCount = subtasks.filter((s) => s.completed).length;
  const totalSubtasks = subtasks.length;
  const progressPercent =
    totalSubtasks > 0 ? Math.floor((completedCount / totalSubtasks) * 100) : 0;

  //const isOverdue =
  //  assignment.deadline && new Date(assignment.deadline) < new Date();

  if (loading || !assignment) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <div className="w-10 h-10 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mb-4"></div>
        <p className="text-slate-500 font-medium animate-pulse">
          Loading assignment data...
        </p>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8 max-w-5xl mx-auto animate-in fade-in duration-500">
      {/* Page Header Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <button
          onClick={() => navigate("/assignments")}
          className="group flex items-center gap-2 text-slate-500 hover:text-blue-600 font-medium transition-colors w-fit"
        >
          <div className="p-2 bg-slate-100 rounded-full group-hover:bg-blue-100 transition-colors">
            <ArrowLeft className="w-4 h-4" />
          </div>
          Back to Assignments
        </button>

        <button
          onClick={() => navigate(`/assignments/edit/${id}`)}
          className="flex items-center gap-2 bg-white border border-slate-200 hover:border-blue-300 hover:bg-blue-50 text-blue-600 px-5 py-2.5 rounded-lg font-medium shadow-sm transition-all active:scale-95"
        >
          <Edit2 className="w-4 h-4" />
          Edit Assignment
        </button>
      </div>

      <div className="space-y-6">
        <Card className="border border-slate-200 shadow-xl shadow-slate-200/40 bg-white overflow-hidden rounded-2xl">
          <CardHeader className="bg-slate-50 border-b border-slate-100 px-6 py-8 sm:px-10">
            <div className="flex flex-col sm:flex-row items-start justify-between gap-6">
              <div className="space-y-2">
                <Badge
                  variant="secondary"
                  /*className={`text-[11px] uppercase tracking-wider font-bold px-3 py-1 mb-2 ${
                    isOverdue
                      ? "bg-red-100 text-red-700"
                      : "bg-blue-100 text-blue-700"
                  }`}*/
                >
                  {/*isOverdue ? "Overdue" : "In Progress"*/}
                </Badge>
                <CardTitle className="text-2xl sm:text-3xl font-extrabold text-slate-800 leading-tight">
                  {assignment.title}
                </CardTitle>
                <div className="flex items-center gap-2 text-slate-500 font-medium">
                  <span className="text-blue-600 font-semibold">
                    {assignment.course}
                  </span>
                </div>
                {assignment.aiDescription && (
                  <p className="text-sm text-slate-500 mt-4 bg-white px-4 py-3 rounded-lg border border-slate-200 italic shadow-sm">
                    "{assignment.aiDescription}"
                  </p>
                )}
              </div>
            </div>
          </CardHeader>

          <CardContent className="p-6 sm:p-10 space-y-10">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="flex items-center gap-4 p-4 rounded-xl border border-slate-100 bg-slate-50/50">
                <div
                //className={`p-3 rounded-full ${isOverdue ? "bg-red-100 text-red-600" : "bg-blue-100 text-blue-600"}`}
                >
                  <Calendar className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider">
                    Due Date
                  </p>
                  <p
                  //className={`text-sm font-bold ${isOverdue ? "text-red-600" : "text-slate-800"}`}
                  >
                    {assignment.deadline
                      ? new Date(assignment.deadline).toLocaleDateString(
                          undefined,
                          {
                            weekday: "short",
                            month: "long",
                            day: "numeric",
                            year: "numeric",
                          },
                        )
                      : "No Deadline"}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4 p-4 rounded-xl border border-slate-100 bg-slate-50/50">
                <div className="p-3 rounded-full bg-emerald-100 text-emerald-600">
                  <CheckCircle2 className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider">
                    Completion
                  </p>
                  <p className="text-sm font-bold text-slate-800">
                    {completedCount} of {totalSubtasks} Subtasks
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4 p-4 rounded-xl border border-slate-100 bg-slate-50/50">
                <div className="p-3 rounded-full bg-blue-100 text-blue-600">
                  <Clock className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider">
                    Est. Hours
                  </p>
                  <p className="text-sm font-bold text-slate-800">
                    {assignment.totalEstimatedHours || 0} hrs
                  </p>
                </div>
              </div>
            </div>

            <div>
              <div className="flex justify-between items-end text-sm mb-3">
                <span className="font-bold text-slate-700">
                  Overall Progress
                </span>
                <span className="font-bold text-blue-600 text-lg">
                  {progressPercent}%
                </span>
              </div>
              <Progress
                value={progressPercent}
                className="h-3 bg-slate-100 [&>div]:bg-blue-600 rounded-full transition-all duration-500"
              />
            </div>

            <div className="pt-6 border-t border-slate-100">
              <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                Task Breakdown
                <span className="text-xs font-semibold bg-slate-100 text-slate-500 px-2 py-1 rounded-full">
                  {totalSubtasks}
                </span>
              </h3>

              {totalSubtasks === 0 ? (
                <p className="text-slate-500 italic text-sm p-4 bg-slate-50 rounded-lg border border-dashed border-slate-200 text-center">
                  No subtasks generated for this assignment yet.
                </p>
              ) : (
                <div className="space-y-3">
                  {subtasks.map((s, index) => {
                    const isSequentialDisabled = !s.completed && index > 0 && !subtasks[index - 1].completed;
                    
                    return (
                    <div
                      key={s._id}
                      className={`group flex flex-col p-4 rounded-xl border transition-all duration-200 ${
                        s.completed
                          ? "bg-slate-50 border-slate-200/60"
                          : isSequentialDisabled
                            ? "bg-slate-50 border-slate-200 opacity-70"
                            : "bg-white border-slate-200 hover:border-blue-300 hover:shadow-md hover:shadow-blue-50"
                      }`}
                    >
                      <div
                        className="flex items-start justify-between w-full gap-4 cursor-pointer"
                        onClick={() => toggleDescription(s._id)}
                      >
                        <div className="flex items-start gap-4">
                          <div
                            className={`mt-0.5 flex-shrink-0 transition-transform ${isSequentialDisabled ? "cursor-not-allowed opacity-50" : "active:scale-75"}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              if (isSequentialDisabled) {
                                alert("Please complete the previous subtask first.");
                                return;
                              }
                              toggleSubtask(s._id, s.completed);
                            }}
                          >
                            {s.completed ? (
                              <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                            ) : (
                              <Circle className={`w-5 h-5 ${isSequentialDisabled ? "text-slate-300" : "text-slate-300 group-hover:text-blue-400"}`} />
                            )}
                          </div>
                          <span
                            className={`text-sm sm:text-base font-medium transition-colors ${
                              s.completed
                                ? "line-through text-slate-400"
                                : "text-slate-700 group-hover:text-blue-900"
                            }`}
                          >
                            {s.title}
                          </span>
                        </div>
                        {s.estimatedHours > 0 && (
                          <div className="flex-shrink-0 flex items-center gap-1.5 text-xs font-semibold text-slate-500 bg-slate-100/80 px-2.5 py-1 rounded-md border border-slate-200/50 mt-0.5 group-hover:border-blue-200 transition-colors">
                            <Clock className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-500 transition-colors" />
                            {s.estimatedHours}{" "}
                            {s.estimatedHours === 1 ? "hr" : "hrs"}
                          </div>
                        )}
                      </div>

                      {/* Description Dropdown */}
                      {expandedSubtasks.has(s._id) && s.subDescription && (
                        <div className="mt-3 ml-9 text-sm text-slate-600 bg-slate-50 p-3 rounded-lg border border-slate-100 animate-in slide-in-from-top-2 duration-200">
                          {s.subDescription}
                        </div>
                      )}
                    </div>
                  )})}
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
