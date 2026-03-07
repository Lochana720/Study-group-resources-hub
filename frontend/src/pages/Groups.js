import { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  Users, Plus, FolderOpen, Link as LinkIcon, 
  CheckCircle, Circle, ArrowRight, Copy, Hash, MoreVertical, Trash2
} from 'lucide-react';

const API_URL = 'http://localhost:5000/api/groups';

const Groups = ({ user }) => {
  const [groups, setGroups] = useState([]);
  const [activeGroup, setActiveGroup] = useState(null);
  
  // Modal States
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showJoinModal, setShowJoinModal] = useState(false);
  const [newGroupName, setNewGroupName] = useState('');
  const [joinCode, setJoinCode] = useState('');

  // Task/Resource Input States
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newResourceTitle, setNewResourceTitle] = useState('');
  const [newResourceLink, setNewResourceLink] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) fetchGroups();
  }, [user]);

  const fetchGroups = async () => {
    try {
      const res = await axios.get(`${API_URL}/user/${user._id}`);
      setGroups(res.data);
      if (res.data.length > 0 && !activeGroup) {
        setActiveGroup(res.data[0]);
      }
    } catch (err) {
      console.error("Error fetching groups:", err);
    }
  };

  // --- ACTIONS ---

  const handleCreateGroup = async () => {
    if (!newGroupName) return;
    try {
      await axios.post(API_URL, { name: newGroupName, userId: user._id });
      setNewGroupName('');
      setShowCreateModal(false);
      fetchGroups();
    } catch (err) {
      alert("Failed to create group");
    }
  };

  const handleJoinGroup = async () => {
    if (!joinCode) return;
    try {
      await axios.post(`${API_URL}/join`, { inviteCode: joinCode, userId: user._id });
      setJoinCode('');
      setShowJoinModal(false);
      fetchGroups();
    } catch (err) {
      alert(err.response?.data?.message || "Join failed");
    }
  };

  const handleAddTask = async () => {
    if (!newTaskTitle) return;
    try {
      const res = await axios.post(`${API_URL}/${activeGroup._id}/tasks`, {
        title: newTaskTitle,
        assignedTo: user._id
      });
      setActiveGroup(res.data); 
      setNewTaskTitle('');
    } catch (err) {
      console.error(err);
    }
  };

  const moveTask = async (taskId, newStatus) => {
    // Optimistic update
    const updatedTasks = activeGroup.tasks.map(t => 
      t._id === taskId ? { ...t, status: newStatus } : t
    );
    setActiveGroup({ ...activeGroup, tasks: updatedTasks });

    await axios.put(`${API_URL}/${activeGroup._id}/tasks/${taskId}`, { status: newStatus });
  };

  const handleAddResource = async () => {
    if (!newResourceTitle || !newResourceLink) return;
    try {
      const res = await axios.post(`${API_URL}/${activeGroup._id}/resources`, {
        title: newResourceTitle,
        link: newResourceLink,
        addedBy: user._id
      });
      setActiveGroup(res.data);
      setNewResourceTitle('');
      setNewResourceLink('');
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="flex flex-col md:flex-row h-[calc(100vh-100px)] gap-6">
      
      {/* --- LEFT SIDEBAR: GROUP LIST --- */}
      <div className="w-full md:w-1/4 min-w-[250px] flex flex-col gap-4">
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 h-full flex flex-col">
          <h2 className="font-bold text-gray-700 mb-4 flex items-center gap-2">
            <Users size={20} className="text-indigo-600" /> My Groups
          </h2>
          
          <div className="flex-1 overflow-y-auto space-y-2 pr-2">
            {groups.map(group => (
              <div 
                key={group._id}
                onClick={() => setActiveGroup(group)}
                className={`p-3 rounded-lg cursor-pointer transition flex items-center justify-between group ${
                  activeGroup?._id === group._id 
                    ? 'bg-indigo-50 text-indigo-700 border border-indigo-200 font-medium' 
                    : 'hover:bg-gray-50 text-gray-600 border border-transparent'
                }`}
              >
                <span className="truncate">{group.name}</span>
                {activeGroup?._id === group._id && <ArrowRight size={16} />}
              </div>
            ))}
            {groups.length === 0 && (
              <div className="text-center py-8 text-gray-400 text-sm">
                No groups yet. Join or create one!
              </div>
            )}
          </div>
          
          <div className="mt-4 pt-4 border-t border-gray-100 flex flex-col gap-2">
            <button 
              onClick={() => setShowCreateModal(true)}
              className="w-full py-2.5 bg-indigo-600 text-white text-sm font-bold rounded-lg hover:bg-indigo-700 transition flex items-center justify-center gap-2"
            >
              <Plus size={16} /> Create Group
            </button>
            <button 
              onClick={() => setShowJoinModal(true)}
              className="w-full py-2.5 bg-white border border-gray-300 text-gray-700 text-sm font-bold rounded-lg hover:bg-gray-50 transition flex items-center justify-center gap-2"
            >
              <Hash size={16} /> Join via Code
            </button>
          </div>
        </div>
      </div>

      {/* --- RIGHT: ACTIVE GROUP DASHBOARD --- */}
      <div className="flex-1 flex flex-col gap-6 overflow-hidden min-h-[500px]">
        {activeGroup ? (
          <>
            {/* GROUP HEADER */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                  {activeGroup.name}
                  <span className="bg-indigo-100 text-indigo-700 text-xs px-2 py-1 rounded-full">
                    {activeGroup.members.length} Members
                  </span>
                </h1>
                <p className="text-gray-500 text-sm mt-1">Collaborate, share tasks, and track resources.</p>
              </div>
              
              <div className="bg-gray-50 px-4 py-2 rounded-lg border border-gray-200 flex items-center gap-3">
                <span className="text-xs font-bold text-gray-500 uppercase">Invite Code</span>
                <span className="font-mono text-lg font-bold text-indigo-600 tracking-widest">{activeGroup.inviteCode}</span>
                <button 
                  onClick={() => {
                    navigator.clipboard.writeText(activeGroup.inviteCode);
                    alert("Code copied!");
                  }} 
                  className="text-gray-400 hover:text-indigo-600 transition"
                  title="Copy Code"
                >
                  <Copy size={18} />
                </button>
              </div>
            </div>

            {/* CONTENT GRID */}
            <div className="flex-1 flex flex-col lg:flex-row gap-6 min-h-0">
              
              {/* TASK BOARD */}
              <div className="flex-1 bg-white p-6 rounded-xl shadow-sm border border-gray-200 flex flex-col h-full">
                <h3 className="font-bold text-gray-700 mb-4 flex items-center gap-2">
                  <FolderOpen size={20} className="text-indigo-600" /> Shared Tasks
                </h3>
                
                {/* Add Task Input */}
                <div className="flex gap-2 mb-4">
                  <input 
                    className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
                    placeholder="Add a new task..."
                    value={newTaskTitle}
                    onChange={(e) => setNewTaskTitle(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleAddTask()}
                  />
                  <button 
                    onClick={handleAddTask} 
                    className="bg-indigo-600 text-white px-3 rounded-lg hover:bg-indigo-700 transition"
                  >
                    <Plus size={20} />
                  </button>
                </div>

                <div className="flex-1 overflow-y-auto space-y-2 pr-2">
                  {activeGroup.tasks.map(task => (
                    <div 
                      key={task._id} 
                      className="p-3 border border-gray-100 rounded-lg flex items-center justify-between group hover:bg-gray-50 transition"
                    >
                      <div className="flex items-center gap-3">
                        <button 
                          onClick={() => moveTask(task._id, task.status === 'Done' ? 'To Do' : 'Done')}
                          className={`transition-colors ${
                            task.status === 'Done' ? "text-green-500" : "text-gray-300 hover:text-indigo-500"
                          }`}
                        >
                          {task.status === 'Done' ? <CheckCircle size={20} /> : <Circle size={20} />}
                        </button>
                        <span className={`text-sm ${task.status === 'Done' ? "line-through text-gray-400" : "text-gray-700"}`}>
                          {task.title}
                        </span>
                      </div>
                      <span className={`text-[10px] px-2 py-1 rounded font-bold uppercase ${
                        task.status === 'Done' ? 'bg-green-100 text-green-700' : 'bg-orange-50 text-orange-600'
                      }`}>
                        {task.status}
                      </span>
                    </div>
                  ))}
                  {activeGroup.tasks.length === 0 && (
                    <div className="text-center py-10 text-gray-400 text-sm italic">
                      No tasks yet. Start collaborating!
                    </div>
                  )}
                </div>
              </div>

              {/* RESOURCES PANEL */}
              <div className="w-full lg:w-1/3 bg-white p-6 rounded-xl shadow-sm border border-gray-200 flex flex-col h-full">
                <h3 className="font-bold text-gray-700 mb-4 flex items-center gap-2">
                  <LinkIcon size={20} className="text-indigo-600" /> Resources
                </h3>
                
                {/* Add Resource Form */}
                <div className="space-y-3 mb-4 bg-gray-50 p-4 rounded-lg border border-gray-100">
                  <input 
                    className="w-full border border-gray-300 rounded px-3 py-2 text-xs focus:outline-indigo-500"
                    placeholder="Resource Title (e.g. Slide Deck)"
                    value={newResourceTitle}
                    onChange={(e) => setNewResourceTitle(e.target.value)}
                  />
                  <input 
                    className="w-full border border-gray-300 rounded px-3 py-2 text-xs focus:outline-indigo-500"
                    placeholder="URL (https://...)"
                    value={newResourceLink}
                    onChange={(e) => setNewResourceLink(e.target.value)}
                  />
                  <button 
                    onClick={handleAddResource} 
                    className="w-full bg-white border border-gray-300 text-gray-700 text-xs font-bold py-2 rounded hover:bg-gray-100 transition shadow-sm"
                  >
                    Add Link
                  </button>
                </div>

                <div className="flex-1 overflow-y-auto space-y-3 pr-2">
                  {activeGroup.resources.map((res, i) => (
                    <a 
                      key={i} 
                      href={res.link} 
                      target="_blank" 
                      rel="noreferrer"
                      className="block p-3 border border-gray-100 rounded-lg hover:border-indigo-300 hover:shadow-sm transition bg-white group"
                    >
                      <div className="flex justify-between items-start">
                        <div className="font-bold text-gray-700 text-sm truncate group-hover:text-indigo-600 transition">
                          {res.title}
                        </div>
                        <LinkIcon size={12} className="text-gray-300 group-hover:text-indigo-400" />
                      </div>
                      <div className="text-xs text-gray-400 truncate mt-1">{res.link}</div>
                    </a>
                  ))}
                  {activeGroup.resources.length === 0 && (
                    <div className="text-center py-6 text-gray-400 text-xs">
                      No resources added.
                    </div>
                  )}
                </div>
              </div>

            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-gray-400 bg-white rounded-xl border border-dashed border-gray-300">
            <Users size={48} className="mb-4 text-gray-200" />
            <p className="text-lg font-medium text-gray-500">No Group Selected</p>
            <p className="text-sm">Select a group from the sidebar or create a new one.</p>
          </div>
        )}
      </div>

      {/* --- CREATE MODAL --- */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white p-6 rounded-2xl shadow-xl w-full max-w-sm animate-in fade-in zoom-in duration-200">
            <h3 className="font-bold text-xl mb-1 text-gray-800">Create New Group</h3>
            <p className="text-gray-500 text-sm mb-4">Start a new team for your project.</p>
            
            <input 
              className="w-full border border-gray-300 rounded-lg p-3 mb-6 focus:ring-2 focus:ring-indigo-500 outline-none"
              placeholder="Group Name (e.g. ITPM Project)"
              value={newGroupName}
              onChange={(e) => setNewGroupName(e.target.value)}
              autoFocus
            />
            <div className="flex gap-3">
              <button 
                onClick={() => setShowCreateModal(false)} 
                className="flex-1 py-2.5 text-gray-600 font-bold hover:bg-gray-100 rounded-lg transition"
              >
                Cancel
              </button>
              <button 
                onClick={handleCreateGroup} 
                className="flex-1 py-2.5 bg-indigo-600 text-white font-bold rounded-lg hover:bg-indigo-700 transition shadow-lg shadow-indigo-200"
              >
                Create Group
              </button>
            </div>
          </div>
        </div>
      )}

      {/* --- JOIN MODAL --- */}
      {showJoinModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white p-6 rounded-2xl shadow-xl w-full max-w-sm animate-in fade-in zoom-in duration-200">
            <h3 className="font-bold text-xl mb-1 text-gray-800">Join a Group</h3>
            <p className="text-gray-500 text-sm mb-4">Enter the invite code shared by your peer.</p>
            
            <input 
              className="w-full border border-gray-300 rounded-lg p-3 mb-6 focus:ring-2 focus:ring-green-500 outline-none uppercase font-mono tracking-widest text-center"
              placeholder="AB12XY"
              value={joinCode}
              onChange={(e) => setJoinCode(e.target.value)}
              autoFocus
            />
            <div className="flex gap-3">
              <button 
                onClick={() => setShowJoinModal(false)} 
                className="flex-1 py-2.5 text-gray-600 font-bold hover:bg-gray-100 rounded-lg transition"
              >
                Cancel
              </button>
              <button 
                onClick={handleJoinGroup} 
                className="flex-1 py-2.5 bg-green-600 text-white font-bold rounded-lg hover:bg-green-700 transition shadow-lg shadow-green-200"
              >
                Join Group
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default Groups;