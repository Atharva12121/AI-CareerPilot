import { useMemo } from "react";
import PageShell from "../ui/PageShell";
import SectionIntro from "../ui/SectionIntro";

export default function InterviewResultsPage({ navigate }) {
  const evaluation = useMemo(() => {
    const stored = sessionStorage.getItem("lastEvaluation");
    return stored ? JSON.parse(stored) : null;
  }, []);

  if (!evaluation) {
    return (
      <PageShell>
        <section className="section-pad page-hero">
          <div className="job-empty-state">
            <p>No recent test results found.</p>
            <button className="primary-btn" onClick={() => navigate("interview-setup")}>
              Start a new interview
            </button>
          </div>
        </section>
      </PageShell>
    );
  }

  return (
    <PageShell>
      <section className="section-pad page-hero">
        <SectionIntro
          kicker="Evaluation"
          title="Your interview results"
          text="AI-generated feedback based on your responses."
        />
        <div className="glass-panel form-panel">
          <div className="mini-card">
            <strong>Overall score</strong>
            <span>{evaluation.overallScore}/100</span>
          </div>
          <div className="mini-card">
            <strong>Strengths</strong>
            <span>{evaluation.strengths}</span>
          </div>
          <div className="mini-card">
            <strong>Weaknesses</strong>
            <span>{evaluation.weaknesses}</span>
          </div>
          <div className="mini-card">
            <strong>Improvement areas</strong>
            <span>{evaluation.improvementAreas}</span>
          </div>
          <div className="mini-card">
            <strong>Overall feedback</strong>
            <span>{evaluation.overallFeedback}</span>
          </div>

          <div className="signal-actions">
            <button type="button" className="secondary-btn" onClick={() => navigate("interview-setup")}>
              Take another test
            </button>
            <button type="button" className="primary-btn" onClick={() => navigate("evaluation-detail")}>
              View detailed evaluation
            </button>
          </div>
        </div>
      </section>
    </PageShell>
  );
}