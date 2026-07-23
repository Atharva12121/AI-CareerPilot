import { useState, useEffect, useMemo } from "react";
import { motion } from "framer-motion";
import PageShell from "../ui/PageShell";
import SectionIntro from "../ui/SectionIntro";
import ProgressBar from "../ui/ProgressBar";
import { ShieldAlert, LogOut, Eye } from "lucide-react";
// const [violationStats, setViolationStats] = useState(null);
const BACKEND_URL = "http://localhost:8081"|| import.meta.env.VITE_APP_Backend;


function getStoredUserId() {
  const directId = localStorage.getItem("userId") || localStorage.getItem("currentUserId");
  if (directId) return directId;
  const possibleKeys = ["careerprep-auth", "user", "currentUser"];
  for (const key of possibleKeys) {
    const storedValue = localStorage.getItem(key);
    if (!storedValue) continue;
    try {
      const parsed = JSON.parse(storedValue);
      return parsed.id || parsed.userId || parsed.user?.id || null;
    } catch {
      return null;
    }
  }
  return null;
}

// --- Period grouping helpers ---

function getWeekStart(date) {
  const d = new Date(date);
  const day = d.getDay();
  const diff = (day === 0 ? -6 : 1) - day;
  d.setDate(d.getDate() + diff);
  d.setHours(0, 0, 0, 0);
  return d;
}

function groupKeyFor(granularity, date) {
  const d = new Date(date);
  if (granularity === "day") return d.toISOString().slice(0, 10);
  if (granularity === "week") return getWeekStart(d).toISOString().slice(0, 10);
  if (granularity === "month") return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
  return String(d.getFullYear());
}

function labelFor(granularity, key) {
  if (granularity === "day") {
    return new Date(key).toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric", year: "numeric" });
  }
  if (granularity === "week") {
    const start = new Date(key);
    const end = new Date(start);
    end.setDate(end.getDate() + 6);
    const fmt = (d) => d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
    return `${fmt(start)} – ${fmt(end)}, ${start.getFullYear()}`;
  }
  if (granularity === "month") {
    const [year, month] = key.split("-");
    return new Date(Number(year), Number(month) - 1).toLocaleDateString(undefined, { month: "long", year: "numeric" });
  }
  return key;
}

function shortLabelFor(granularity, key) {
  if (granularity === "day") return new Date(key).toLocaleDateString(undefined, { month: "short", day: "numeric" });
  if (granularity === "week") return getWeekStart(key).toLocaleDateString(undefined, { month: "short", day: "numeric" });
  if (granularity === "month") {
    const [year, month] = key.split("-");
    return new Date(Number(year), Number(month) - 1).toLocaleDateString(undefined, { month: "short", year: "2-digit" });
  }
  return key;
}

// --- Animated circular score ring ---

function ScoreRing({ score, label, size = 132 }) {
  const radius = (size - 14) / 2;
  const circumference = 2 * Math.PI * radius;
  const pct = Math.max(0, Math.min(100, score || 0));
  const offset = circumference - (pct / 100) * circumference;

  const tone = pct >= 75 ? "high" : pct >= 45 ? "mid" : "low";

  return (
    <div className={`score-ring-wrap tone-${tone}`}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle
          className="score-ring-track"
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth="10"
          fill="none"
        />
        <motion.circle
          className="score-ring-fill"
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth="10"
          fill="none"
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: score != null ? offset : circumference }}
          transition={{ duration: 1.1, ease: "easeOut" }}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </svg>
      <div className="score-ring-center">
        <motion.strong
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4, duration: 0.4 }}
        >
          {score != null ? `${Math.round(score)}%` : "—"}
        </motion.strong>
        <span>{label}</span>
      </div>
    </div>
  );
}

// --- Interactive trend chart (line + points) ---

function TrendChart({ periods, granularity }) {
  const chartData = useMemo(() => {
    return [...periods]
      .filter((p) => p.tests.length > 0)
      .sort((a, b) => (a.key > b.key ? 1 : -1))
      .slice(-8);
  }, [periods]);

  const [hoverIndex, setHoverIndex] = useState(null);

  if (chartData.length === 0) {
    return <div className="trend-empty">Not enough data yet to show a trend.</div>;
  }

  const width = 640;
  const height = 200;
  const padX = 30;
  const padY = 24;
  const innerW = width - padX * 2;
  const innerH = height - padY * 2;

  const points = chartData.map((p, i) => {
    const x = chartData.length === 1 ? padX + innerW / 2 : padX + (i / (chartData.length - 1)) * innerW;
    const y = padY + innerH - ((p.avgScore || 0) / 100) * innerH;
    return { x, y, ...p };
  });

  const pathD = points.map((pt, i) => `${i === 0 ? "M" : "L"} ${pt.x} ${pt.y}`).join(" ");
  const areaD = `${pathD} L ${points[points.length - 1].x} ${padY + innerH} L ${points[0].x} ${padY + innerH} Z`;

  return (
    <div className="trend-chart-wrap">
      <svg viewBox={`0 0 ${width} ${height}`} className="trend-chart-svg">
        {[0, 25, 50, 75, 100].map((g) => {
          const y = padY + innerH - (g / 100) * innerH;
          return (
            <g key={g}>
              <line x1={padX} y1={y} x2={width - padX} y2={y} className="trend-gridline" />
              <text x={4} y={y + 4} className="trend-axis-label">{g}</text>
            </g>
          );
        })}

        <motion.path
          d={areaD}
          className="trend-area"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.3 }}
        />

        <motion.path
          d={pathD}
          className="trend-line"
          fill="none"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1, ease: "easeInOut" }}
        />

        {points.map((pt, i) => (
          <g key={pt.key} onMouseEnter={() => setHoverIndex(i)} onMouseLeave={() => setHoverIndex(null)}>
            <circle cx={pt.x} cy={pt.y} r={14} fill="transparent" style={{ cursor: "pointer" }} />
            <motion.circle
              cx={pt.x}
              cy={pt.y}
              r={hoverIndex === i ? 6 : 4}
              className="trend-point"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.6 + i * 0.05, duration: 0.3 }}
            />
            <text x={pt.x} y={height - 4} textAnchor="middle" className="trend-axis-label">
              {shortLabelFor(granularity, pt.key)}
            </text>
          </g>
        ))}

        {hoverIndex != null && (
          <g>
            <line
              x1={points[hoverIndex].x}
              y1={padY}
              x2={points[hoverIndex].x}
              y2={padY + innerH}
              className="trend-hover-line"
            />
            <rect
              x={Math.min(Math.max(points[hoverIndex].x - 34, padX), width - padX - 68)}
              y={points[hoverIndex].y - 34}
              width="68"
              height="24"
              rx="6"
              className="trend-tooltip-bg"
            />
            <text
              x={Math.min(Math.max(points[hoverIndex].x, padX + 34), width - padX - 34)}
              y={points[hoverIndex].y - 18}
              textAnchor="middle"
              className="trend-tooltip-text"
            >
              {points[hoverIndex].avgScore != null ? `${points[hoverIndex].avgScore}%` : "—"}
            </text>
          </g>
        )}
      </svg>
    </div>
  );
}

// --- Status badge for abandoned/terminated tests ---
const reasonIcons = {
  FULLSCREEN_EXIT: Eye,
  TAB_SWITCH: LogOut,
  LEFT_PAGE: LogOut,
};

const reasonDisplayLabels = {
  FULLSCREEN_EXIT: "Exited fullscreen",
  TAB_SWITCH: "Switched tabs / lost focus",
  LEFT_PAGE: "Left the test page",
  UNKNOWN: "Other violation",
};

function TestStatusBadge({ status, terminationReason }) {
  if (status === "COMPLETED") return null;

  if (status === "TERMINATED_CHEATING") {
    return (
      <span className="test-status-badge violation">
        <ShieldAlert size={11} />
        {reasonDisplayLabels[terminationReason] || "Rule violation"}
      </span>
    );
  }

  if (status === "ABANDONED") {
    return (
      <span className="test-status-badge abandoned">
        <LogOut size={11} />
        Left incomplete
      </span>
    );
  }

  return null;
}

export default function AnalyticsPage({ navigate }) {
  const [stats, setStats] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");

  const [granularity, setGranularity] = useState("week");
  const [selectedPeriod, setSelectedPeriod] = useState("");
  const [violationStats, setViolationStats] = useState(null);
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setErrorMsg("");
      try {
        const userId = getStoredUserId();
        if (!userId) throw new Error("Please log in to view analytics.");

       const [statsRes, historyRes, violationsRes] = await Promise.all([
  fetch(`${BACKEND_URL}/api/mocktest/stats?userId=${userId}`),
  fetch(`${BACKEND_URL}/api/mocktest/history?userId=${userId}`),
  fetch(`${BACKEND_URL}/api/mocktest/violations?userId=${userId}`),
]);

const statsData = await statsRes.json().catch(() => ({}));
const historyData = await historyRes.json().catch(() => []);
const violationsData = await violationsRes.json().catch(() => null);

if (!statsRes.ok) throw new Error(statsData.message || "Could not load stats.");
if (!historyRes.ok) throw new Error("Could not load test history.");

setStats(statsData);
setHistory(Array.isArray(historyData) ? historyData : []);
setViolationStats(violationsRes.ok ? violationsData : null);
      } catch (err) {
        setErrorMsg(err.message || "Could not load analytics.");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const groupedPeriods = useMemo(() => {
    const groups = new Map();
    for (const test of history) {
      if (!test.submittedAt) continue;
      const key = groupKeyFor(granularity, test.submittedAt);
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(test);
    }
    return [...groups.entries()]
      .sort((a, b) => (a[0] < b[0] ? 1 : -1))
      .map(([key, tests]) => ({
        key,
        label: labelFor(granularity, key),
        tests: tests.sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt)),
        avgScore: (() => {
          const scored = tests.filter((t) => t.overallScore != null);
          if (scored.length === 0) return null;
          return Math.round(scored.reduce((sum, t) => sum + t.overallScore, 0) / scored.length);
        })(),
      }));
  }, [history, granularity]);

  useEffect(() => {
    setSelectedPeriod(groupedPeriods.length > 0 ? groupedPeriods[0].key : "");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [granularity, history.length]);

  const activePeriod = groupedPeriods.find((p) => p.key === selectedPeriod);

  const granularityOptions = [
    { key: "day", label: "Day" },
    { key: "week", label: "Week" },
    { key: "month", label: "Month" },
    { key: "year", label: "Year" },
  ];

  return (
    <PageShell>
      <section className="section-pad roadmap-section page-hero">
        {loading && <div className="job-loading-state">Loading your performance data...</div>}
        {errorMsg && !loading && <div className="form-error">{errorMsg}</div>}

        {!loading && !errorMsg && (
          <>
            <div className="score-rings-row">
              <div className="glass-panel score-ring-card">
                <ScoreRing score={stats?.averageScore} label="Average score" />
              </div>
              <div className="glass-panel score-ring-card">
                <ScoreRing score={stats?.bestScore} label="Best score" />
              </div>
              <div className="glass-panel score-ring-card total-tests-card">
                <motion.strong
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5 }}
                >
                  {stats?.totalTestsTaken ?? history.length}
                </motion.strong>
                <span>Tests completed</span>
              </div>
            </div>



          {violationStats && violationStats.totalFlaggedTests > 0 && (
  <div className="glass-panel violation-summary-panel">
    <div className="panel-head compact">
      <span>Test integrity</span>
      <strong>Flagged attempts</strong>
    </div>

    <div className="violation-stats-row">
      <div className="violation-stat">
        <ShieldAlert size={18} className="violation-stat-icon" />
        <div>
          <strong>{violationStats.totalTerminatedCheating}</strong>
          <span>Ended for rule violations</span>
        </div>
      </div>
      <div className="violation-stat">
        <LogOut size={18} className="violation-stat-icon muted" />
        <div>
          <strong>{violationStats.totalAbandoned}</strong>
          <span>Left incomplete</span>
        </div>
      </div>
    </div>

    {Object.keys(violationStats.reasonBreakdown || {}).length > 0 && (
      <div className="violation-breakdown">
        <span className="violation-breakdown-title">By violation type</span>
        <div className="violation-breakdown-list">
          {Object.entries(violationStats.reasonBreakdown).map(([reason, count]) => {
            const Icon = reasonIcons[reason] || ShieldAlert;
            return (
              <div className="violation-breakdown-item" key={reason}>
                <Icon size={14} />
                <span>{reasonDisplayLabels[reason] || reason}</span>
                <strong>{count}</strong>
              </div>
            );
          })}
        </div>
      </div>
    )}

    {violationStats.flaggedTests && violationStats.flaggedTests.length > 0 && (
      <div className="flagged-tests-list">
        <span className="violation-breakdown-title">Affected tests</span>
        {violationStats.flaggedTests.map((test) => (
          <div className="flagged-test-row" key={test.testId}>
            <div className="flagged-test-main">
              <strong>
                {test.targetCompany ? `${test.targetCompany} — ` : ""}
                {test.targetRole || "Role not specified"}
              </strong>
              <span className="flagged-test-date">
                {test.submittedAt ? new Date(test.submittedAt).toLocaleString() : ""}
              </span>
            </div>
            <TestStatusBadge status={test.status} terminationReason={test.terminationReason} />
            <button
              type="button"
              className="link-btn"
              onClick={() => {
                sessionStorage.setItem("lastTestId", String(test.testId));
                navigate("evaluation-detail");
              }}
            >
              View
            </button>
          </div>
        ))}
      </div>
    )}

    <p className="violation-summary-note">
      These attempts are excluded from your average score, but remain in your history below for reference.
    </p>
  </div>
)}


            <div className="glass-panel trend-panel">
              <div className="panel-head compact">
                <span>Performance trend</span>
                <strong>Average score by {granularity}</strong>
              </div>
              <TrendChart periods={groupedPeriods} granularity={granularity} />
            </div>

            <div className="glass-panel history-browser">
              <div className="panel-head compact">
                <span>Interview history</span>
                <strong>Browse by time period</strong>
              </div>

              <div className="granularity-toggle">
                {granularityOptions.map((opt) => (
                  <button
                    key={opt.key}
                    type="button"
                    className={granularity === opt.key ? "active" : ""}
                    onClick={() => setGranularity(opt.key)}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              <div className="history-filters">
                <label>
                  Select period
                  <select
                    value={selectedPeriod}
                    onChange={(e) => setSelectedPeriod(e.target.value)}
                    disabled={groupedPeriods.length === 0}
                  >
                    {groupedPeriods.length === 0 && <option value="">No tests yet</option>}
                    {groupedPeriods.map((p) => (
                      <option key={p.key} value={p.key}>
                        {p.label} ({p.tests.length} test{p.tests.length === 1 ? "" : "s"})
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              {activePeriod && activePeriod.tests && activePeriod.tests.length > 0 ? (
                <motion.div
                  className="period-results"
                  key={activePeriod.key}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35 }}
                >
                  <div className="period-summary">
                    <span>{activePeriod.label}</span>
                    <strong>
                      Average: {activePeriod.avgScore != null ? `${activePeriod.avgScore}%` : "N/A"}
                    </strong>
                  </div>

                  <div className="period-test-list">
                    {activePeriod.tests.map((test, i) => (
                      <motion.div
                        className={`period-test-card ${test.status !== "COMPLETED" ? "flagged" : ""}`}
                        key={test.testId}
                        initial={{ opacity: 0, x: -8 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.04, duration: 0.3 }}
                        whileHover={{ y: -2 }}
                      >
                        <div className="ptc-main">
                          <span className={`ptc-track-badge ${test.track === "COMPANY_SPECIFIC" ? "company" : "personal"}`}>
                            {test.track === "COMPANY_SPECIFIC"
                              ? `Company specific — ${test.targetCompany || "Company"}`
                              : "Personal development"}
                          </span>
                          <strong>{test.targetRole || "Role not specified"}</strong>
                          <span className="ptc-date">
                            {test.submittedAt ? new Date(test.submittedAt).toLocaleString() : ""}
                          </span>
                          <TestStatusBadge status={test.status} terminationReason={test.terminationReason} />
                        </div>
                        <div className="ptc-side">
                          <div className="ptc-mini-ring">
                            <ScoreRing score={test.overallScore} label="" size={56} />
                          </div>
                              <button
                              type="button"
                              className="secondary-btn"
                              onClick={() => {
                                sessionStorage.setItem("lastTestId", String(test.testId));
                                navigate("evaluation-detail");
                              }}
                            >
                              View evaluation
                            </button>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </motion.div>
              ) : (
                <div className="job-empty-state">
                  <p>No completed tests yet. Take a mock interview to see your history here.</p>
                </div>
              )}
            </div>
          </>
        )}
      </section>
    </PageShell>
  );
}