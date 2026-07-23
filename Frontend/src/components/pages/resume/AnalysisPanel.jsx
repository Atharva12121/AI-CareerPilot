import { Lightbulb, Loader2 } from "lucide-react";
import ProgressBar from "../../ui/ProgressBar";
import { ROLE_OPTIONS } from "./constants";
import ATSScoreCircle from "./ATSScoreCircle";

function normalizeItems(value) {
  if (!value) return [];
  if (Array.isArray(value)) return value.filter(Boolean);
  if (typeof value === "string") return value.trim() ? [value] : [];
  return [];
}

function SuggestionSection({ title, items, tone = "" }) {
  const normalized = normalizeItems(items);
  if (!normalized.length) return null;

  return (
    <div className={`resume-insight-section ${tone}`}>
      <h3>{title}</h3>
      <div className="suggestion-grid">
        {normalized.map((item, index) => (
          <div className="mini-card" key={`${title}-${index}`}>
            {typeof item === "string" ? item : item.text || item.label || JSON.stringify(item)}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function AnalysisPanel({
  status,
  errorMsg,
  result,
  skillBars,
  targetRole,
  roleInput,
  setRoleInput,
  onAnalyze,
  suggestionsStatus,
  suggestionsError,
  onSuggestions,
  suggestionsResult,
  canSuggest,
}) {
  return (
    <div className="resume-analysis-panel glass-panel">
      <div className="panel-head compact">
        <span>Analysis</span>
        <strong>Target role insights</strong>
      </div>

      <div className="role-select-row">
        <label htmlFor="role-input">Target role</label>
        <input
          id="role-input"
          type="text"
          list="role-options"
          placeholder="Search or type a role"
          value={roleInput}
          onChange={(e) => setRoleInput(e.target.value)}
        />
        <datalist id="role-options">
          {ROLE_OPTIONS.map((r) => (
            <option key={r} value={r} />
          ))}
        </datalist>
      </div>

      <div className="resume-action-row">
        <button type="button" className="auth-nav-btn" onClick={onAnalyze} disabled={status === "loading"}>
          {status === "loading" ? (
            <>
              <Loader2 size={16} className="spin" /> Analyzing...
            </>
          ) : (
            "Analyze resume"
          )}
        </button>
        {canSuggest && (
          <button
            type="button"
            className="auth-nav-btn secondary suggestions-btn"
            onClick={onSuggestions}
            disabled={suggestionsStatus === "loading"}
          >
            {suggestionsStatus === "loading" ? (
              <>
                <Loader2 size={16} className="spin" /> Getting suggestions...
              </>
            ) : (
              <>
                <Lightbulb size={16} /> Get suggestions
              </>
            )}
          </button>
        )}
      </div>

      {result && (
        <div className="resume-results-wrapper">
          {result.atsScore != null && (
            <div className="flex flex-col items-center gap-4 py-6">
              <ATSScoreCircle score={result.atsScore} />
              <p className="text-gray-600 text-center">
                ATS Match Score for <span className="font-semibold">{targetRole}</span>
              </p>
            </div>
          )}

          {skillBars.length > 0 && (
            <div className="score-stack">
              {skillBars.map((bar) => (
                <ProgressBar key={bar.label} {...bar} />
              ))}
            </div>
          )}
        </div>
      )}

      {suggestionsResult && (
        <div className="resume-suggestions-panel">
          <h3>Suggestions for {targetRole}</h3>
          <SuggestionSection title="Missing Skills" items={suggestionsResult.missingSkills} tone="missing-skill" />
          <SuggestionSection title="Suggestions" items={suggestionsResult.suggestions} />
          <SuggestionSection title="Overall Feedback" items={suggestionsResult.overallFeedback} />
          <SuggestionSection title="Feedback" items={suggestionsResult.feedback} />
          <SuggestionSection title="Strengths" items={suggestionsResult.strengths} />
          <SuggestionSection title="Areas For Improvement" items={suggestionsResult.areasForImprovement} />
          <SuggestionSection title="Recommendations" items={suggestionsResult.recommendations} />
        </div>
      )}
    </div>
  );
}