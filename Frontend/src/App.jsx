import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion, useScroll, useTransform } from "framer-motion";
import gsap from "gsap";
import { Bell, ChevronRight, Menu, Moon, Sun, X } from "lucide-react";
import { Navigate, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { bottomNav, navItems, SparkleIcon } from "./data/content.js";
import HomePage from "./components/pages/HomePage.jsx";
import StartPage from "./components/pages/StartPage.jsx";
import ResumePage from "./components/pages/ResumePage.jsx";
import InterviewSetupPage from "./components/pages/InterviewSetupPage.jsx";
import MockTestPage from "./components/pages/MockTestPage.jsx";
import InterviewResultsPage from "./components/pages/InterviewResultsPage.jsx"; // ADDED
import EvaluationDetailPage from "./components/pages/EvaluationDetailPage.jsx"; // ADDED
import AnalyticsPage from "./components/pages/AnalyticsPage.jsx";
import JobsPage from "./components/pages/JobsPage.jsx";
import ModuleDetailPage from "./components/pages/ModuleDetailPage.jsx";
import AuthPage from "./components/pages/AuthPage.jsx";
import ProtectedRoute from "./components/ui/ProtectedRoute.jsx";
import { useFlash } from "./components/ui/FlashMessageContext.jsx";

import JobsSearchPage from "./components/pages/jobs/JobsSearchPage.jsx";
import JobResultsPage from "./components/pages/jobs/JobResultsPage";
import VideoPlayerPage from "./components/pages/VideoPlayerPage.jsx" // ADDED
import LoadingOverlay from "./components/ui/LoadingOverlay";


const pages = new Set([
  "home",
  "start",
  "resume",
  "interview",
  "question-generation",
  "mock-test",
  "interview-results",   // ADDED
  "evaluation-detail",   // ADDED
  "evaluation",
  "explanations",
  "analytics",
  "roadmap",
  "history",
  "jobs",
  "login",
  "signup"
]);

const protectedPages = new Set([
  "start", "resume", "interview", "mock-test",
  "interview-results", "evaluation-detail",   // ADDED
  "analytics", "jobs", "question-generation",
  "evaluation", "explanations", "roadmap", "history"
]);

function getPageFromPath(pathname) {
  const cleanPath = pathname.replace(/^\/+|\/+$/g, "") || "home";
  return pages.has(cleanPath) ? cleanPath : "home";
}

export default function App() {
  const [theme, setTheme] = useState(() => localStorage.getItem("elevate-theme") || "light");
  const [menuOpen, setMenuOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const [authState, setAuthState] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("careerprep-auth") || "null");
    } catch {
      return null;
    }
  });
  const [authMessage, setAuthMessage] = useState("");
  const location = useLocation();
  const navigate = useNavigate();
  const { scrollYProgress } = useScroll();
  const { showFlash } = useFlash();
  const heroLift = useTransform(scrollYProgress, [0, 0.35], [0, -72]);
  const isDark = theme === "dark";
  const isAuthenticated = Boolean(authState?.user);
  const currentPage = getPageFromPath(location.pathname);
  
  const BACKEND_URL =  import.meta.env.VITE_APP_Backend;

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("elevate-theme", theme);
  }, [theme]);

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [location.pathname]);

  useEffect(() => {
    const heroWords = document.querySelectorAll(".hero-word");
    const orbitalChips = document.querySelectorAll(".orbital-chip");
    if (heroWords.length === 0 && orbitalChips.length === 0) return;

    const context = gsap.context(() => {
      if (heroWords.length) {
        gsap.fromTo(
          ".hero-word",
          { opacity: 0, y: 32, rotateX: -28, filter: "blur(12px)" },
          { opacity: 1, y: 0, rotateX: 0, filter: "blur(0px)", duration: 0.9, stagger: 0.08, ease: "power3.out" }
        );
      }
      if (orbitalChips.length) {
        gsap.fromTo(
          ".orbital-chip",
          { opacity: 0, scale: 0.8 },
          { opacity: 1, scale: 1, duration: 0.55, stagger: 0.06, delay: 0.35, ease: "back.out(1.7)" }
        );
      }
    });
    return () => context.revert();
  }, [theme, currentPage]);

  const ModeIcon = useMemo(() => (isDark ? Sun : Moon), [isDark]);

  const navigateTo = (nextPage) => {
    if (protectedPages.has(nextPage) && !isAuthenticated) {
      const authPrompt = "Please sign in to access that workspace.";
      setAuthMessage(authPrompt);
      showFlash(authPrompt, "error");
      navigate("/login");
      setMenuOpen(false);
      return;
    }

    navigate(`/${nextPage}`);
    setMenuOpen(false);
  };

  const handleSwitchMode = (nextMode) => {
    const nextPage = nextMode === "signup" ? "signup" : "login";
    navigate(`/${nextPage}`);
  };

 const handleAuthSubmit = async (formData, mode) => {
  const endpoint = mode === "login" ? "login" : "signup";

  const payload =
    mode === "login"
      ? {
          email: formData.email,
          password: formData.password,
        }
      : {
          name: formData.name,
          email: formData.email,
          password: formData.password,
        };

  setLoading(true);

  try {
    const response = await fetch(`${BACKEND_URL}/${endpoint}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      const authError =
        data.message || "Authentication failed. Please try again.";

      setAuthMessage(authError);
      showFlash(authError, "error");
      setLoading(false);
      return;
    }

    // ---------------- SIGN UP ----------------
    if (mode === "signup") {
      const authSuccess = "Account created successfully! Please log in.";

      setAuthMessage(authSuccess);
      showFlash(authSuccess, "success");

      // Small delay so the user sees the loading overlay
      setTimeout(() => {
        setLoading(false);
        navigate("/login");
      }, 500);

      return;
    }

    // ---------------- LOGIN ----------------
    const profile = {
      id: data.id || data.userId || data.user?.id,
      name: data.name || data.user?.name,
      email: data.email || data.user?.email,
    };

    if (!profile.id) {
      const invalidProfileMsg =
        "Login succeeded, but user id was not returned by backend.";

      setAuthMessage(invalidProfileMsg);
      showFlash(invalidProfileMsg, "error");
      setLoading(false);
      return;
    }

    const nextAuthState = {
      user: profile,
      token: data.token || null,
    };

    localStorage.setItem(
      "careerprep-auth",
      JSON.stringify(nextAuthState)
    );
    localStorage.setItem("userId", String(profile.id));

    setAuthState(nextAuthState);

    const signedInMsg = "Signed in successfully.";

    setAuthMessage(signedInMsg);
    showFlash(signedInMsg, "success");

    // Small delay so the loading animation feels smooth
    setTimeout(() => {
      setLoading(false);
      navigate("/home");
    }, 500);

  } catch (error) {
    const networkMsg =
      "Could not reach the server. Please try again shortly.";

    setAuthMessage(networkMsg);
    showFlash(networkMsg, "error");
    setLoading(false);
  }
};

  const handleLogout = () => {
    localStorage.removeItem("careerprep-auth");
    localStorage.removeItem("userId");
    setAuthState(null);
    const signOutMsg = "You have been signed out.";
    setAuthMessage(signOutMsg);
    showFlash(signOutMsg, "success");
    navigate("/home");
  };

  return (
    <div className="app-shell">
      {loading && (
      <LoadingOverlay
        message={
          location.pathname === "/login"
            ? "Signing you in..."
            : "Creating your account..."
        }
      />
    )}
      <div className="ambient-grid" />
      <div className="noise-layer" />
     <header className={`topbar ${currentPage === "mock-test" ? "topbar-locked" : ""}`}>
  <button
    className={`brand ${currentPage === "mock-test" ? "brand-locked" : ""}`}
    onClick={() => currentPage !== "mock-test" && navigateTo("home")}
    aria-label="Go to home"
  >
    <span className="brand-mark"><SparkleIcon size={18} /></span>
    <span>AI CareerPilot</span>
  </button>

  {currentPage !== "mock-test" && (
    <nav className="desktop-nav" aria-label="Primary navigation">
      {navItems.map((item) => (
        <button className={currentPage === item.id ? "active" : ""} key={item.id} onClick={() => navigateTo(item.id)}>{item.label}</button>
      ))}
    </nav>
  )}

  <div className="top-actions">
    {currentPage === "mock-test" ? (
      <span className="test-lock-badge">Test in progress — navigation locked</span>
    ) : !isAuthenticated ? (
      <>
        <button className="auth-nav-btn" onClick={() => navigateTo("login")}>Login</button>
        <button className="auth-nav-btn secondary" onClick={() => navigateTo("signup")}>Sign up</button>
      </>
    ) : (
      <>
        <span className="user-pill">{authState.user?.name || authState.user?.email || "Member"}</span>
        <button className="auth-nav-btn" onClick={handleLogout}>Logout</button>
      </>
    )}

    {currentPage !== "mock-test" && (
      <>
        <button className="icon-button" aria-label="Notifications"><Bell size={18} /></button>
        <button className="theme-toggle" onClick={() => setTheme(isDark ? "light" : "dark")} aria-label="Change color mode">
          <ModeIcon size={18} />
          <span>{isDark ? "Light" : "Dark"}</span>
        </button>
        <button className="icon-button mobile-only" onClick={() => setMenuOpen(true)} aria-label="Open menu"><Menu size={20} /></button>
      </>
    )}
  </div>
</header>

      <AnimatePresence>
        {menuOpen && (
          <motion.div className="mobile-menu" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <motion.div className="mobile-menu-panel" initial={{ y: -24, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -16, opacity: 0 }}>
              <div className="menu-head">
                <strong>AI CareerPilot</strong>
                <button className="icon-button" onClick={() => setMenuOpen(false)} aria-label="Close menu"><X size={20} /></button>
              </div>
              {navItems.map((item) => (
                <button className={currentPage === item.id ? "active" : ""} key={item.id} onClick={() => navigateTo(item.id)}>
                  {item.label}<ChevronRight size={18} />
                </button>
              ))}
              {!isAuthenticated ? (
                <>
                  <button className="mobile-auth-btn" onClick={() => navigateTo("login")}>Login</button>
                  <button className="mobile-auth-btn secondary" onClick={() => navigateTo("signup")}>Create account</button>
                </>
              ) : (
                <button className="mobile-auth-btn" onClick={handleLogout}>Logout</button>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <main>
        <AnimatePresence mode="wait">
          <Routes location={location} key={location.pathname}>
            <Route path="/" element={<HomePage />} />
            <Route path="/" element={<HomePage theme={theme} heroLift={heroLift} navigate={navigateTo} />} />
            <Route path="/home" element={<HomePage theme={theme} heroLift={heroLift} navigate={navigateTo} />} />
            <Route path="/login" element={<AuthPage mode="login" onSubmit={handleAuthSubmit} onSwitchMode={handleSwitchMode} onCancel={() => navigateTo("home")} message={authMessage} />} />
            <Route path="/signup" element={<AuthPage mode="signup" onSubmit={handleAuthSubmit} onSwitchMode={handleSwitchMode} onCancel={() => navigateTo("home")} message={authMessage} />} />
            <Route path="/start" element={<ProtectedRoute isAuthenticated={isAuthenticated} page={currentPage} protectedPages={protectedPages} fallback={<AuthPage mode="login" onSubmit={handleAuthSubmit} onSwitchMode={handleSwitchMode} onCancel={() => navigateTo("home")} message={authMessage} />}><StartPage navigate={navigateTo} /></ProtectedRoute>} />
            <Route path="/resume" element={<ProtectedRoute isAuthenticated={isAuthenticated} page={currentPage} protectedPages={protectedPages} fallback={<AuthPage mode="login" onSubmit={handleAuthSubmit} onSwitchMode={handleSwitchMode} onCancel={() => navigateTo("home")} message={authMessage} />}><ResumePage /></ProtectedRoute>} />
            <Route path="/interview" element={<ProtectedRoute isAuthenticated={isAuthenticated} page={currentPage} protectedPages={protectedPages} fallback={<AuthPage mode="login" onSubmit={handleAuthSubmit} onSwitchMode={handleSwitchMode} onCancel={() => navigateTo("home")} message={authMessage} />}><InterviewSetupPage navigate={navigateTo} /></ProtectedRoute>} />

            {/* FIXED: was missing navigate prop entirely */}

            {/* //--------------------------------------------------------------------------------------------// */}
            <Route path="/demo-work" element={<VideoPlayerPage />} />
          
            {/* //--------------------------------------------------------------------------------------------// */}
            
            <Route path="/mock-test" element={<ProtectedRoute isAuthenticated={isAuthenticated} page={currentPage} protectedPages={protectedPages} fallback={<AuthPage mode="login" onSubmit={handleAuthSubmit} onSwitchMode={handleSwitchMode} onCancel={() => navigateTo("home")} message={authMessage} />}><MockTestPage navigate={navigateTo} /></ProtectedRoute>} />

            {/* ADDED: both new routes */}
            <Route path="/interview-results" element={<ProtectedRoute isAuthenticated={isAuthenticated} page={currentPage} protectedPages={protectedPages} fallback={<AuthPage mode="login" onSubmit={handleAuthSubmit} onSwitchMode={handleSwitchMode} onCancel={() => navigateTo("home")} message={authMessage} />}><InterviewResultsPage navigate={navigateTo} /></ProtectedRoute>} />
            <Route path="/evaluation-detail" element={<ProtectedRoute isAuthenticated={isAuthenticated} page={currentPage} protectedPages={protectedPages} fallback={<AuthPage mode="login" onSubmit={handleAuthSubmit} onSwitchMode={handleSwitchMode} onCancel={() => navigateTo("home")} message={authMessage} />}><EvaluationDetailPage navigate={navigateTo} /></ProtectedRoute>} />

            {/* <Route path="/analytics" element={<ProtectedRoute isAuthenticated={isAuthenticated} page={currentPage} protectedPages={protectedPages} fallback={<AuthPage mode="login" onSubmit={handleAuthSubmit} onSwitchMode={handleSwitchMode} onCancel={() => navigateTo("home")} message={authMessage} />}><AnalyticsPage /></ProtectedRoute>} /> */}
            <Route path="/jobs" element={<ProtectedRoute isAuthenticated={isAuthenticated} page={currentPage} protectedPages={protectedPages} fallback={<AuthPage mode="login" onSubmit={handleAuthSubmit} onSwitchMode={handleSwitchMode} onCancel={() => navigateTo("home")} message={authMessage} />}><JobsPage /></ProtectedRoute>} />
            <Route path="/question-generation" element={<ProtectedRoute isAuthenticated={isAuthenticated} page={currentPage} protectedPages={protectedPages} fallback={<AuthPage mode="login" onSubmit={handleAuthSubmit} onSwitchMode={handleSwitchMode} onCancel={() => navigateTo("home")} message={authMessage} />}><ModuleDetailPage page={currentPage} /></ProtectedRoute>} />
            <Route path="/evaluation" element={<ProtectedRoute isAuthenticated={isAuthenticated} page={currentPage} protectedPages={protectedPages} fallback={<AuthPage mode="login" onSubmit={handleAuthSubmit} onSwitchMode={handleSwitchMode} onCancel={() => navigateTo("home")} message={authMessage} />}><ModuleDetailPage page={currentPage} /></ProtectedRoute>} />
            <Route path="/explanations" element={<ProtectedRoute isAuthenticated={isAuthenticated} page={currentPage} protectedPages={protectedPages} fallback={<AuthPage mode="login" onSubmit={handleAuthSubmit} onSwitchMode={handleSwitchMode} onCancel={() => navigateTo("home")} message={authMessage} />}><ModuleDetailPage page={currentPage} /></ProtectedRoute>} />
            <Route path="/analytics" element={<ProtectedRoute isAuthenticated={isAuthenticated} page={currentPage} protectedPages={protectedPages} fallback={<AuthPage mode="login" onSubmit={handleAuthSubmit} onSwitchMode={handleSwitchMode} onCancel={() => navigateTo("home")} message={authMessage} />}><AnalyticsPage navigate={navigateTo} /></ProtectedRoute>} />
            <Route path="/jobs/search" element={<ProtectedRoute isAuthenticated={isAuthenticated} page={currentPage} protectedPages={protectedPages} fallback={<AuthPage mode="login" onSubmit={handleAuthSubmit} onSwitchMode={handleSwitchMode} onCancel={() => navigateTo("home")} message={authMessage} />}><JobsPage /></ProtectedRoute>} />
            <Route path="/jobs/results" element={<ProtectedRoute isAuthenticated={isAuthenticated} page={currentPage} protectedPages={protectedPages} fallback={<AuthPage mode="login" onSubmit={handleAuthSubmit} onSwitchMode={handleSwitchMode} onCancel={() => navigateTo("home")} message={authMessage} />}><JobResultsPage /></ProtectedRoute>} />
            <Route path="*" element={<Navigate to="/home" replace />} />
          </Routes>
        </AnimatePresence>
      </main>

   {currentPage !== "mock-test" && (
  <nav className="bottom-nav" aria-label="Mobile navigation">
    {bottomNav.map((item) => {
      const Icon = item.icon;

      const navigateTo = (nextPage) => {
  if (currentPage === "mock-test" && nextPage !== "interview-results") {
    showFlash("Test is in progress. Navigation is locked.", "error");
    return;
  }

  if (protectedPages.has(nextPage) && !isAuthenticated) {
    const authPrompt = "Please sign in to access that workspace.";
    setAuthMessage(authPrompt);
    showFlash(authPrompt, "error");
    navigate("/login");
    setMenuOpen(false);
    return;
  }

  navigate(`/${nextPage}`);
  setMenuOpen(false);
};

      return (
        <button
          className={currentPage === item.id ? "active" : ""}
          key={item.id}
          onClick={() => navigateTo(item.id)}
        >
          <Icon size={19} />
          <span>{item.label}</span>
        </button>
      );
    })}
  </nav>
)}
    </div>
  );
}