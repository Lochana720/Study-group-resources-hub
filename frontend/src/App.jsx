import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { useState, useEffect } from "react";
import DashboardLayout from "./layouts/DashboardLayout";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import DashboardOverview from "./pages/Dashboard";
import Calendar from "./pages/Calendar";
import Assignments from "./pages/Assignments";
import PriorityTracking from "./pages/PriorityTracking";
import Groups from "./pages/Groups";

function App() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const loggedInUser = localStorage.getItem("user");
    if (loggedInUser) setUser(JSON.parse(loggedInUser));
  }, []);

  return (
    <Router>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login setUser={setUser} />} />
        <Route path="/register" element={<Register setUser={setUser} />} />

        {/* PROTECTED LAYOUT ROUTE */}
        {/* This wraps all authenticated pages so they get the Sidebar/Header */}
        <Route
          element={
            user ? (
              <DashboardLayout user={user} setUser={setUser} />
            ) : (
              <Navigate to="/login" />
            )
          }
        >
          {/* Top-Level URLs */}
          <Route
            path="/dashboard"
            element={<DashboardOverview user={user} />}
          />
          <Route path="/Assignments" element={<Assignments />} />
          <Route path="/calendar" element={<Calendar />} />
          <Route path="/priority" element={<PriorityTracking />} />
          <Route path="/groups" element={<Groups user={user} />} />

          <Route
            path="/settings"
            element={<div className="p-10">Settings Page</div>}
          />
        </Route>

        {/* Redirect unknown routes to dashboard if logged in */}
        <Route path="*" element={<Navigate to={user ? "/dashboard" : "/"} />} />
      </Routes>
    </Router>
  );
}

export default App;
