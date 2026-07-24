import { useState, useEffect, useMemo, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import PageShell from "../ui/PageShell";
import SectionIntro from "../ui/SectionIntro";
import StatusMessage from "../ui/StatusMessage";
import LoadingOverlay from "../ui/LoadingOverlay";
import { useFlash } from "../ui/FlashMessageContext";

const BACKEND_URL =  import.meta.env.VITE_APP_Backend;

function isFullscreenSupported() {
  return Boolean(
    document.documentElement.requestFullscreen ||
    document.documentElement.webkitRequestFullscreen
  );
}
function requestFullscreen() {
  const el = document.documentElement;
  if (el.requestFullscreen) return el.requestFullscreen();
  if (el.webkitRequestFullscreen) return el.webkitRequestFullscreen();
  return Promise.reject(new Error("Fullscreen not supported"));
}
function isCurrentlyFullscreen() {
  return Boolean(document.fullscreenElement || document.webkitFullscreenElement);
}

export default function MockTestPage({ navigate }) {
  const initialData = useMemo(() => {
    const stored = sessionStorage.getItem("activeMockTest");
    return stored ? JSON.parse(stored) : null;
  }, []);

  const [testId] = useState(initialData?.testId || null);
  const [questions] = useState(initialData?.questions || []);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");
  const [statusType, setStatusType] = useState("info");
  const [errorMsg, setErrorMsg] = useState("");
  const { showFlash } = useFlash();

  const hasSubmittedRef = useRef(false);
  const testIdRef = useRef(testId);

  const fullscreenSupported = useMemo(() => isFullscreenSupported(), []);
  const [testStarted, setTestStarted] = useState(false);
  const [terminating, setTerminating] = useState(false);

const computeInitialSecondsLeft = () => {
  if (!initialData) return 0;
  const durationSeconds = (initialData.duration || 30) * 60;
  if (!initialData.startedAt) return durationSeconds;

  // Defensive: if the backend sent a timezone-less LocalDateTime string,
  // treat it as UTC explicitly rather than letting the browser guess local time.
  let startedAtString = initialData.startedAt;
  if (!startedAtString.endsWith("Z") && !startedAtString.includes("+")) {
    startedAtString += "Z";
  }

  const startedAtMs = new Date(startedAtString).getTime();
  const elapsedSeconds = Math.floor((Date.now() - startedAtMs) / 1000);
  const remaining = durationSeconds - elapsedSeconds;
  return remaining > 0 ? remaining : 0;
};

  const [secondsLeft, setSecondsLeft] = useState(computeInitialSecondsLeft);
  const currentQuestion = questions[currentIndex];

  const saveCurrentAnswer = async () => {
    const value = answers[currentQuestion?.id];
    if (!value || !value.trim()) return;
    try {
      await fetch(`${BACKEND_URL}/api/mocktest/${testId}/answer`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ questionId: currentQuestion.id, userAnswer: value }),
      });
    } catch {
      setErrorMsg("Could not save this answer. Check your connection.");
    }
  };

  const handleFinalSubmit = useCallback(async (reason = null) => {
    if (hasSubmittedRef.current) return;
    hasSubmittedRef.current = true;

    setSubmitting(true);
    setErrorMsg("");
    if (reason) setTerminating(true);
    await saveCurrentAnswer();

    try {
      const url = reason
        ? `${BACKEND_URL}/api/mocktest/${testIdRef.current}/submit?reason=${encodeURIComponent(reason)}`
        : `${BACKEND_URL}/api/mocktest/${testIdRef.current}/submit`;

      const response = await fetch(url, { method: "POST" });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.message || "Could not submit test.");

      sessionStorage.setItem("lastEvaluation", JSON.stringify(data));
      sessionStorage.setItem("lastTestId", String(testIdRef.current));
      sessionStorage.removeItem("activeMockTest");

      if (document.fullscreenElement) document.exitFullscreen?.();

      showFlash(
        reason ? "Your test was ended automatically and submitted for evaluation." : "Mock test submitted successfully.",
        reason ? "error" : "success"
      );
      navigate("interview-results");
    } catch (err) {
      setErrorMsg(err.message || "Could not submit test.");
      setSubmitting(false);
      setTerminating(false);
      hasSubmittedRef.current = false;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [navigate, showFlash]);

  // --- Fullscreen exit = immediate auto-submit ---
  useEffect(() => {
    if (!testStarted || !fullscreenSupported) return;
    const handleFullscreenChange = () => {
      if (!isCurrentlyFullscreen() && !hasSubmittedRef.current) {
        handleFinalSubmit("FULLSCREEN_EXIT");
      }
    };
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    document.addEventListener("webkitfullscreenchange", handleFullscreenChange);
    return () => {
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
      document.removeEventListener("webkitfullscreenchange", handleFullscreenChange);
    };
  }, [testStarted, fullscreenSupported, handleFinalSubmit]);

  // --- Tab switch / window blur = immediate auto-submit ---
  // Two signals instead of one: visibilitychange can lag slightly on some
  // browsers, window blur fires the instant focus leaves the window (alt-tab,
  // clicking another app, opening devtools as a separate window, etc.)
  useEffect(() => {
    if (!testStarted) return;

    const handleVisibilityChange = () => {
      if (document.hidden && !hasSubmittedRef.current) {
        handleFinalSubmit("TAB_SWITCH");
      }
    };
    const handleWindowBlur = () => {
      if (!hasSubmittedRef.current) {
        handleFinalSubmit("TAB_SWITCH");
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("blur", handleWindowBlur);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("blur", handleWindowBlur);
    };
  }, [testStarted, handleFinalSubmit]);

  // --- Warn on refresh/close, notify backend if they actually leave ---
  useEffect(() => {
    if (!testStarted) return;
    const handleBeforeUnload = (e) => {
      if (hasSubmittedRef.current) return;
      e.preventDefault();
      e.returnValue = "";
    };
    const handlePageHide = () => {
      if (hasSubmittedRef.current) return;
      navigator.sendBeacon(`${BACKEND_URL}/api/mocktest/${testIdRef.current}/leave`);
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    window.addEventListener("pagehide", handlePageHide);
    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
      window.removeEventListener("pagehide", handlePageHide);
    };
  }, [testStarted]);

  // --- Block common shortcut keys used to escape/cheat during the test ---
  useEffect(() => {
    if (!testStarted) return;
    const blockedKeyCombo = (e) => {
      // Alt+Tab can't be blocked by JS (OS-level), but Ctrl/Cmd+Tab,
      // F11, Escape (fullscreen exit shortcut), and devtools shortcuts can be intercepted
      const isDevToolsShortcut =
        e.key === "F12" ||
        ((e.ctrlKey || e.metaKey) && e.shiftKey && ["I", "J", "C"].includes(e.key.toUpperCase()));
      const isViewSourceShortcut = (e.ctrlKey || e.metaKey) && e.key.toUpperCase() === "U";

      if (isDevToolsShortcut || isViewSourceShortcut) {
        e.preventDefault();
      }
    };
    window.addEventListener("keydown", blockedKeyCombo);
    return () => window.removeEventListener("keydown", blockedKeyCombo);
  }, [testStarted]);

  // --- Timer ---
  useEffect(() => {
    if (!testStarted || !testId) return;
    if (secondsLeft <= 0) {
      handleFinalSubmit(null);
      return;
    }
    const timer = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          clearInterval(timer);
          handleFinalSubmit(null);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [testStarted, testId]);

  const handleBeginTest = async () => {
    if (fullscreenSupported) {
      try {
        await requestFullscreen();
      } catch {
        setErrorMsg("Fullscreen permission was denied. Please allow fullscreen to begin the test.");
        return;
      }
    }
    setTestStarted(true);
  };

  if (!testId || questions.length === 0) {
    return (
      <PageShell>
        <section className="section-pad interview-section page-hero">
          <div className="job-empty-state">
            <p>No active test found. Please set up a new interview first.</p>
            <button className="primary-btn" onClick={() => navigate("interview-setup")}>
              Go to setup
            </button>
          </div>
        </section>
      </PageShell>
    );
  }

  if (terminating) {
    return (
      <PageShell>
        <section className="section-pad interview-section page-hero">
          <LoadingOverlay message="Ending your test and generating your evaluation..." />
        </section>
      </PageShell>
    );
  }

  if (!testStarted) {
    return (
    <PageShell>
  <section className="section-pad interview-section page-hero">
    <div className="exam-card glass-panel">

      <div className="exam-header">
        <div className="exam-icon">🛡</div>

        <div>
          <span className="exam-badge">
            Secure Examination Mode
          </span>

          <h2>Before You Begin</h2>

          <p>
            Please review the instructions carefully before starting your
            assessment. Once started, the test will run in a secure
            environment until completion.
          </p>
        </div>
      </div>

      <div className="rules-grid">

        <div className="rule-card">
          <span>🖥</span>
          <div>
            <h4>Fullscreen Required</h4>
            <p>Leaving fullscreen submits the test automatically.</p>
          </div>
        </div>

        <div className="rule-card">
          <span>🚫</span>
          <div>
            <h4>No Tab Switching</h4>
            <p>Changing tabs or windows ends the assessment.</p>
          </div>
        </div>

        <div className="rule-card">
          <span>⏱</span>
          <div>
            <h4>Timer</h4>
            <p>Your answers are auto-submitted when time expires.</p>
          </div>
        </div>

        <div className="rule-card">
          <span>📋</span>
          <div>
            <h4>Clipboard Disabled</h4>
            <p>Copy, paste, right-click and DevTools are blocked.</p>
          </div>
        </div>

        <div className="rule-card">
          <span>✅</span>
          <div>
            <h4>Submit Anytime</h4>
            <p>You may finish the assessment before the timer ends.</p>
          </div>
        </div>

        <div className="rule-card">
          <span>🔒</span>
          <div>
            <h4>Secure Session</h4>
            <p>The assessment is monitored for rule violations.</p>
          </div>
        </div>

      </div>

      <div className="exam-warning">
        ⚠ By clicking <strong>Begin Assessment</strong>, you agree to follow
        the examination rules.
      </div>

      {!fullscreenSupported && (
        <StatusMessage
          type="info"
          message="Fullscreen isn't supported in this browser. Tab switching will still be monitored."
        />
      )}

      {errorMsg && (
        <StatusMessage
          type="error"
          message={errorMsg}
        />
      )}

      <button
        className="primary-btn begin-btn"
        onClick={handleBeginTest}
      >
        Begin Secure Assessment →
      </button>

    </div>
  </section>
</PageShell>
    );
  }

  const formatTime = (totalSeconds) => {
    const m = Math.floor(totalSeconds / 60);
    const s = totalSeconds % 60;
    return `${m}:${s.toString().padStart(2, "0")}`;
  };

  const isLowTime = secondsLeft <= 60;

  const handleAnswerChange = (value) => {
    setAnswers((current) => ({ ...current, [currentQuestion.id]: value }));
  };

  const goToQuestion = async (index) => {
    await saveCurrentAnswer();
    setCurrentIndex(index);
  };

  const handleNext = async () => {
    await saveCurrentAnswer();
    if (currentIndex < questions.length - 1) setCurrentIndex(currentIndex + 1);
  };

  const blockClipboard = (e) => e.preventDefault();
  const answeredCount = Object.keys(answers).filter((k) => answers[k]?.trim()).length;
  const progressPct = Math.round((answeredCount / questions.length) * 100);

  return (
    <PageShell>
      <section className="section-pad interview-section page-hero exam-mode">
        <div className="exam-header-strip">
          <span className="exam-hall-badge small">Examination Mode</span>
          <span className="exam-header-note">Do not exit fullscreen or switch tabs</span>
        </div>
        {submitting && <LoadingOverlay message="Submitting your answers..." />}

        <div className="mock-layout">
          <div
            className="glass-panel question-panel"
            onCopy={blockClipboard}
            onPaste={blockClipboard}
            onContextMenu={blockClipboard}
          >
            <div className={`timer-pill ${isLowTime ? "timer-low" : ""}`}>
              {formatTime(secondsLeft)} remaining
            </div>

            <div className="mock-progress-bar">
              <motion.div className="mock-progress-fill" animate={{ width: `${progressPct}%` }} transition={{ duration: 0.3 }} />
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={currentQuestion.id}
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -16 }}
                transition={{ duration: 0.25 }}
              >
                {currentQuestion.type === "MCQ" && currentQuestion.options ? (
                  <>
                    <h2>{currentQuestion.questionText}</h2>
                    <div className="mcq-options">
                      {currentQuestion.options.map((opt) => (
                        <label key={opt} className={`mcq-option-row ${answers[currentQuestion.id] === opt ? "selected" : ""}`}>
                          <input
                            type="radio"
                            name={`q-${currentQuestion.id}`}
                            checked={answers[currentQuestion.id] === opt}
                            onChange={() => handleAnswerChange(opt)}
                          />
                          {opt}
                        </label>
                      ))}
                    </div>
                  </>
                ) : (
                  <>
                    <h2>{currentQuestion.questionText}</h2>
                    <textarea
                      placeholder="Type your answer here (optional)..."
                      value={answers[currentQuestion.id] || ""}
                      onChange={(e) => handleAnswerChange(e.target.value)}
                    />
                  </>
                )}
              </motion.div>
            </AnimatePresence>

            {statusMsg && <StatusMessage type={statusType} message={statusMsg} />}
            {errorMsg && <StatusMessage type="error" message={errorMsg} />}

            <div className="resume-action-row">
              {currentIndex < questions.length - 1 ? (
                <button className="primary-btn" onClick={handleNext}>Save & next</button>
              ) : (
                <button className="primary-btn" onClick={() => handleFinalSubmit(null)} disabled={submitting}>
                  {submitting ? "Submitting..." : "Submit test"}
                </button>
              )}
            </div>
          </div>

          <div className="glass-panel side-questions">
            <div className="side-q-grid">
              {questions.map((q, index) => (
                <button
                  className={`${index === currentIndex ? "active" : ""} ${answers[q.id]?.trim() ? "answered" : ""}`}
                  key={q.id}
                  onClick={() => goToQuestion(index)}
                >
                  Q{index + 1}
                </button>
              ))}
            </div>
            <div className="mini-card">Progress: {answeredCount} of {questions.length} questions</div>
            <div className="mini-card">Tip: include example, impact, and trade-off where relevant.</div>
          </div>
        </div>
      </section>
    </PageShell>
  );
}