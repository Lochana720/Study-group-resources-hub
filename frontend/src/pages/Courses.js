import { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  Plus, Sparkles, Calendar, Circle, 
  Trash2, Filter, ChevronDown, ChevronUp, Flame
} from 'lucide-react';

const API_URL = 'http://localhost:5000/api';

const Assignments = () => {
  const [assignments, setAssignments] = useState([]);
  const [filter, setFilter] = useState('All'); // All, High, Incomplete
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Form State
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [priority, setPriority] = useState('Medium');
  const [subtasks, setSubtasks] = useState([]);
  const [isAiLoading, setIsAiLoading] = useState(false);

  useEffect(() => {
    fetchAssignments();
  }, []);

  const fetchAssignments = async () => {
    try {
      const res = await axios.get(`${API_URL}/assignments`);
      setAssignments(res.data);
    } catch (err) {
      console.error("Failed to fetch assignments");
    }
  };

  // --- AI BREAKDOWN ---
  const handleAiGenerate = async () => {
    if (!description) return alert("Please enter a description first!");
    setIsAiLoading(true);
    try {
      const res = await axios.post(`${API_URL}/ai-breakdown`, { description });
      // Map the string/object array to the schema format
      const steps = res.data.steps.map(step => ({ title: step.title, completed: false }));
      setSubtasks(steps);
    } catch (err) {
      alert("AI Service Error");
    }
    setIsAiLoading(false);
  };

  const handleSave = async () => {
    if (!title) return alert("Title is required");
    const newAssignment = {
      title,
      description,
      dueDate,
      priority,
      subtasks
    };
    await axios.post(`${API_URL}/assignments`, newAssignment);
    resetForm();
    fetchAssignments();
  };

  const toggleSubtask = async (taskId, subtaskId) => {
    // Optimistic Update
    const updated = assignments.map(task => {
      if (task._id === taskId) {
        return {
          ...task,
          subtasks: task.subtasks.map(s => 
            s._id === subtaskId ? { ...s, completed: !s.completed } : s
          )
        };
      }
      return task;
    });
    setAssignments(updated);

    // API Call
    await axios.put(`${API_URL}/assignments/${taskId}/subtask`, { subtaskId });
  };

  const resetForm = () => {
    setTitle('');
    setDescription('');
    setDueDate('');
    setPriority('Medium');
    setSubtasks([]);
    setIsModalOpen(false);
  };

  // Filter Logic
  const filteredAssignments = assignments.filter(task => {
    if (filter === 'High') return task.priority === 'High';
    if (filter === 'Incomplete') return task.subtasks.some(s => !s.completed);
    return true;
  });

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Assignments</h1>
          <p className="text-gray-500">Manage tasks and use AI to plan your work.</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 bg-indigo-600 text-white px-5 py-2.5 rounded-xl font-bold shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition"
        >
          <Plus size={20} /> Add Assignment
        </button>
      </div>

      {/* FILTERS */}
      <div className="flex gap-2 border-b border-gray-200 pb-4 overflow-x-auto">
        {['All', 'High', 'Incomplete'].map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-1.5 rounded-full text-sm font-semibold whitespace-nowrap transition ${
              filter === f 
              ? 'bg-gray-800 text-white' 
              : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {/* ASSIGNMENT LIST */}
      <div className="grid grid-cols-1 gap-4">
        {filteredAssignments.map(task => (
          <AssignmentCard key={task._id} task={task} onToggle={toggleSubtask} />
        ))}
        {filteredAssignments.length === 0 && (
          <div className="text-center py-10 text-gray-400 bg-white rounded-xl border border-dashed border-gray-300">
            No assignments found.
          </div>
        )}
      </div>

      {/* --- CREATE MODAL --- */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto p-6 animate-in fade-in zoom-in duration-200">
            <h2 className="text-xl font-bold mb-4">New Assignment</h2>
            
            <div className="space-y-4">
              {/* Title */}
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Title</label>
                <input 
                  className="w-full border border-gray-300 rounded-lg p-2.5 focus:ring-2 focus:ring-indigo-500 outline-none"
                  placeholder="e.g. History Research Paper"
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                />
              </div>

              {/* Priority & Date */}
              <div className="flex gap-4">
                <div className="flex-1">
                  <label className="block text-sm font-bold text-gray-700 mb-1">Due Date</label>
                  <input 
                    type="date" 
                    className="w-full border border-gray-300 rounded-lg p-2.5"
                    value={dueDate}
                    onChange={e => setDueDate(e.target.value)}
                  />
                </div>
                <div className="flex-1">
                  <label className="block text-sm font-bold text-gray-700 mb-1">Priority</label>
                  <select 
                    className="w-full border border-gray-300 rounded-lg p-2.5"
                    value={priority}
                    onChange={e => setPriority(e.target.value)}
                  >
                    <option>Low</option>
                    <option>Medium</option>
                    <option>High</option>
                  </select>
                </div>
              </div>

              {/* Description & AI */}
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">
                  Description / Instructions
                </label>
                <textarea 
                  className="w-full border border-gray-300 rounded-lg p-3 h-24 resize-none text-sm"
                  placeholder="Paste your assignment brief here..."
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                />
                <button 
                  onClick={handleAiGenerate}
                  disabled={isAiLoading || !description}
                  className="mt-2 w-full flex items-center justify-center gap-2 bg-gradient-to-r from-violet-600 to-indigo-600 text-white py-2 rounded-lg font-bold text-sm hover:opacity-90 disabled:opacity-50 transition"
                >
                  {isAiLoading ? <Sparkles className="animate-spin" size={16}/> : <Sparkles size={16}/>}
                  {isAiLoading ? "Analyzing..." : "Auto-Generate Subtasks with AI"}
                </button>
              </div>

              {/* Generated Steps */}
              {subtasks.length > 0 && (
                <div className="bg-indigo-50 p-4 rounded-xl border border-indigo-100">
                  <h3 className="text-xs font-bold text-indigo-800 uppercase mb-2">Suggested Plan</h3>
                  <ul className="space-y-2">
                    {subtasks.map((step, i) => (
                      <li key={i} className="flex gap-2 text-sm text-indigo-900 bg-white p-2 rounded border border-indigo-100 shadow-sm">
                        <span className="font-bold text-indigo-400">{i+1}.</span> {step.title}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* Footer Buttons */}
            <div className="flex gap-3 mt-8 pt-4 border-t border-gray-100">
              <button onClick={resetForm} className="flex-1 py-2.5 text-gray-500 font-bold hover:bg-gray-50 rounded-lg">Cancel</button>
              <button onClick={handleSave} className="flex-1 py-2.5 bg-gray-900 text-white font-bold rounded-lg hover:bg-gray-800">Save Task</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// --- SUB-COMPONENT: CARD ---
const AssignmentCard = ({ task, onToggle }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  
  // Progress Calc
  const total = task.subtasks.length;
  const completed = task.subtasks.filter(s => s.completed).length;
  const progress = total === 0 ? 0 : Math.round((completed / total) * 100);

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden transition hover:shadow-md">
      <div className="p-5">
        <div className="flex justify-between items-start mb-2">
          <div>
            <div className="flex items-center gap-2 mb-1">
              {task.priority === 'High' && <Flame size={16} className="text-red-500 fill-red-500" />}
              <h3 className="font-bold text-lg text-gray-800">{task.title}</h3>
            </div>
            <div className="text-sm text-gray-500 flex items-center gap-3">
              <span className="flex items-center gap-1"><Calendar size={14}/> {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'No Date'}</span>
              <span className={`px-2 py-0.5 rounded text-xs font-bold ${
                task.priority === 'High' ? 'bg-red-50 text-red-600' : 
                task.priority === 'Medium' ? 'bg-orange-50 text-orange-600' : 'bg-blue-50 text-blue-600'
              }`}>{task.priority}</span>
            </div>
          </div>
          <div className="text-right">
             <span className="text-2xl font-bold text-indigo-600">{progress}%</span>
             <p className="text-xs text-gray-400">Complete</p>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-gray-100 h-1.5 rounded-full mt-3 mb-4">
          <div className="bg-indigo-600 h-1.5 rounded-full transition-all duration-500" style={{ width: `${progress}%` }}></div>
        </div>

        {/* Expand Button */}
        <button 
          onClick={() => setIsExpanded(!isExpanded)}
          className="w-full flex items-center justify-center gap-1 text-xs font-semibold text-gray-400 hover:text-indigo-600 py-1"
        >
          {isExpanded ? 'Hide Subtasks' : `View ${total} Subtasks`}
          {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
        </button>
      </div>

      {/* EXPANDABLE AREA */}
      {isExpanded && (
        <div className="bg-gray-50 border-t border-gray-100 p-4 space-y-2">
          {task.subtasks.map(sub => (
            <div 
              key={sub._id} 
              onClick={() => onToggle(task._id, sub._id)}
              className="flex items-center gap-3 p-2 bg-white rounded border border-gray-200 cursor-pointer hover:border-indigo-300 transition"
            >
              <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                sub.completed ? 'bg-green-500 border-green-500' : 'border-gray-300'
              }`}>
                {sub.completed && <checkCircle size={12} className="text-white" />}
              </div>
              <span className={`text-sm ${sub.completed ? 'line-through text-gray-400' : 'text-gray-700'}`}>
                {sub.title}
              </span>
            </div>
          ))}
          {task.subtasks.length === 0 && <p className="text-sm text-gray-400 italic text-center">No subtasks. Add some!</p>}
        </div>
      )}
    </div>
  );
};

export default Assignments;