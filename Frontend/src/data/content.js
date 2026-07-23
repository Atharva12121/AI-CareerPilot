import {
  BarChart3,
  Bot,
  BrainCircuit,
  BriefcaseBusiness,
  CheckCircle2,
  ClipboardList,
  Code2,
  FileQuestion,
  FileText,
  History,
  Lightbulb,
  ListChecks,
  Map,
  MessageSquareText,
  Mic2,
  Rocket,
  Search,
  Sparkles,
  Target,
  Timer,
  TrendingUp,
  Upload,
  Users,
  Video
} from "lucide-react";

export const navItems = [
  { id: "home", label: "Home" },
  { id: "start", label: "Start" },
  { id: "resume", label: "Resume" },
  { id: "interview", label: "Test" },
  { id: "analytics", label: "Results" },
  { id: "jobs", label: "Jobs" }
];

export const bottomNav = [
  { id: "home", label: "Home", icon: Rocket },
  { id: "start", label: "Start", icon: ListChecks },
  { id: "resume", label: "Resume", icon: FileText },
  { id: "analytics", label: "Charts", icon: BarChart3 },
  { id: "jobs", label: "Jobs", icon: BriefcaseBusiness }
];

export const stats = [
  { label: "Resume ATS", value: "88%", icon: Target },
  { label: "Mock score", value: "9.2", icon: Mic2 },
  { label: "Skill growth", value: "+34%", icon: TrendingUp }
];

export const platformModules = [
  { id: "resume", title: "Resume Upload & Analysis", text: "Upload PDF, extract text, calculate ATS score, find missing skills, and generate AI resume suggestions.", icon: FileText, accent: "cyan" },
  { id: "interview", title: "AI Mock Test", text: "Question navigation, timer, progress tracker, answers, and final submission flow.", icon: Timer, accent: "cyan" },
  { id: "analytics", title: "Analytics Dashboard", text: "Gain valuable insights into your performance with comprehensive analytics, including test history, highest score, average score, and progress tracking.", icon: BarChart3, accent: "cyan" },
  { id: "jobs", title: "Job Recommendation System", text: "Recommend jobs automatically from resume skills or search manually by role and location.", icon: BriefcaseBusiness, accent: "cyan" }
];

export const startChoices = [
  { id: "resume", title: "Analyze Resume", text: "Upload a resume and get ATS score, missing skills, and suggestions.", icon: Upload },
  { id: "interview", title: "Setup Interview", text: "Enter company, role, and experience to generate a mock interview.", icon: Video },
  //{ id: "mock-test", title: "Take Mock Test", text: "Answer MCQs, technical, and scenario-based questions with timer.", icon: Timer },
  { id: "analytics", title: "View Analytics", text: "Track scores, test history, and progress insights.", icon: BarChart3 },
  { id: "jobs", title: "Find Jobs", text: "Get jobs from resume or search manually with skills and preferences.", icon: Search }
];












export const heroTags = ["Resume Analysis", "AI Mock Test", "Skill Analytics", "Job Recommendations"];
export const SparkleIcon = Sparkles;
