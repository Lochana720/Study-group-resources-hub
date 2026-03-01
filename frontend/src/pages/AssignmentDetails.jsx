import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../utils/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Calendar, Clock } from "lucide-react";

export default function AssignmentDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [assignment, setAssignment] = useState(null);
  const [subtasks, setSubtasks] = useState([]);

  useEffect(() => {
    fetchAssignment();
  }, []);

  const fetchAssignment = async () => {
    const res = await api.get(`/assignments/${id}`);
    setAssignment(res.data.assignment);
    setSubtasks(res.data.subtasks);
  };

  const completed = subtasks.filter((s) => s.completed).length;

  if (!assignment) return <p className="p-6">Loading...</p>;

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <div className="flex justify-between items-center mb-6 text-2xl font-bold">
        <h1>Assignment Details</h1>
      </div>
      {/*  
      <h1 className="text-2xl font-bold">{assignment.title}</h1>
      <p className="text-gray-600">{assignment.course}</p>

      <h2 className="mt-6 font-semibold">Subtasks</h2>
      <ul className="mt-2 space-y-2">
        {subtasks.map((s) => (
          <li key={s._id} className="border p-3 rounded">
            {s.title} — {s.estimatedHours}h
          </li>
        ))}
      </ul>

      <div className="flex gap-3 mt-8">
        <button
          onClick={() => navigate(`/assignments/edit/${id}`)}
          className="bg-blue-600 text-white px-4 py-2 rounded"
        >
          Edit
        </button>
      </div>
      */}
      <button
        onClick={() => navigate("/assignments")}
        className="bg-gray-600 text-white px-4 py-2 rounded mb-4"
      >
        back
      </button>
      <div className="mx-auto max-w-5xl space-y-6">
        <Card className="border-0 shadow-card">
          <CardHeader>
            <div className="flex items-start justify-between gap-4">
              <div>
                <CardTitle className="text-xl">{assignment.title}</CardTitle>
                <p className="text-sm text-muted-foreground mt-1">
                  {assignment.course}
                </p>
              </div>
              <Badge
                variant="secondary"
                className="bg-secondary text-secondary-foreground"
              >
                In Progress
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
              <div className="flex items-center gap-1.5">
                <Calendar className="h-4 w-4" />
                <span>
                  Due{" "}
                  {assignment.deadline
                    ? new Date(assignment.deadline).toLocaleDateString()
                    : "No Deadline"}
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <Clock className="h-4 w-4" />
                <span>
                  {completed}/{subtasks.length} completed
                </span>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="font-medium">Progress</span>
                <span className="text-muted-foreground">
                  {Math.floor((completed / subtasks.length) * 100)}%
                </span>
              </div>
              <Progress
                value={Math.floor((completed / subtasks.length) * 100)}
                className="h-3"
              />
            </div>

            <div className="space-y-2">
              <h3 className="font-semibold">Subtasks</h3>
              <div className="space-y-2">
                {subtasks.map((s) => (
                  <div
                    key={s._id}
                    className="flex items-center gap-3 rounded-lg border p-3 transition-colors hover:bg-muted/50"
                  >
                    <span
                      className={`text-sm ${s.completed ? "line-through text-muted-foreground" : ""}`}
                    >
                      {s.title}
                    </span>
                  </div>
                ))}
              </div>
            </div>
            <button
              onClick={() => navigate(`/assignments/edit/${id}`)}
              className="bg-blue-600 text-white px-4 py-2 rounded"
            >
              Edit
            </button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
