import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../utils/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Calendar } from "lucide-react";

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
    const res = await api.post("/assignments/ai-breakdown", {
      description,
    });
    setAiData(res.data);
    setLoading(false);
  };

  const saveAssignment = async () => {
    const payload = {
      title: aiData.title,
      course: "General",
      description,
      deadline: aiData.extractedDeadline || null,
      subtasks: aiData.subtasks,
    };

    await api.post("/assignments/save", payload);
    await fetchAssignments();
    //setAssignments((prev) => [...prev, payload]);
    setOpen(false);
    setAiData(null);
    setDescription("");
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
        <p className="text-gray-500">Loading assignments...</p>
      ) : assignments.length === 0 ? (
        <p className="text-gray-500">No assignments yet.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {assignments.map((a) => (
            <Card
              key={a._id}
              className="border-0 shadow-card transition-all duration-300 hover:shadow-glow hover:-translate-y-1 cursor-pointer h-full"
            >
              <div
                onClick={() => navigate(`/assignments/${a._id}`)}
                className="border rounded-xl h-full flex flex-col"
              >
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <CardTitle className="text-base">{a.title}</CardTitle>
                      <p className="text-sm text-muted-foreground mt-1">
                        {a.course}
                      </p>
                    </div>
                    <Badge variant="secondary" className="text-xs">
                      {a.deadline ? "Overdue" : "In Progress"}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div>
                    <div className="flex justify-between text-xs text-muted-foreground mb-1.5">
                      <span>Progress</span>
                    </div>
                    <Progress
                      value={
                        a.completed && a.subtaskCount > 0
                          ? Math.floor((a.completed / a.subtaskCount) * 100)
                          : 0
                      }
                      className="h-2"
                    />
                    <p className="text-sm text-gray-600 mt-1">
                      Subtasks: <b>{a.subtaskCount}</b>
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Calendar className="h-3.5 w-3.5" />
                    <span>
                      Due{" "}
                      {a.deadline
                        ? new Date(a.deadline).toLocaleDateString()
                        : "No Deadline"}
                    </span>
                  </div>
                </CardContent>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Dialog */}
      {open && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center">
          <div className="bg-white p-6 rounded-xl w-full max-w-2xl">
            <h2 className="text-xl font-bold mb-4">New Assignment</h2>

            <textarea
              className="w-full p-3 border rounded mb-4"
              rows="4"
              placeholder="Enter assignment description..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />

            <button
              onClick={generateAI}
              className="bg-purple-600 text-white px-4 py-2 rounded"
            >
              {loading ? "Analyzing..." : "AI Breakdown"}
            </button>

            {/* AI Output */}
            {aiData && (
              <div className="mt-4 space-y-3">
                <input
                  className="w-full p-2 border rounded"
                  value={aiData.title}
                  onChange={(e) =>
                    setAiData({ ...aiData, title: e.target.value })
                  }
                />

                <p className="text-sm">
                  <b>Complexity:</b> {aiData.complexity}
                </p>
                <p className="text-sm">
                  <b>Realistic Deadline:</b> {aiData.realisticDeadline}
                </p>

                {/* Subtasks */}
                {aiData.subtasks.map((task, idx) => (
                  <div key={idx} className="flex gap-2">
                    <input
                      className="flex-1 p-2 border rounded"
                      value={task.title}
                      onChange={(e) => {
                        const updated = [...aiData.subtasks];
                        updated[idx].title = e.target.value;
                        setAiData({ ...aiData, subtasks: updated });
                      }}
                    />
                    <input
                      type="number"
                      className="w-24 p-2 border rounded"
                      value={task.estimatedHours}
                      onChange={(e) => {
                        const updated = [...aiData.subtasks];
                        updated[idx].estimatedHours = e.target.value;
                        setAiData({ ...aiData, subtasks: updated });
                      }}
                    />
                    <button
                      onClick={() => {
                        const updated = aiData.subtasks.filter(
                          (_, i) => i !== idx,
                        );
                        setAiData({ ...aiData, subtasks: updated });
                      }}
                      className="text-red-500"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Actions */}
            <div className="flex justify-end gap-3 mt-6">
              <button onClick={() => setOpen(false)}>Cancel</button>
              {aiData && (
                <button
                  onClick={saveAssignment}
                  className="bg-green-600 text-white px-4 py-2 rounded"
                >
                  Save Assignment
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
