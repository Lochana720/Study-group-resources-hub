import { Link } from "react-router-dom";
import { BookOpen, ArrowRight } from "lucide-react";

const Home = () => {
  return (
    <div className="flex flex-col min-h-screen bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 text-white">
      {/* Navbar */}
      <nav className="p-6 flex justify-between items-center max-w-6xl mx-auto w-full">
        <div className="text-2xl font-bold flex items-center gap-2">
          <BookOpen className="w-8 h-8" /> UniTask
        </div>
        <div className="space-x-4">
          <Link
            to="/login"
            className="px-4 py-2 hover:text-indigo-200 transition"
          >
            Login
          </Link>
          <Link
            to="/register"
            className="px-5 py-2 bg-white text-indigo-600 rounded-full font-bold shadow-lg hover:bg-gray-100 transition"
          >
            Sign Up
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <main className="flex-1 flex flex-col justify-center items-center text-center px-4">
        <h1 className="text-5xl md:text-7xl font-extrabold mb-6 leading-tight">
          Organize Your <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 to-yellow-500">
            Student Life
          </span>
        </h1>
        <p className="text-lg md:text-xl text-indigo-100 max-w-2xl mb-10">
          The ultimate platform for tracking assignments, managing deadlines,
          and collaborating with your study groups.
        </p>
        <Link
          to="/register"
          className="group flex items-center gap-3 px-8 py-4 bg-white text-indigo-600 text-lg font-bold rounded-2xl shadow-2xl hover:scale-105 transition-all duration-300"
        >
          Get Started For Free
          <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
        </Link>
      </main>
    </div>
  );
};

export default Home;
