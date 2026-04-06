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
          className="flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-lg hover:shadow-xl hover:scale-110 transition-all duration-300 animate-pulse"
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
