import { useState, useRef, useEffect } from "react";
import { Outlet, Link, useLocation, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Calendar,
  Users,
  Settings,
  Menu,
  X,
  Bell,
  BookOpen,
  Flame,
  LogOut,
  User,
  TrendingUp,
  BrainCircuit,
} from "lucide-react";

import { useAuth } from "@/context/AuthContext";

const DashboardLayout = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsProfileOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleLogout = () => {
    logout(); // ✅ NEW SYSTEM
    navigate("/login");
  };

  const navItems = [
    {
      icon: <LayoutDashboard size={20} />,
      label: "Overview",
      path: "/dashboard",
    },
    {
      icon: <BookOpen size={20} />,
      label: "My Assignments",
      path: "/assignments",
    },
    { icon: <Calendar size={20} />, label: "Calendar", path: "/calendar" },
    {
      icon: <Flame size={20} />,
      label: "Priority & Tracking",
      path: "/priority",
    },
    { icon: <Users size={20} />, label: "Study Groups", path: "/groups" },
    {
      icon: <TrendingUp size={20} />,
      label: "Skills Analysis",
      path: "/skills-analysis",
    },
    {
      icon: <BrainCircuit size={20} />,
      label: "Flashcards",
      path: "/study-materials",
    },
  ];

  return (
    <div className="flex h-screen bg-gray-50">
      {/* MOBILE OVERLAY */}
      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* SIDEBAR */}
      <aside
        className={`
          fixed md:static inset-y-0 left-0 w-64 bg-white border-r border-gray-200
          transform transition-transform duration-300 flex flex-col
          ${isMobileMenuOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"}
        `}
      >
        {/* LOGO */}
        <div className="p-4 border-b border-gray-100 flex justify-center items-center">
          <Link
            to="/"
            className="text-2xl font-bold text-indigo-600 flex items-center gap-2"
          >
            <BookOpen className="w-8 h-8" />
            <span>UniTask</span>
          </Link>
          <button
            onClick={() => setIsMobileMenuOpen(false)}
            className="md:hidden text-gray-500"
          >
            <X size={24} />
          </button>
        </div>

        {/* NAV */}
        <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setIsMobileMenuOpen(false)}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition ${
                  isActive
                    ? "bg-indigo-600 text-white shadow-lg shadow-indigo-200"
                    : "text-gray-500 hover:bg-indigo-50 hover:text-indigo-600"
                }`}
              >
                {item.icon}
                <span className="font-medium">{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </aside>

      {/* MAIN */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* HEADER */}
        <header className="h-16 bg-white border-b border-gray-200 flex justify-between items-center px-6">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setIsMobileMenuOpen(true)}
              className="md:hidden p-2 text-gray-500 hover:bg-gray-100 rounded-lg"
            >
              <Menu size={24} />
            </button>
            <h2 className="text-lg font-semibold text-gray-700 hidden sm:block">
              {navItems.find((i) => i.path === location.pathname)?.label ||
                "Dashboard"}
            </h2>
          </div>

          {/* RIGHT SIDE */}
          <div className="relative flex items-center gap-4">
            <button className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-full">
              <Bell size={20} />
            </button>

            {/* PROFILE ICON */}
            <button
              onClick={() => setIsProfileOpen((p) => !p)}
              className="h-9 w-9 bg-indigo-100 rounded-full flex items-center justify-center
                         text-indigo-700 font-bold border border-indigo-200"
            >
              {user?.name?.charAt(0).toUpperCase()}
            </button>

            {/* DROPDOWN */}
            {isProfileOpen && (
              <div
                ref={dropdownRef}
                className="absolute right-0 top-12 w-48 bg-white border border-gray-200
                              rounded-xl shadow-lg overflow-hidden z-50"
              >
                <button
                  onClick={() => {
                    setIsProfileOpen(false);
                    navigate("/dashboard");
                  }}
                  className="flex w-full items-center gap-3 px-4 py-3 text-sm hover:bg-gray-50"
                >
                  <User size={16} /> Profile
                </button>

                <button
                  onClick={() => {
                    setIsProfileOpen(false);
                    navigate("/dashboard");
                  }}
                  className="flex w-full items-center gap-3 px-4 py-3 text-sm hover:bg-gray-50"
                >
                  <Settings size={16} /> Settings
                </button>

                <button
                  onClick={handleLogout}
                  className="flex w-full items-center gap-3 px-4 py-3 text-sm
                             text-red-600 hover:bg-red-50"
                >
                  <LogOut size={16} /> Logout
                </button>
              </div>
            )}
          </div>
        </header>

        {/* CONTENT */}
        <main className="flex-1 overflow-y-auto p-4 md:p-8 bg-gray-50">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
