import { useState, useRef, useEffect } from "react";
import { Headphones, X, Send, Minimize2, Maximize2 } from "lucide-react";
import api from "../../utils/api";

const AIAssignmentChatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: 1,
      type: "bot",
      text: "👋 Hi! I'm your AI Assignment Guide. I'm here to help you analyze and manage your assignments effectively. What would you like to know?",
    },
  ]);
  const [inputValue, setInputValue] = useState("");
  const [loading, setLoading] = useState(false);
  const [position, setPosition] = useState({ x: 20, y: 80 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const messagesEndRef = useRef(null);
  const chatRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleMouseDown = (e) => {
    if (e.target.closest("button") || e.target.closest("input")) {
      return;
    }
    setIsDragging(true);
    setDragOffset({
      x: e.clientX - position.x,
      y: e.clientY - position.y,
    });
  };

  const handleMouseMove = (e) => {
    if (!isDragging) return;

    setPosition({
      x: e.clientX - dragOffset.x,
      y: e.clientY - dragOffset.y,
    });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  useEffect(() => {
    if (isDragging) {
      document.addEventListener("mousemove", handleMouseMove);
      document.addEventListener("mouseup", handleMouseUp);
      return () => {
        document.removeEventListener("mousemove", handleMouseMove);
        document.removeEventListener("mouseup", handleMouseUp);
      };
    }
  }, [isDragging, dragOffset, position]);

  const getGuidanceMessages = (userMessage) => {
    const message = userMessage.toLowerCase();

    const responses = {
      "how to analyze": {
        type: "bot",
        text: "📊 To analyze assignments effectively:\n\n1. **Check Priority**: Look at the priority badge (Critical, High, Medium, Low)\n2. **Review Deadline**: The date badge shows when it's due\n3. **Track Progress**: The progress bar shows completion percentage\n4. **Break It Down**: Click on an assignment to see subtasks\n5. **Estimate Time**: Check total hours estimated for planning\n\nWould you like more details on any of these?",
      },
      "priority": {
        type: "bot",
        text: "🎯 Understanding Priority:\n\n• **Critical (Red)**: Score ≥85, Do immediately!\n• **High (Orange)**: Score 65-84, Schedule soon\n• **Medium (Yellow)**: Score 45-64, Plan ahead\n• **Low (Green)**: Score <45, Flexible timing\n\nPriority is calculated from urgency, importance, and workload. Click an assignment to see details!",
      },
      "subtask": {
        type: "bot",
        text: "✅ About Subtasks:\n\nSubtasks help break down large assignments:\n• Each subtask can be marked complete\n• Shows estimated hours per subtask\n• Progress bar reflects completion\n• Click assignment card to expand and manage\n\nSmaller tasks = better tracking!",
      },
      "deadline": {
        type: "bot",
        text: "📅 Deadline Management:\n\n• Red badge = Overdue (past deadline)\n• Blue badge = In Progress (upcoming)\n• Dates show month and day\n• Plan based on urgency!\n\nTip: Assign tasks with nearby deadlines higher priority.",
      },
      "progress": {
        type: "bot",
        text: "📈 Tracking Progress:\n\n• Progress bar shows % complete\n• Based on subtasks finished\n• Visual indicator of workload\n• Check regularly to stay motivated!\n\nComplete subtasks to increase progress and reduce stress.",
      },
      "add assignment": {
        type: "bot",
        text: "➕ Adding New Assignments:\n\n1. Click '+ Add Assignment' button\n2. Describe your assignment\n3. AI generates breakdown & estimates\n4. Review subtasks and hours\n5. Click 'Save' to create\n\nThe AI helps estimate time and create subtasks automatically!",
      },
      "tips": {
        type: "bot",
        text: "💡 Pro Tips for Assignment Management:\n\n✓ Break large tasks into smaller subtasks\n✓ Always estimate time realistically\n✓ Check deadline dates regularly\n✓ Complete high-priority tasks first\n✓ Update progress as you work\n✓ Use the calendar for planning\n✓ Review workload distribution\n\nAnything specific you'd like help with?",
      },
    };

    for (const [key, response] of Object.entries(responses)) {
      if (message.includes(key)) {
        return response;
      }
    }

    return {
      type: "bot",
      text: "I can help you with:\n• How to analyze assignments\n• Understanding priority levels\n• Managing subtasks\n• Tracking deadlines\n• Monitoring progress\n• Adding new assignments\n• Pro tips & best practices\n\nWhat would you like to know? 😊",
    };
  };

  const handleSendMessage = async () => {
    if (!inputValue.trim()) return;

    const userMessage = {
      id: messages.length + 1,
      type: "user",
      text: inputValue,
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputValue("");
    setLoading(true);

    try {
      // Get AI-guided response
      const response = getGuidanceMessages(inputValue);

      setTimeout(() => {
        setMessages((prev) => [
          ...prev,
          {
            id: prev.length + 1,
            ...response,
          },
        ]);
        setLoading(false);
      }, 300);
    } catch (err) {
      console.error("Failed to get guidance", err);
      setMessages((prev) => [
        ...prev,
        {
          id: prev.length + 1,
          type: "bot",
          text: "Sorry, I encountered an issue. Please try again!",
        },
      ]);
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
          onClick={() => setIsOpen(true)}
          className="flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-lg hover:shadow-xl hover:scale-110 transition-all duration-300 animate-pulse"
          title="Open AI Assignment Guide"
        >
          <Headphones className="w-8 h-8" />
        </button>
      </div>
    );
  }

  return (
    <div
      ref={chatRef}
      className="fixed z-40 w-96 h-[500px] bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col"
      style={{
        left: `${position.x}px`,
        top: `${position.y}px`,
        cursor: isDragging ? "grabbing" : "default",
      }}
    >
      {/* Header - Draggable */}
      <div
        onMouseDown={handleMouseDown}
        className="bg-gradient-to-r from-purple-600 to-blue-600 text-white px-4 py-3 flex items-center justify-between cursor-grab active:cursor-grabbing"
      >
        <div className="flex items-center gap-2">
          <Headphones className="w-5 h-5" />
          <span className="font-semibold text-sm">Assignment Guide</span>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={() => setIsMinimized(!isMinimized)}
            className="p-1 hover:bg-white/20 rounded transition-colors"
            title={isMinimized ? "Maximize" : "Minimize"}
          >
            {isMinimized ? (
              <Maximize2 className="w-4 h-4" />
            ) : (
              <Minimize2 className="w-4 h-4" />
            )}
          </button>
          <button
            onClick={() => setIsOpen(false)}
            className="p-1 hover:bg-white/20 rounded transition-colors"
            title="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Chat Content */}
      {!isMinimized && (
        <>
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
          <div className="border-t border-slate-200 p-3 bg-white">
            <div className="flex gap-2">
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Ask about assignments..."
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
        </>
      )}
    </div>
  );
};

export default AIAssignmentChatbot;
