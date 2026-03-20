import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../utils/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Calendar, Trash2 } from "lucide-react";

export default function Assignments() {
  const [assignments, setAssignments] = useState([]);
  const [open, setOpen] = useState(false);

  const [description, setDescription] = useState("");
  const [aiData, setAiData] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetchAssignments();
  }, []);

  const fetchAssignments = async () => {
    try {
      setLoading(true);
      const res = await api.get("/assignments");
      setAssignments(res.data);
      setLoading(false);
    } catch (err) {
      console.error("Failed to load assignments", err);
    }
  };

  const generateAI = async () => {
    setLoading(true);
    try {
      const res = await api.post("/assignments/ai-breakdown", {
        description,
      });
      setAiData(res.data);
    } catch (err) {
      console.error("AI Breakdown failed", err);
      alert("AI Breakdown failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const saveAssignment = async () => {
    // Validation
    if (!aiData) {
      alert("No AI data available. Generate breakdown first.");
      return;
    }

    const missingFields = [];
    if (!aiData.title) missingFields.push("title");
    if (!aiData.course) missingFields.push("course");
    if (!aiData.aiDescription) missingFields.push("aiDescription");
    if (!aiData.totalEstimatedHours || aiData.totalEstimatedHours <= 0) missingFields.push("totalEstimatedHours");
    if (!aiData.realisticDays || aiData.realisticDays <= 0) missingFields.push("realisticDays");
    if (!aiData.subtasks || aiData.subtasks.length === 0) missingFields.push("subtasks");

    if (missingFields.length > 0) {
      alert(`Missing or invalid fields: ${missingFields.join(", ")}`);
      console.error("Missing fields:", missingFields, "AI Data:", aiData);
      return;
    }

    const payload = {
      title: aiData.title,
      course: aiData.course,
      aiDescription: aiData.aiDescription,
      deadline: aiData.deadline ?? null,
      totalEstimatedHours: Number(aiData.totalEstimatedHours),
      realisticDays: Number(aiData.realisticDays),
      subtasks: aiData.subtasks.map((task) => ({
        title: task.title || `Subtask`,
        subDescription: task.subDescription || task.description || "",
        estimatedHours: Number(task.estimatedHours) || 1,
        difficultyLevel: task.difficultyLevel || "Medium",
        completed: false,
      })),
    };

    console.log("Saving assignment payload:", payload);

    setLoading(true);
    try {
      const response = await api.post("/assignments/save", payload);
      console.log("Assignment saved successfully:", response.data);
      await fetchAssignments();
      setOpen(false);
      setAiData(null);
      setDescription("");
      alert("Assignment saved successfully!");
    } catch (err) {
      console.error("Failed to save assignment", err);
      const errorMsg = err.response?.data?.message || err.message || "Failed to save assignment";
      alert(`Error: ${errorMsg}`);
    } finally {
      setLoading(false);
    }
  };

  const deleteAssignment = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this assignment and all its subtasks?",
    );

    if (!confirmed) return;

    try {
      await api.delete(`/assignments/${id}`);
      setAssignments((prev) => prev.filter((a) => a._id !== id));
    } catch (err) {
      console.error("Failed to delete assignment", err);
      alert("Failed to delete assignment");
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Assignments</h1>
        <button
          onClick={() => setOpen(true)}
          className="bg-blue-600/90 text-white px-4 py-2 rounded"
        >
          + Add Assignment
        </button>
      </div>
      {/* Assignment Cards */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-16">
          <div className="w-8 h-8 border-4 border-purple-200 border-t-purple-600 rounded-full animate-spin mb-4"></div>
          <p className="text-slate-500 font-medium animate-pulse">
            Loading assignments...
          </p>
        </div>
      ) : assignments.length === 0 ? (
        <div className="text-center py-16 bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200">
          <p className="text-slate-500 font-medium">
            No assignments yet. Time to relax or create one!
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {assignments.map((a) => {
            // Calculate progress percentage securely
            const progressPercent =
              a.subtaskCount > 0
                ? Math.floor(((a.completed || 0) / a.subtaskCount) * 100)
                : 0;

            // Check if overdue
            const isOverdue = a.deadline && new Date(a.deadline) < new Date();

            return (
              <Card
                key={a._id}
                onClick={() => navigate(`/assignments/${a._id}`)}
                className="group relative overflow-hidden border border-slate-200 bg-white transition-all duration-300 hover:shadow-xl hover:-translate-y-1 hover:border-purple-300 flex flex-col cursor-pointer"
              >
                {/* Delete Button (Appears on Hover) */}
                <div className="absolute top-3 right-3 z-10 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                  <button
                    onClick={(e) => {
                      e.stopPropagation(); // Prevents the card's onClick (navigation) from firing
                      deleteAssignment(a._id);
                      console.log("Delete clicked for", a._id);
                    }}
                    className="p-2 bg-red-50 text-red-500 hover:bg-red-500 hover:text-white rounded-full transition-colors shadow-sm"
                    title="Delete Assignment"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <CardHeader className="pb-2 pt-6 px-6">
                  <div className="pr-8">
                    {" "}
                    {/* Padding right prevents text overlapping the delete button */}
                    <CardTitle className="text-lg font-bold text-slate-800 line-clamp-1 group-hover:text-purple-700 transition-colors">
                      {a.title}
                    </CardTitle>
                    <p className="text-sm font-medium text-slate-500 mt-1 line-clamp-1">
                      {a.course}
                    </p>
                  </div>
                </CardHeader>

                <CardContent className="px-6 pb-6 flex-1 flex flex-col justify-between space-y-5">
                  {/* Status & Date Row */}
                  <div className="flex items-center justify-between mt-2">
                    <Badge
                      variant="secondary"
                      className={`text-[10px] uppercase tracking-wider font-bold px-2.5 py-1 ${
                        isOverdue
                          ? "bg-red-100 text-red-700"
                          : "bg-blue-50 text-blue-700"
                      }`}
                    >
                      {isOverdue ? "Overdue" : "In Progress"}
                    </Badge>

                    <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 bg-slate-50 px-2.5 py-1 rounded-md border border-slate-100">
                      <Calendar
                        className={`h-3.5 w-3.5 ${isOverdue ? "text-red-500" : "text-purple-500"}`}
                      />
                      <span>
                        {a.deadline
                          ? new Date(a.deadline).toLocaleDateString(undefined, {
                              month: "short",
                              day: "numeric",
                            })
                          : "No Date"}
                      </span>
                    </div>
                  </div>

                  {/* Progress Section */}
                  <div className="pt-4 border-t border-slate-100">
                    <div className="flex justify-between items-end text-xs font-bold mb-2">
                      <span className="text-slate-500 uppercase tracking-wider text-[10px]">
                        Progress
                      </span>
                      <span className="text-purple-700">
                        {progressPercent}%
                      </span>
                    </div>
                    <Progress
                      value={progressPercent}
                      className="h-2 bg-slate-100 [&>div]:bg-purple-600"
                    />
                    <p className="text-[11px] text-slate-400 mt-2 font-medium">
                      {a.completed || 0} of {a.subtaskCount} subtasks completed
                    </p>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Dialog */}
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white shadow-2xl rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto border border-slate-200">
            {/* Header */}
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <h2 className="text-xl font-semibold text-slate-800">
                New Assignment
              </h2>
              <button
                onClick={() => setOpen(false)}
                className="text-slate-400 hover:text-slate-600 transition-colors"
              >
                ✕
              </button>
            </div>

            <div className="p-6">
              {/* Input Section */}
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Description
                  </label>
                  <textarea
                    className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-none transition-all min-h-[120px] bg-slate-50"
                    placeholder="Describe your assignment goals..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                  />
                </div>

                <button
                  onClick={generateAI}
                  disabled={loading}
                  className="w-full sm:w-auto flex items-center justify-center gap-2 bg-purple-600 hover:bg-purple-700 text-white font-medium px-6 py-2.5 rounded-lg transition-all active:scale-95 disabled:opacity-70"
                >
                  {loading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Analyzing...
                    </>
                  ) : (
                    "✨ AI Breakdown"
                  )}
                </button>
              </div>

              {/* AI Output Section */}
              {aiData && (
                <div className="mt-8 space-y-6 animate-in fade-in slide-in-from-top-4 duration-300">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
                        Title
                      </label>
                      <input
                        className="w-full p-2.5 border border-slate-200 rounded-lg bg-white focus:ring-2 focus:ring-blue-500 outline-none"
                        value={aiData.title}
                        onChange={(e) =>
                          setAiData({ ...aiData, title: e.target.value })
                        }
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
                        Course
                      </label>
                      <input
                        className="w-full p-2.5 border border-slate-200 rounded-lg bg-white focus:ring-2 focus:ring-blue-500 outline-none"
                        value={aiData.course}
                        onChange={(e) =>
                          setAiData({ ...aiData, course: e.target.value })
                        }
                      />
                    </div>
                  </div>

                  {/* Quick Stats */}
                  {/* Quick Stats & Deadline Picker */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 bg-slate-50 rounded-xl border border-slate-100">
                    <div className="text-center md:text-left">
                      <p className="text-xs text-slate-500 font-medium uppercase tracking-tight">
                        Est. Hours
                      </p>
                      <p className="text-lg font-bold text-slate-800">
                        {aiData.totalEstimatedHours}
                      </p>
                    </div>

                    <div className="text-center md:text-left md:border-x md:border-slate-200 md:px-4">
                      <p className="text-xs text-slate-500 font-medium uppercase tracking-tight">
                        Realistic Days
                      </p>
                      <p className="text-lg font-bold text-slate-800">
                        {aiData.realisticDays}
                      </p>
                    </div>

                    <div className="flex flex-col">
                      <label className="text-xs text-slate-500 font-medium uppercase tracking-tight mb-1">
                        Deadline
                      </label>
                      <input
                        type="date"
                        className="bg-transparent text-sm font-bold text-slate-800 outline-none focus:ring-2 focus:ring-purple-500 rounded px-1 transition-all cursor-pointer"
                        value={aiData.deadline}
                        onChange={(e) =>
                          setAiData({ ...aiData, deadline: e.target.value })
                        }
                      />
                    </div>
                  </div>

                  {/* Subtasks */}
                  <div>
                    <h3 className="text-sm font-semibold text-slate-700 mb-3">
                      Task Breakdown
                    </h3>
                    <div className="space-y-2">
                      {aiData.subtasks.map((task, idx) => (
                        <div
                          key={idx}
                          className="flex items-center gap-3 p-3 bg-white border border-slate-200 rounded-lg group hover:border-purple-200 transition-colors"
                        >
                          <input
                            className="flex-1 text-sm bg-transparent outline-none"
                            value={task.title}
                            onChange={(e) => {
                              const updated = [...aiData.subtasks];
                              updated[idx].title = e.target.value;
                              setAiData({ ...aiData, subtasks: updated });
                            }}
                          />
                          <span className="px-2 py-1 bg-slate-100 text-[10px] font-bold rounded uppercase text-slate-500">
                            {task.difficultyLevel}
                          </span>
                          <div className="flex items-center gap-1">
                            <input
                              type="number"
                              className="w-12 text-sm font-semibold text-slate-700 bg-transparent outline-none"
                              value={task.estimatedHours}
                              onChange={(e) => {
                                const updated = [...aiData.subtasks];
                                updated[idx].estimatedHours = e.target.value;
                                setAiData({ ...aiData, subtasks: updated });
                              }}
                            />
                            <span className="text-xs text-slate-400">hrs</span>
                          </div>
                          <button
                            onClick={() => {
                              const updated = aiData.subtasks.filter(
                                (_, i) => i !== idx,
                              );
                              setAiData({ ...aiData, subtasks: updated });
                            }}
                            className="p-1 text-slate-300 hover:text-red-500 transition-colors"
                          >
                            ✕
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Footer Actions */}
              <div className="flex justify-end items-center gap-4 mt-10 pt-6 border-t border-slate-100">
                <button
                  onClick={() => setOpen(false)}
                  className="text-sm font-medium text-slate-600 hover:text-slate-800"
                >
                  Cancel
                </button>
                {aiData && (
                  <button
                    onClick={saveAssignment}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-2.5 rounded-lg font-medium shadow-lg shadow-emerald-200 transition-all active:scale-95"
                  >
                    Save Assignment
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
