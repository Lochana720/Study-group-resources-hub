import { useState, useRef, useEffect } from "react";
import { Headphones, X, Send } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import api from "../../utils/api";

const AIAssignmentChatbot = () => {
  const location = useLocation();
  
  // Get page-specific initial message
  const getPageContext = () => {
    const path = location.pathname;
    
    if (path.includes('/dashboard')) {
      return {
        title: "Dashboard Guide",
        initialMessage: "👋 Welcome to your Dashboard! I can help you with an overview of your assignments, deadlines, and overall progress. What would you like to know?",
        context: "dashboard"
      };
    } else if (path.includes('/assignments')) {
      return {
        title: "Assignments Helper",
        initialMessage: "📚 Hi! I'm here to help you manage your assignments. I can guide you on creating new assignments, breaking them down into subtasks, and tracking progress. What do you need help with?",
        context: "assignments"
      };
    } else if (path.includes('/calendar')) {
      return {
        title: "Calendar Assistant",
        initialMessage: "📅 Welcome to your Study Calendar! I'm here to help you plan your study schedule, manage deadlines, and organize your tasks. How can I assist you?",
        context: "calendar"
      };
    } else if (path.includes('/priority')) {
      return {
        title: "Priority & Tracking",
        initialMessage: "🎯 Hi! I'm your Priority Management Assistant. I can help you understand task priorities, manage your workload, and optimize your study schedule. What would you like to know?",
        context: "priority"
      };
    } else if (path.includes('/groups')) {
      return {
        title: "Study Groups Guide",
        initialMessage: "👥 Welcome to Study Groups! I can help you find groups, collaborate with classmates, and manage group projects. How can I help?",
        context: "groups"
      };
    } else if (path.includes('/skills-analysis')) {
      return {
        title: "Skills Analysis Helper",
        initialMessage: "📊 Hi! I'm here to help you understand your skill development and progress. I can guide you on improving specific skills and tracking your growth. What would you like to explore?",
        context: "skills"
      };
    } else if (path.includes('/study-materials')) {
      return {
        title: "Study Materials Guide",
        initialMessage: "📖 Welcome to Study Materials! I can help you create flashcards, manage study resources, and organize your learning materials. What do you need?",
        context: "study"
      };
    }
    
    return {
      title: "AI Assistant",
      initialMessage: "👋 Hi! I'm your AI Assignment Guide. I'm here to help you with your academic tasks. What would you like to know?",
      context: "general"
    };
  };

  const pageContext = getPageContext();
  
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: 1,
      type: "bot",
      text: pageContext.initialMessage,
    },
  ]);

  const [inputValue, setInputValue] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);
  const chatRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  // Reset chat when page changes
  useEffect(() => {
    setMessages([
      {
        id: 1,
        type: "bot",
        text: pageContext.initialMessage,
      },
    ]);
  }, [location.pathname]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleClose = () => {
    setIsOpen(false);
  };

 pdf_genarate_skills

  const getGuidanceMessages = (userMessage) => {
    const message = userMessage.toLowerCase();
    const context = pageContext.context;

    // Dashboard context
    if (context === "dashboard") {
      const responses = {
        "overview": {
          type: "bot",
          text: "📊 Dashboard Overview:\n\n• **Active Assignments**: See all your current tasks\n• **Recent Deadlines**: Check what's coming up\n• **Progress Stats**: View your overall performance\n• **Quick Actions**: Add new assignments or access tools\n• **Study Calendar**: See your planned study schedule\n\nClick any section to dive deeper!",
        },
        "recent": {
          type: "bot",
          text: "🔔 Recent Activity:\n\n• Shows your latest completed tasks\n• Displays upcoming deadlines\n• Tracks assignment updates\n• Shows study progress\n\nStay on top of your work with the recent activity feed!",
        },
      };

      for (const [key, response] of Object.entries(responses)) {
        if (message.includes(key)) return response;
      }
      return {
        type: "bot",
        text: "I can help you with:\n• Dashboard overview\n• Recent assignments\n• Deadline management\n• Navigation tips\n\nWhat would you like to know? 😊",
      };
    }

    // Assignments context
    if (context === "assignments") {
      const responses = {
        "add": {
          type: "bot",
          text: "➕ Creating New Assignments:\n\n1. Click '+ Add Assignment' button\n2. Enter assignment title & course\n3. Describe the assignment requirements\n4. AI analyzes and breaks it down\n5. Review subtasks and time estimates\n6. Click 'Save' to create\n\nTip: Be descriptive for better AI breakdown!",
        },
        "subtask": {
          type: "bot",
          text: "✅ Managing Subtasks:\n\n• Click an assignment to expand subtasks\n• Mark subtasks as complete\n• Each subtask shows effort estimate\n• Progress updates automatically\n• Reorder subtasks by dragging\n• Edit subtask details as needed\n\nSmaller tasks = easier tracking!",
        },
        "filter": {
          type: "bot",
          text: "🔍 Filtering Assignments:\n\n• **Status**: Active, Completed, Overdue\n• **Course**: Filter by subject\n• **Priority**: High, Medium, Low\n• **Deadline**: Sort by due date\n\nCustomize your view to focus on what matters!",
        },
      };

      for (const [key, response] of Object.entries(responses)) {
        if (message.includes(key)) return response;
      }
      return {
        type: "bot",
        text: "I can help you with:\n• Adding new assignments\n• Managing subtasks\n• Filtering & organizing\n• Tracking progress\n• Setting deadlines\n\nWhat do you need? 😊",
      };
    }

    // Calendar context
    if (context === "calendar") {
      const responses = {
        "schedule": {
          type: "bot",
          text: "📆 Using the Study Calendar:\n\n1. View month/week/day layouts\n2. See all your assignments and deadlines\n3. Plan your study sessions\n4. Block out focus time\n5. Check task breakdowns per day\n\nSync with your assignments for automatic planning!",
        },
        "deadline": {
          type: "bot",
          text: "📅 Managing Deadlines:\n\n• Red dates = Overdue tasks\n• Blue dates = Upcoming deadlines\n• Green dates = Completed tasks\n• Click any date to see details\n• Drag tasks to reschedule\n\nStay ahead of deadlines!",
        },
        "plan": {
          type: "bot",
          text: "📝 Planning Study Sessions:\n\n1. Identify your deadlines\n2. Work backwards from due dates\n3. Block out study time on calendar\n4. Account for breaks & other tasks\n5. Adjust as needed\n\nGood planning = less stress!",
        },
        "add": {
          type: "bot",
          text: "➕ Adding New Tasks to Calendar:\n\n1. Click the **'+ ADD NEW TASK'** button in the top right.\n2. Or simply **Click on any Date Tile** on the calendar.\n3. Fill in the Title, Description, and Estimated Hours.\n4. Choose if it's a **Study Group** meeting.\n5. Click **'SAVE CHANGES'**.\n\nNote: Remember the **8h/3-Task rule**—you cannot add more if the day is full!",
        },
        "seed": {
          type: "bot",
          text: "✨ Using the 'SEED DEMO DATA' Button:\n\nThis button is designed specifically for your **live presentations** and demos.\n\n• **What it does**: Automatically populates your calendar with realistic university-style tasks (e.g., 'ITPM Proposal', 'System Architecture Exam').\n• **Why use it**: It saves you time during your 2-minute demo by ensuring your calendar looks full and professional without manual entry.\n• **How it works**: It sends a request to the backend to generate and store several sample tasks into your account instantly.",
        },
      };

      for (const [key, response] of Object.entries(responses)) {
        if (message.includes(key)) return response;
      }
      return {
        type: "bot",
        text: "I can help you with:\n• Calendar navigation\n• Scheduling tasks\n• Managing deadlines\n• Planning study sessions\n• Optimizing your calendar\n\nWhat would you like help with? 😊",
      };
    }

    // Priority & Tracking context
    if (context === "priority") {
      const responses = {
        "priority": {
          type: "bot",
          text: "🎯 Understanding Priority Levels:\n\n• **Critical (🔴 Red)**: Score ≥85, DO NOW!\n• **High (🟠 Orange)**: Score 65-84, Soon\n• **Medium (🟡 Yellow)**: Score 45-64, Plan\n• **Low (🟢 Green)**: Score <45, Flexible\n\nFactor in: deadline, difficulty, importance!",
        },
        "tracking": {
          type: "bot",
          text: "📊 Tracking Your Progress:\n\n• Progress bars show % complete\n• Subtasks update your overall progress\n• Risk indicator warns of delays\n• Completion timeline shows workload\n• Daily limits help with planning\n\nMonitor regularly to stay on track!",
        },
        "workload": {
          type: "bot",
          text: "💪 Managing Your Workload:\n\n1. Review daily study limit\n2. Check hours vs. available time\n3. Prioritize critical tasks\n4. Break work into smaller chunks\n5. Take regular breaks\n\nBalance is key to success!",
        },
        "risk": {
          type: "bot",
          text: "⚠️ Risk Indicators:\n\n• Shows likelihood of missing deadline\n• Based on progress & time remaining\n• Red = High risk (start immediately!)\n• Yellow = Moderate risk (plan soon)\n• Green = On track (maintain pace)\n\nAct early to prevent delays!",
        },
      };

      for (const [key, response] of Object.entries(responses)) {
        if (message.includes(key)) return response;
      }
      return {
        type: "bot",
        text: "I can help you with:\n• Priority levels & scoring\n• Progress tracking\n• Workload management\n• Risk assessment\n• Deadline management\n\nWhat do you want to know? 😊",
      };
    }

    // Study Groups context
    if (context === "groups") {
      const responses = {
        "join": {
          type: "bot",
          text: "👥 Joining Study Groups:\n\n1. Browse available groups\n2. Check group description & members\n3. Review meeting schedule\n4. Click 'Join' to become a member\n5. Start collaborating!\n\nChoose groups aligned with your courses!",
        },
        "create": {
          type: "bot",
          text: "➕ Creating a Study Group:\n\n1. Click 'Create New Group'\n2. Name your group\n3. Choose associated course(s)\n4. Set meeting schedule\n5. Add initial members\n6. Invite others to join\n\nBe clear about group goals!",
        },
        "collaborate": {
          type: "bot",
          text: "🤝 Collaborating in Groups:\n\n• Share study materials\n• Discuss assignments together\n• Help each other with concepts\n• Schedule study sessions\n• Exchange notes & resources\n\nCollaboration improves learning!",
        },
      };

      for (const [key, response] of Object.entries(responses)) {
        if (message.includes(key)) return response;
      }
      return {
        type: "bot",
        text: "I can help you with:\n• Joining study groups\n• Creating new groups\n• Collaborating effectively\n• Managing group meetings\n• Finding study partners\n\nHow can I help? 😊",
      };
    }

    // Skills Analysis context
    if (context === "skills") {
      const responses = {
        "dashboard": {
          type: "bot",
          text: "📊 Skills Analysis Dashboard:\n\n• **Overall Progress**: Track completion rate\n• **Consistency**: Measure study patterns\n• **Skills Development**: Monitor 4 key skills\n• **Behavior Analysis**: See your habits\n• **Progress Charts**: Visualize improvement\n\nCongruent tracking helps you improve!",
        },
        "skills": {
          type: "bot",
          text: "💡 Four Key Skills Tracked:\n\n1. **Time Management**: Organizing your schedule\n2. **Research Skills**: Finding & evaluating info\n3. **Technical Skills**: Subject-specific abilities\n4. **Communication**: Expressing ideas clearly\n\nFocus on weaknesses to improve overall!",
        },
        "improvement": {
          type: "bot",
          text: "📈 Improving Your Skills:\n\n1. Identify weak areas\n2. Set specific goals\n3. Practice consistently\n4. Get feedback\n5. Track progress over time\n\nSmall improvements compound over time!",
        },
      };

      for (const [key, response] of Object.entries(responses)) {
        if (message.includes(key)) return response;
      }
      return {
        type: "bot",
        text: "I can help you with:\n• Understanding skill metrics\n• Interpreting analytics\n• Setting improvement goals\n• Tracking skill development\n• Getting suggestions\n\nWhat would you like to explore? 😊",
      };
    }

    // Study Materials context
    if (context === "study") {
      const responses = {
        "flashcards": {
          type: "bot",
          text: "🎴 Creating Flashcards:\n\n1. Click 'Create New' from flashcards\n2. Choose input method (text/file)\n3. Add your learning material\n4. AI generates flashcards automatically\n5. Review and customize as needed\n6. Start studying!\n\nFlashcards = Better retention!",
        },
        "study": {
          type: "bot",
          text: "📖 Using Flashcards:\n\n• Click to flip between questions & answers\n• Shuffle for random order\n• Track progress through deck\n• Export as PDF\n• Review before exams\n\nSpaced repetition improves memory!",
        },
        "organize": {
          type: "bot",
          text: "📚 Organizing Study Materials:\n\n1. Create materials by course\n2. Tag by topic/chapter\n3. Organize by difficulty\n4. Group related concepts\n5. Archive completed topics\n\nGood organization = Easy access!",
        },
      };

      for (const [key, response] of Object.entries(responses)) {
        if (message.includes(key)) return response;
      }
      return {
        type: "bot",
        text: "I can help you with:\n• Creating flashcards\n• Studying effectively\n• Organizing materials\n• Exporting resources\n• Managing study sets\n\nWhat do you need? 😊",
      };
    }

    // General/fallback responses
    const responses = {
      "how to analyze": {
        type: "bot",
        text: "📊 To analyze assignments effectively:\n\n1. **Check Priority**: Look at the priority badge\n2. **Review Deadline**: When is it due?\n3. **Track Progress**: How much is complete?\n4. **Break It Down**: What are the subtasks?\n5. **Estimate Time**: How long will it take?\n\nWould you like more details on any of these?",
      },
      "priority": {
        type: "bot",
        text: "🎯 Understanding Priority:\n\n• **Critical (Red)**: Score ≥85, Do immediately!\n• **High (Orange)**: Score 65-84, Schedule soon\n• **Medium (Yellow)**: Score 45-64, Plan ahead\n• **Low (Green)**: Score <45, Flexible timing\n\nPriority is calculated from urgency, importance, and workload.",
      },
      "subtask": {
        type: "bot",
        text: "✅ About Subtasks:\n\nSubtasks help break down large assignments:\n• Each subtask can be marked complete\n• Shows estimated hours per subtask\n• Progress bar reflects completion\n• Click assignment to expand and manage\n\nSmaller tasks = better tracking!",
      },
      "deadline": {
        type: "bot",
        text: "📅 Deadline Management:\n\n• Red badge = Overdue (past deadline)\n• Blue badge = In Progress (upcoming)\n• Dates show month and day\n• Plan based on urgency!\n\nTip: Assign tasks with nearby deadlines higher priority.",
      },
      "progress": {
        type: "bot",
        text: "📈 Tracking Progress:\n\n• Progress bar shows % complete\n• Based on subtasks finished\n• Visual indicator of workload\n• Check regularly to stay motivated!\n\nComplete subtasks to increase progress and reduce stress.",
      },
      "tips": {
        type: "bot",
        text: "💡 Pro Tips:\n\n✓ Break large tasks into smaller subtasks\n✓ Always estimate time realistically\n✓ Check deadline dates regularly\n✓ Complete high-priority tasks first\n✓ Update progress as you work\n✓ Use the calendar for planning\n✓ Review workload distribution\n\nAnything specific you'd like help with?",
      },
    };

    for (const [key, response] of Object.entries(responses)) {
      if (message.includes(key)) {
        return response;
      }
    }

    return {
      type: "bot",
      text: "I'm here to help! Try asking about:\n• How to use this page\n• Tasks and assignments\n• Deadlines and priorities\n• Progress tracking\n• Tips and best practices\n\nWhat would you like to know? 😊",
    };
  };

 main
  const handleSendMessage = async () => {
    if (!inputValue.trim()) return;

    const userMessage = {
      id: messages.length + 1,
      type: "user",
      text: inputValue,
    };

    setMessages((prev) => [...prev, userMessage]);
    const userInput = inputValue;
    setInputValue("");
    setLoading(true);

    try {
      // Prepare conversation history for context
      const history = messages.slice(-3).map((msg) => ({
        role: msg.type === "user" ? "user" : "assistant",
        content: msg.text,
      }));

      // Call AI endpoint
      const response = await api.post("/chatbot/ai-message", {
        message: userInput,
        context: pageContext.context,
        history: history,
      });

      if (response.data.success) {
        const botMessage = {
          id: messages.length + 2,
          type: "bot",
          text: response.data.message,
        };
        setMessages((prev) => [...prev, botMessage]);
      } else {
        setMessages((prev) => [
          ...prev,
          {
            id: prev.length + 1,
            type: "bot",
            text: "Sorry, I encountered an issue. Please try again!",
          },
        ]);
      }
    } catch (err) {
      console.error("Failed to get AI response", err);
      setMessages((prev) => [
        ...prev,
        {
          id: prev.length + 1,
          type: "bot",
          text: "Sorry, I encountered an issue. Please try again!",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  if (!isOpen) {
    return (
      <div
        className="fixed z-40 cursor-pointer"
        style={{
          right: "20px",
          bottom: "20px",
        }}
      >
        <button
          onClick={() => { setIsOpen(true); }}
          className="flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-lg hover:shadow-xl hover:scale-110 transition-all duration-300"
          title={`Open ${pageContext.title}`}
        >
          <Headphones className="w-8 h-8" />
        </button>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/20 backdrop-blur-sm" onClick={handleClose}>
      <div
        ref={chatRef}
        className="w-[420px] h-[520px] bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col transition-all duration-300"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          className="bg-gradient-to-r from-purple-600 to-blue-600 text-white px-4 py-3 flex items-center justify-between shrink-0"
        >
          <div className="flex items-center gap-2">
            <Headphones className="w-5 h-5" />
            <span className="font-semibold text-sm">{pageContext.title}</span>
          </div>
          <button
            onClick={handleClose}
            className="p-1.5 hover:bg-white/20 rounded-lg transition-colors"
            title="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Chat Content */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gradient-to-b from-slate-50 to-white">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${msg.type === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-xs px-4 py-2 rounded-lg text-sm whitespace-pre-wrap ${
                      msg.type === "user"
                        ? "bg-blue-600 text-white rounded-br-none"
                        : "bg-slate-100 text-slate-800 rounded-bl-none border border-slate-200"
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>
              ))}
              {loading && (
                <div className="flex justify-start">
                  <div className="bg-slate-100 px-4 py-2 rounded-lg rounded-bl-none border border-slate-200">
                    <div className="flex gap-1">
                      <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce"></div>
                      <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce delay-100"></div>
                      <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce delay-200"></div>
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="border-t border-slate-200 p-3 bg-white shrink-0">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder={`Ask about ${pageContext.context}...`}
                  className="flex-1 px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  disabled={loading}
                />
                <button
                  onClick={handleSendMessage}
                  disabled={loading || !inputValue.trim()}
                  className="px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-slate-300 transition-colors flex items-center justify-center"
                >
                  <Send className="w-4 h-4" />
                </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AIAssignmentChatbot;
