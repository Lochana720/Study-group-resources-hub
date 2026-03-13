import { Link, useNavigate } from "react-router-dom";
import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/context/AuthContext";
import { User, LogOut, LayoutDashboard } from "lucide-react";
import {
  CheckCircle2,
  Zap,
  Users,
  BarChart3,
  BookOpen,
  Calendar,
  ArrowRight,
  Star,
  Flame,
  Trophy,
} from "lucide-react";

const features = [
  {
    icon: Zap,
    title: "AI Magic Breakdown",
    description:
      "Paste any assignment and AI instantly breaks it into manageable subtasks with time estimates.",
  },
  {
    icon: BarChart3,
    title: "Smart Priority Engine",
    description:
      "Urgency scores based on due date, weight, and effort so you always know what to tackle first.",
  },
  {
    icon: Users,
    title: "Study Groups",
    description:
      "Collaborate with classmates, assign tasks, and track group progress in real time.",
  },
  {
    icon: Calendar,
    title: "Smart Scheduler",
    description:
      "Auto-schedule study sessions around your calendar and get reminders at the right moment.",
  },
  {
    icon: BookOpen,
    title: "Resource Hub",
    description:
      "Save links, PDFs, and videos directly to tasks so everything stays in one place.",
  },
  {
    icon: Trophy,
    title: "Gamification",
    description:
      "Earn XP, unlock achievements, and maintain streaks to stay motivated all semester.",
  },
];

const testimonials = [
  {
    name: "Sarah Chen",
    role: "Computer Science, Year 3",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah",
    text: "UniTask completely changed how I manage my workload. The AI breakdown feature alone saves me hours every week.",
    stars: 5,
  },
  {
    name: "Marcus Williams",
    role: "Business Admin, Year 2",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Marcus",
    text: "I used to miss deadlines constantly. Now I can see exactly what needs doing and when. My GPA went up a full point.",
    stars: 5,
  },
  {
    name: "Priya Sharma",
    role: "Engineering, Year 4",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Priya",
    text: "The study groups feature is incredible for group projects. No more WhatsApp chaos trying to coordinate tasks.",
    stars: 5,
  },
];

export default function Home() {
  const { user, logout } = useAuth();
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const navigate = useNavigate();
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

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Nav */}
      <header className="sticky top-0 z-50 border-b border-border bg-card/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <Link to="/home" className="flex items-center gap-2">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
                <BookOpen className="h-4 w-4 text-primary-foreground" />
              </div>
              <span className="text-xl font-bold text-foreground">UniTask</span>
            </div>
          </Link>
          <nav className="hidden items-center gap-8 md:flex">
            <a
              href="#features"
              className="text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              Features
            </a>
            <a
              href="#testimonials"
              className="text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              Reviews
            </a>
          </nav>
          <div className="relative flex items-center gap-3">
            {!user ? (
              <>
                {/* NOT LOGGED IN */}
                <Link to="/login">
                  <Button variant="ghost" size="sm">
                    Log in
                  </Button>
                </Link>
                <Link to="/signup">
                  <Button size="sm">Get Started Free</Button>
                </Link>
              </>
            ) : (
              <>
                {/* LOGGED IN */}
                <button
                  onClick={() => setIsProfileOpen((p) => !p)}
                  className="h-9 w-9 rounded-full bg-primary/10 text-primary
                   flex items-center justify-center font-bold border"
                >
                  {user.name.charAt(0).toUpperCase()}
                </button>

                {isProfileOpen && (
                  <div
                    ref={dropdownRef}
                    className="absolute right-0 top-12 w-48 bg-card border border-border
                     rounded-xl shadow-lg overflow-hidden z-50"
                  >
                    <button
                      onClick={() => {
                        setIsProfileOpen(false);
                        navigate("/dashboard");
                      }}
                      className="flex w-full items-center gap-3 px-4 py-3 text-sm hover:bg-muted"
                    >
                      <LayoutDashboard size={16} /> Dashboard
                    </button>

                    <button
                      onClick={() => {
                        setIsProfileOpen(false);
                        navigate("/profile");
                      }}
                      className="flex w-full items-center gap-3 px-4 py-3 text-sm hover:bg-muted"
                    >
                      <User size={16} /> Profile
                    </button>

                    <button
                      onClick={() => {
                        setIsProfileOpen(false);
                        logout();
                        navigate("/login");
                      }}
                      className="flex w-full items-center gap-3 px-4 py-3 text-sm
                       text-red-600 hover:bg-red-50"
                    >
                      <LogOut size={16} /> Logout
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden px-4 py-24 text-center">
        {/* Background gradient blobs */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute -left-40 -top-40 h-96 w-96 rounded-full bg-primary/10 blur-3xl" />
          <div className="absolute -right-40 top-20 h-96 w-96 rounded-full bg-secondary/10 blur-3xl" />
          <div className="absolute bottom-0 left-1/2 h-64 w-96 -translate-x-1/2 rounded-full bg-accent/5 blur-3xl" />
        </div>

        <div
          className="pointer-events-none absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage:
              "linear-gradient(hsl(var(--foreground)) 1px, transparent 1px), linear-gradient(90deg, hsl(var(--foreground)) 1px, transparent 1px)",
            backgroundSize: "40px 40px",
          }}
        />

        <div className="relative mx-auto max-w-3xl">
          <Badge className="mb-6 bg-primary/10 text-primary hover:bg-primary/20">
            <Flame className="mr-1 h-3 w-3" /> Trusted by 10,000+ students
          </Badge>
          <h1 className="mb-6 text-5xl font-bold leading-tight tracking-tight md:text-6xl">
            Stop drowning in{" "}
            <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
              assignments.
            </span>
            <br />
            Start acing them.
          </h1>
          <p className="mx-auto mb-10 max-w-xl text-lg text-muted-foreground">
            UniTask is the AI-powered academic planner that breaks down your
            assignments, prioritises your workload, and keeps you on track all
            semester long.
          </p>
          <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
            <Link to="/signup">
              <Button size="lg" className="gap-2 px-8 text-base">
                Start for Free <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link to="/login">
              <Button variant="outline" size="lg" className="px-8 text-base">
                I have an account
              </Button>
            </Link>
          </div>
          <p className="mt-4 text-xs text-muted-foreground">
            No credit card required · Free forever plan available
          </p>
        </div>
      </section>

      {/* Stats bar */}
      <section className="border-y border-border bg-card/50 py-10">
        <div className="mx-auto grid max-w-4xl grid-cols-2 gap-8 px-4 md:grid-cols-4">
          {[
            { value: "10K+", label: "Active Students" },
            { value: "500K+", label: "Tasks Completed" },
            { value: "4.9★", label: "Average Rating" },
            { value: "87%", label: "Grade Improvement" },
          ].map((stat) => (
            <div key={stat.label} className="text-center">
              <div className="text-3xl font-bold text-primary">
                {stat.value}
              </div>
              <div className="mt-1 text-sm text-muted-foreground">
                {stat.label}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section id="features" className="px-4 py-24">
        <div className="mx-auto max-w-6xl">
          <div className="mb-16 text-center">
            <h2 className="mb-4 text-4xl font-bold">
              Everything you need to succeed
            </h2>
            <p className="mx-auto max-w-xl text-muted-foreground">
              Built specifically for university students who want to spend less
              time stressing and more time learning.
            </p>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((f) => (
              <div
                key={f.title}
                className="group rounded-xl border border-border bg-card p-6 transition-all hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                  <f.icon className="h-6 w-6" />
                </div>
                <h3 className="mb-2 text-lg font-semibold">{f.title}</h3>
                <p className="text-sm text-muted-foreground">{f.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="bg-card/50 px-4 py-24">
        <div className="mx-auto max-w-4xl">
          <div className="mb-16 text-center">
            <h2 className="mb-4 text-4xl font-bold">Get started in minutes</h2>
          </div>
          <div className="grid gap-8 md:grid-cols-3">
            {[
              {
                step: "1",
                title: "Add your courses",
                desc: "Set up your subjects, due dates, and assignment weights in seconds.",
              },
              {
                step: "2",
                title: "Let AI plan it",
                desc: "Paste assignments and watch AI break them into bite-sized subtasks.",
              },
              {
                step: "3",
                title: "Work smarter",
                desc: "Follow your personalised priority list and check off tasks as you go.",
              },
            ].map((item) => (
              <div key={item.step} className="flex gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
                  {item.step}
                </div>
                <div>
                  <h3 className="mb-1 font-semibold">{item.title}</h3>
                  <p className="text-sm text-muted-foreground">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section id="testimonials" className="px-4 py-24">
        <div className="mx-auto max-w-6xl">
          <div className="mb-16 text-center">
            <h2 className="mb-4 text-4xl font-bold">Students love UniTask</h2>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {testimonials.map((t) => (
              <div
                key={t.name}
                className="rounded-xl border border-border bg-card p-6"
              >
                <div className="mb-4 flex gap-1">
                  {Array.from({ length: t.stars }).map((_, i) => (
                    <Star
                      key={i}
                      className="h-4 w-4 fill-[hsl(var(--accent))] text-[hsl(var(--accent))]"
                    />
                  ))}
                </div>
                <p className="mb-6 text-sm text-muted-foreground">"{t.text}"</p>
                <div className="flex items-center gap-3">
                  <img
                    src={t.avatar}
                    alt={t.name}
                    className="h-10 w-10 rounded-full border border-border"
                  />
                  <div>
                    <p className="text-sm font-semibold">{t.name}</p>
                    <p className="text-xs text-muted-foreground">{t.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-4 py-24">
        <div className="mx-auto max-w-2xl rounded-2xl bg-primary px-8 py-16 text-center text-primary-foreground">
          <h2 className="mb-4 text-4xl font-bold">
            Ready to take control of your studies?
          </h2>
          <p className="mb-8 text-primary-foreground/80">
            Join thousands of students who've already transformed their academic
            life with UniTask.
          </p>
          <Link to="/signup">
            <Button
              size="lg"
              variant="secondary"
              className="gap-2 px-8 text-base"
            >
              Create Your Free Account <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border px-4 py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 md:flex-row">
          <div className="flex items-center gap-2">
            <div className="flex h-6 w-6 items-center justify-center rounded bg-primary">
              <BookOpen className="h-3 w-3 text-primary-foreground" />
            </div>
            <span className="font-semibold">UniTask</span>
          </div>
          <p className="text-sm text-muted-foreground">
            © 2026 UniTask. Built for students, by students.
          </p>
          <div className="flex gap-6">
            <a
              href="#"
              className="text-sm text-muted-foreground hover:text-foreground"
            >
              Privacy
            </a>
            <a
              href="#"
              className="text-sm text-muted-foreground hover:text-foreground"
            >
              Terms
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
