import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../../utils/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, Plus, Trash2, Save, Loader2 } from "lucide-react";

export default function EditAssignment() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  // Assignment fields
  const [title, setTitle] = useState("");
  const [course, setCourse] = useState("");
  const [deadline, setDeadline] = useState("");
  const [aiDescription, setAiDescription] = useState("");
  const [totalEstimatedHours, setTotalEstimatedHours] = useState(0);
  const [realisticDays, setRealisticDays] = useState(0);

  // Subtasks array
  const [subtasks, setSubtasks] = useState([]);

  useEffect(() => {
    fetchAssignment();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const fetchAssignment = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/assignments/${id}`);
      const data = res.data;

      const a = data.assignment;
      setTitle(a.title || "");
      setCourse(a.course || "");
      setDeadline(
        a.deadline ? new Date(a.deadline).toISOString().slice(0, 10) : "",
      );
      setAiDescription(a.aiDescription || "");
      setTotalEstimatedHours(a.totalEstimatedHours || 0);
      setRealisticDays(a.realisticDays || 0);

      setSubtasks(data.subtasks || []);
    } catch (err) {
      console.error("Failed to fetch assignment", err);
      setError("Failed to load assignment details.");
    } finally {
      setLoading(false);
    }
  };

  const handleSubtaskChange = (index, field, value) => {
    const updated = [...subtasks];
    updated[index][field] = value;
    setSubtasks(updated);
  };

  const handleAddSubtask = () => {
    setSubtasks([
      ...subtasks,
      {
        title: "",
        subDescription: "",
        estimatedHours: 1,
        difficultyLevel: "Medium",
        completed: false,
      },
    ]);
  };

  const handleRemoveSubtask = (index) => {
    const updated = subtasks.filter((_, i) => i !== index);
    setSubtasks(updated);
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      setError(null);

      // Filter out subtasks with no title to prevent blank entries
      const cleanedSubtasks = subtasks.filter((s) => s.title.trim() !== "");

      await api.put(`/assignments/${id}`, {
        title,
        course,
        deadline,
        aiDescription,
        totalEstimatedHours,
        realisticDays,
        subtasks: cleanedSubtasks,
      });

      navigate(`/assignments/${id}`);
    } catch (err) {
      console.error("Save failed", err);
      setError(
        err.response?.data?.message || "Failed to save assignment details.",
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <Loader2 className="w-10 h-10 text-purple-600 animate-spin mb-4" />
        <p className="text-slate-500 font-medium animate-pulse">
          Loading assignment data...
        </p>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8 max-w-4xl mx-auto animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <button
          onClick={() => navigate(`/assignments/${id}`)}
          className="group flex items-center gap-2 text-slate-500 hover:text-purple-600 font-medium transition-colors w-fit"
        >
          <div className="p-2 bg-slate-100 rounded-full group-hover:bg-purple-100 transition-colors">
            <ArrowLeft className="w-4 h-4" />
          </div>
          Cancel and Return
        </button>

        <button
          onClick={handleSave}
          disabled={saving || !title.trim()}
          className="flex items-center gap-2 bg-purple-600 hover:bg-purple-700 text-white px-5 py-2.5 rounded-lg font-medium shadow-sm transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {saving ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Save className="w-4 h-4" />
          )}
          {saving ? "Saving..." : "Save Changes"}
        </button>
      </div>

      {error && (
        <div className="bg-red-50 text-red-600 border border-red-200 p-4 rounded-lg mb-6 shadow-sm">
          {error}
        </div>
      )}

      <div className="space-y-6">
        {/* Assignment Details Card */}
        <Card className="border border-slate-200 shadow-xl shadow-slate-200/40 bg-white overflow-hidden rounded-2xl">
          <CardHeader className="bg-slate-50 border-b border-slate-100 px-6 py-6">
            <CardTitle className="text-xl font-bold text-slate-800">
              Edit Assignment Details
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">
                  Assignment Title *
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-purple-500 focus:outline-none transition-all"
                  placeholder="e.g., Final Physics Report"
                  required
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">
                  Course
                </label>
                <input
                  type="text"
                  value={course}
                  onChange={(e) => setCourse(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-purple-500 focus:outline-none transition-all"
                  placeholder="e.g., PHY101"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">
                  Due Date
                </label>
                <input
                  type="date"
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-purple-500 focus:outline-none transition-all"
                />
              </div>
            </div>

            <div className="space-y-2 pt-2">
              <label className="text-sm font-semibold text-slate-700">
                AI Description / Notes
              </label>
              <textarea
                rows={3}
                value={aiDescription}
                onChange={(e) => setAiDescription(e.target.value)}
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-purple-500 focus:outline-none resize-none transition-all text-sm"
                placeholder="Brief description or AI-generated summary..."
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">
                  Total Estimated Hours
                </label>
                <input
                  type="number"
                  min="0"
                  value={totalEstimatedHours}
                  onChange={(e) =>
                    setTotalEstimatedHours(parseFloat(e.target.value) || 0)
                  }
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-purple-500 focus:outline-none transition-all"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">
                  Realistic Days Remaining
                </label>
                <input
                  type="number"
                  min="0"
                  value={realisticDays}
                  onChange={(e) =>
                    setRealisticDays(parseFloat(e.target.value) || 0)
                  }
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-purple-500 focus:outline-none transition-all"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Subtasks Editing Section */}
        <Card className="border border-slate-200 shadow-xl shadow-slate-200/40 bg-white overflow-hidden rounded-2xl">
          <CardHeader className="bg-slate-50 border-b border-slate-100 px-6 py-6 flex flex-row items-center justify-between">
            <CardTitle className="text-xl font-bold text-slate-800">
              Edit Subtasks
            </CardTitle>
            <button
              onClick={handleAddSubtask}
              className="flex items-center gap-1.5 bg-white border border-slate-200 text-slate-700 px-3 py-1.5 rounded-lg text-sm font-semibold hover:border-purple-300 hover:text-purple-700 shadow-sm transition-all"
            >
              <Plus className="w-4 h-4" />
              Add Subtask
            </button>
          </CardHeader>
          <CardContent className="p-6 space-y-4">
            {subtasks.length === 0 ? (
              <div className="text-center py-8 text-slate-500 border border-dashed border-slate-300 rounded-xl bg-slate-50">
                <p>No subtasks found.</p>
                <p className="text-sm mt-1">
                  Click "Add Subtask" above to create one.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {subtasks.map((task, index) => (
                  <div
                    key={index}
                    className="p-4 bg-white border border-slate-200 rounded-xl shadow-sm relative group hover:border-purple-200 transition-colors"
                  >
                    <button
                      onClick={() => handleRemoveSubtask(index)}
                      className="absolute top-4 right-4 text-slate-400 hover:text-red-500 transition-colors p-1"
                      title="Remove Subtask"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>

                    <div className="pr-10 grid grid-cols-1 md:grid-cols-4 gap-4">
                      <div className="md:col-span-3 space-y-3">
                        <div className="space-y-1.5">
                          <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                            Task Title *
                          </label>
                          <input
                            type="text"
                            value={task.title}
                            onChange={(e) =>
                              handleSubtaskChange(
                                index,
                                "title",
                                e.target.value,
                              )
                            }
                            placeholder="e.g., Read Chapter 1"
                            className="w-full p-2 bg-slate-50 border border-slate-200 rounded-md focus:ring-2 focus:ring-purple-500 focus:outline-none text-sm transition-all"
                            required
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                            Description
                          </label>
                          <textarea
                            rows={2}
                            value={task.subDescription}
                            onChange={(e) =>
                              handleSubtaskChange(
                                index,
                                "subDescription",
                                e.target.value,
                              )
                            }
                            placeholder="Optional details about this step..."
                            className="w-full p-2 bg-slate-50 border border-slate-200 rounded-md focus:ring-2 focus:ring-purple-500 focus:outline-none text-sm resize-none transition-all"
                          />
                        </div>
                      </div>

                      <div className="space-y-3">
                        <div className="space-y-1.5">
                          <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                            Est. Hours
                          </label>
                          <input
                            type="number"
                            min="0.5"
                            step="0.5"
                            value={task.estimatedHours}
                            onChange={(e) =>
                              handleSubtaskChange(
                                index,
                                "estimatedHours",
                                parseFloat(e.target.value) || 0,
                              )
                            }
                            className="w-full p-2 bg-slate-50 border border-slate-200 rounded-md focus:ring-2 focus:ring-purple-500 focus:outline-none text-sm transition-all"
                          />
                        </div>
                        <div className="pt-2 flex items-center gap-2">
                          <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 cursor-pointer flex items-center gap-2">
                            <input
                              type="checkbox"
                              checked={task.completed}
                              onChange={(e) =>
                                handleSubtaskChange(
                                  index,
                                  "completed",
                                  e.target.checked,
                                )
                              }
                              className="w-4 h-4 text-purple-600 rounded focus:ring-purple-500 border-slate-300"
                            />
                            Mark Completed
                          </label>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
