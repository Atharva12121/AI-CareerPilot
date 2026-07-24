import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2, XCircle, ChevronDown, Home, RotateCcw } from "lucide-react";
import PageShell from "../ui/PageShell";
import SectionIntro from "../ui/SectionIntro";

const BACKEND_URL =  import.meta.env.VITE_APP_Backend || "http://localhost:8081";

function ScoreRing({ score, size = 120 }) {
  const radius = (size - 12) / 2;
  const circumference = 2 * Math.PI * radius;
  const pct = Math.max(0, Math.min(100, score || 0));
  const offset = circumference - (pct / 100) * circumference;
  const tone = pct >= 75 ? "high" : pct >= 45 ? "mid" : "low";

  return (
    <div className={`score-ring-wrap tone-${tone}`}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle className="score-ring-track" cx={size / 2} cy={size / 2} r={radius} strokeWidth="9" fill="none" />
        <motion.circle
          className="score-ring-fill"
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth="9"
          fill="none"
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1.1, ease: "easeOut" }}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </svg>
      <div className="score-ring-center">
        <strong>{Math.round(pct)}%</strong>
        <span>Overall</span>
      </div>
    </div>
  );
}

function QuestionAccordion({ question, index }) {
  const [open, setOpen] = useState(false);
  const notAnswered = question.userAnswer == null;

  return (
    <div className="eq-accordion-card">
      <button type="button" className="eq-accordion-header" onClick={() => setOpen((o) => !o)}>
        <span className="eq-index">Q{index + 1}</span>
        <span className="eq-question-preview">{question.questionText}</span>
        <div className="eq-header-right">
          <span className={`eq-type-badge ${question.type.toLowerCase()}`}>{question.type.replace("_", " ")}</span>
          {notAnswered ? (
            <span className="eq-status skipped">Not answered</span>
          ) : question.correct ? (
            <span className="eq-status correct"><CheckCircle2 size={15} /> Correct</span>
          ) : (
            <span className="eq-status incorrect"><XCircle size={15} /> Incorrect</span>
          )}
          <motion.span animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.2 }}>
            <ChevronDown size={18} />
          </motion.span>
        </div>
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            className="eq-accordion-body"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            <div className="eq-answer-row">
              <strong>Your answer:</strong>
              <span>{question.userAnswer || "Not answered"}</span>
            </div>

            {question.correctAnswer && (
              <div className="eq-answer-row">
                <strong>Expected answer:</strong>
                <span>{question.correctAnswer}</span>
              </div>
            )}

            {question.explanation && (
              <div className="eq-explanation">
                <strong>{question.correct ? "Why this is correct" : "Explanation"}</strong>
                <p>{question.explanation}</p>
              </div>
            )}

            {question.interviewTip && (
              <div className="eq-tip">
                <span>Tip: {question.interviewTip}</span>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function EvaluationDetailPage({ navigate }) {
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    const testId = sessionStorage.getItem("lastTestId");
    if (!testId) {
      setErrorMsg("No test selected. Please complete a test first.");
      setLoading(false);
      return;
    }

    const fetchResults = async () => {
      try {
        const response = await fetch(`${BACKEND_URL}/api/mocktest/${testId}/results`);
        const data = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(data.message || "Could not load evaluation.");
        setResults(data);
      } catch (err) {
        setErrorMsg(err.message || "Could not load evaluation.");
      } finally {
        setLoading(false);
      }
    };

    fetchResults();
  }, []);

  const handleDone = () => navigate("home");
  const handleTakeAnother = () => navigate("interview");

  if (loading) {
    return (
      <PageShell>
        <section className="section-pad page-hero">
          <div className="job-loading-state">Loading evaluation...</div>
        </section>
      </PageShell>
    );
  }

  if (errorMsg || !results) {
    return (
      <PageShell>
        <section className="section-pad page-hero">
          <div className="job-empty-state">
            <p>{errorMsg || "No evaluation found."}</p>
            <button className="primary-btn" onClick={handleTakeAnother}>
              Start a new interview
            </button>
          </div>
        </section>
      </PageShell>
    );
  }

  const { evaluation, targetRole, targetCompany, questions } = results;
  const correctCount = questions.filter((q) => q.correct === true).length;

  return (
    <PageShell>
      <section className="section-pad page-hero">
        <SectionIntro
          kicker="Detailed evaluation"
          title={`Interview breakdown${targetCompany ? ` — ${targetCompany}` : ""}`}
          text={`Target role: ${targetRole || "N/A"}`}
        />

        <div className="glass-panel eval-summary-panel">
          <ScoreRing score={evaluation.overallScore} />
          <div className="eval-summary-text">
            <div className="eval-summary-stat">
              <strong>{correctCount}</strong>
              <span>of {questions.length} correct</span>
            </div>
            <p>{evaluation.overallFeedback}</p>
          </div>
        </div>

        <div className="feedback-grid">
          <div className="glass-panel feedback-card strengths">
            <h4>Strengths</h4>
            <p>{evaluation.strengths}</p>
          </div>
          <div className="glass-panel feedback-card weaknesses">
            <h4>Weaknesses</h4>
            <p>{evaluation.weaknesses}</p>
          </div>
          <div className="glass-panel feedback-card improvement">
            <h4>Improvement areas</h4>
            <p>{evaluation.improvementAreas}</p>
          </div>
        </div>

        <h3 className="eq-section-title">Question-by-question breakdown</h3>
        <div className="eq-accordion-list">
          {questions.map((q, i) => (
            <QuestionAccordion key={q.questionId} question={q} index={i} />
          ))}
        </div>

        <div className="eval-final-actions">
          <button type="button" className="secondary-btn" onClick={handleTakeAnother}>
            <RotateCcw size={16} /> Take another test
          </button>
          <button type="button" className="primary-btn" onClick={handleDone}>
            <Home size={16} /> Done
          </button>
        </div>
      </section>
    </PageShell>
  );
}