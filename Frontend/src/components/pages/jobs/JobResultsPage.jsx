import { useState, useEffect, useMemo } from "react";
import { useSearchParams, useNavigate, Link } from "react-router-dom";
import { Search, X } from "lucide-react";
import PageShell from "../../ui/PageShell";
import LoadingOverlay from "../../ui/LoadingOverlay";
import StatusMessage from "../../ui/StatusMessage";
import { jsPDF } from "jspdf";

const BACKEND_URL = import.meta.env.VITE_APP_Backend|| "http://localhost:8081" ;
const JOBS_PER_PAGE = 12;
const FETCH_RESULTS = 150;

const EXPERIENCE_RANGES = [
  { key: "fresher", label: "Fresher (0 years)", test: (text) =>
      /\bfresher\b|\bentry.level\b|\bgraduate\b|\btrainee\b|\b0.1 year/i.test(text) },
  { key: "0-2", label: "0 - 2 years", test: (text) =>
      /\b0.2 years?\b|\b1.2 years?\b|\bjunior\b/i.test(text) },
  { key: "2-5", label: "2 - 5 years", test: (text) =>
      /\b2.5 years?\b|\b3.5 years?\b|\bmid.level\b/i.test(text) },
  { key: "5-8", label: "5 - 8 years", test: (text) =>
      /\b5.8 years?\b|\b6.8 years?\b|\bsenior\b/i.test(text) },
  { key: "8+", label: "8+ years", test: (text) =>
      /\b8\+ years?\b|\b10\+ years?\b|\blead\b|\bprincipal\b|\barchitect\b/i.test(text) },
];

function matchesExperience(job, activeRanges) {
  if (activeRanges.length === 0) return true;
  const text = `${job.role} ${job.description || ""}`.toLowerCase();
  return activeRanges.some((key) => {
    const range = EXPERIENCE_RANGES.find((r) => r.key === key);
    return range && range.test(text);
  });
}

function computeMatchScore(job, skillsParam) {
  if (!skillsParam) return null;
  const skillList = skillsParam.split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);
  if (skillList.length === 0) return null;
  const text = `${job.role} ${job.description || ""}`.toLowerCase();
  const matched = skillList.filter((skill) => text.includes(skill));
  return Math.round((matched.length / skillList.length) * 100);
}

function formatRelativeTime(epochMillis) {
  if (!epochMillis) return "earlier";
  const diffSeconds = Math.floor((Date.now() - epochMillis) / 1000);
  if (diffSeconds < 60) return "just now";
  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) return `${diffMinutes} minute${diffMinutes === 1 ? "" : "s"} ago`;
  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours} hour${diffHours === 1 ? "" : "s"} ago`;
  const diffDays = Math.floor(diffHours / 24);
  return `${diffDays} day${diffDays === 1 ? "" : "s"} ago`;
}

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

export default function JobResultsPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const role = searchParams.get("role") || "";
  const skills = searchParams.get("skills") || "";
  const location = searchParams.get("location") || "";
  const maxDaysOld = searchParams.get("maxDaysOld") || "7";

  const userId = useMemo(() => getStoredUserId(), []);

  const [jobOpenings, setJobOpenings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const [fromCache, setFromCache] = useState(false);
  const [fetchedAt, setFetchedAt] = useState(null);

  const [jobTypes, setJobTypes] = useState({ fullTime: false, internshipOrOther: false });
  const [experienceRanges, setExperienceRanges] = useState([]);
  const [jobSearchText, setJobSearchText] = useState("");
  const [recentSearches, setRecentSearches] = useState([]);

  const fetchRecentSearches = async () => {
    if (!userId) {
      setRecentSearches([]);
      return;
    }
    try {
      const response = await fetch(`${BACKEND_URL}/api/jobs/recent?userId=${userId}`);
      const data = await response.json().catch(() => []);
      setRecentSearches(Array.isArray(data) ? data : []);
    } catch {
      setRecentSearches([]); // fail silently — this is a convenience feature, not critical
    }
  };


// useEffect(() => {
//   const fetchRecentSearches = async () => {
//     const userId = localStorage.getItem("userId");

//     if (!userId) {
//       setHasLastResults(false);
//       return;
//     }

//     try {
//       const response = await fetch(`${BACKEND_URL}/api/jobs/recent?userId=${userId}`);
//       const data = await response.json().catch(() => []);
//       setRecentSearches(Array.isArray(data) ? data : []);
//     } catch {
//       setHasLastResults(false);
//     }
//   };

//   checkJobHistory();
// }, []);


function highlightMatch(text, searchText) {
  if (!text) return text;
  const trimmed = searchText.trim();
  if (!trimmed) return text;

  const escaped = trimmed.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const regex = new RegExp(`(${escaped})`, "gi");
  const parts = text.split(regex);

  return parts.map((part, i) =>
    regex.test(part) && part.toLowerCase() === trimmed.toLowerCase() ? (
      <mark className="search-highlight" key={i}>{part}</mark>
    ) : (
      part
    )
  );
}




  useEffect(() => {
    fetchRecentSearches();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  useEffect(() => {
    let cancelled = false;

    const fetchJobs = async () => {
      setLoading(true);
      setErrorMsg("");
      setJobOpenings([]);
      setCurrentPage(1);
      setJobTypes({ fullTime: false, internshipOrOther: false });
      setExperienceRanges([]);
      setJobSearchText("");

      try {
        const params = new URLSearchParams({
          role, skills, location, maxDaysOld,
          maxResults: String(FETCH_RESULTS),
        });
        if (userId) params.append("userId", userId);

        const response = await fetch(`${BACKEND_URL}/api/jobs/search?${params.toString()}`);
        const data = await response.json().catch(() => ({}));

        if (!response.ok) throw new Error(data.message || "Could not load job openings.");
        if (cancelled) return;

        const jobs = Array.isArray(data.jobs) ? data.jobs : [];
        setJobOpenings(jobs);
        setFromCache(Boolean(data.fromCache));
        setFetchedAt(data.fetchedAtEpochMillis || null);

        fetchRecentSearches();
      } catch (err) {
        if (!cancelled) setErrorMsg(err.message || "Could not load job openings.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchJobs();
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [role, skills, location, maxDaysOld, userId]);

  const toggleJobType = (key) => {
    setJobTypes((current) => ({ ...current, [key]: !current[key] }));
    setCurrentPage(1);
  };

  const toggleExperience = (key) => {
    setExperienceRanges((current) =>
      current.includes(key) ? current.filter((k) => k !== key) : [...current, key]
    );
    setCurrentPage(1);
  };

  const clearFilters = () => {
    setJobTypes({ fullTime: false, internshipOrOther: false });
    setExperienceRanges([]);
    setJobSearchText("");
    setCurrentPage(1);
  };

  const runRecentSearch = (entry) => {
    const params = new URLSearchParams({
      role: entry.role || "",
      skills: entry.skills || "",
      location: entry.location || "",
      maxDaysOld: entry.maxDaysOld || "7",
    });
    navigate(`/jobs/results?${params.toString()}`);
  };

  const filteredJobs = useMemo(() => {
    const searchText = jobSearchText.trim().toLowerCase();

    return jobOpenings.filter((job) => {
      const anyTypeOn = jobTypes.fullTime || jobTypes.internshipOrOther;
      if (anyTypeOn) {
        const matchesType =
          (jobTypes.fullTime && job.type === "full_time") ||
          (jobTypes.internshipOrOther && (job.type === "internship" || job.type === "other"));
        if (!matchesType) return false;
      }
      if (!matchesExperience(job, experienceRanges)) return false;

      if (searchText) {
        const searchableText = [job.role, job.company, job.location, job.type, job.description]
          .filter(Boolean).join(" ").toLowerCase();
        if (!searchableText.includes(searchText)) return false;
      }
      return true;
    });
  }, [jobOpenings, jobTypes, experienceRanges, jobSearchText]);

  const totalPages = Math.max(1, Math.ceil(filteredJobs.length / JOBS_PER_PAGE));
  const pageJobs = filteredJobs.slice((currentPage - 1) * JOBS_PER_PAGE, currentPage * JOBS_PER_PAGE);

  const goToPage = (page) => {
    if (page < 1 || page > totalPages) return;
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const pageNumbers = useMemo(() => {
    const nums = [];
    const windowSize = 2;
    for (let p = Math.max(1, currentPage - windowSize); p <= Math.min(totalPages, currentPage + windowSize); p++) {
      nums.push(p);
    }
    return nums;
  }, [currentPage, totalPages]);

  const downloadCSV = () => {
    const headers = ["Role", "Company", "Location", "Type", "Posted", "Link"];
    const rows = filteredJobs.map((j) => [j.role, j.company, j.location, j.type, j.postedDate, j.url]);
    const csvContent = [headers, ...rows]
      .map((row) => row.map((cell) => `"${(cell || "").toString().replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "job_openings.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  const downloadPDF = () => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    let y = 20;

    doc.setFontSize(16);
    doc.text("Job Openings", pageWidth / 2, y, { align: "center" });
    y += 10;
    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text(`Generated on ${new Date().toLocaleDateString()} - ${filteredJobs.length} results`, pageWidth / 2, y, { align: "center" });
    y += 12;

    filteredJobs.forEach((job, index) => {
      if (y > 270) { doc.addPage(); y = 20; }
      doc.setFontSize(12);
      doc.setTextColor(20);
      doc.setFont(undefined, "bold");
      doc.text(`${index + 1}. ${job.role}`, 14, y);
      y += 6;
      doc.setFont(undefined, "normal");
      doc.setFontSize(10);
      doc.setTextColor(80);
      doc.text(`${job.company} - ${job.location} - ${job.type || "N/A"}`, 14, y);
      y += 6;
      doc.setTextColor(37, 99, 235);
      doc.textWithLink("View opening ->", 14, y, { url: job.url });
      doc.setDrawColor(37, 99, 235);
      doc.line(14, y + 1, 45, y + 1);
      y += 10;
    });

    doc.save("job_openings.pdf");
  };

  return (
    <PageShell>
      <section className="section-pad">
        <nav className="breadcrumb">
          <Link to="/jobs/search">Job Search</Link>
          <span>/</span>
          <span>Results</span>
        </nav>

        {!loading && !errorMsg && (
          <div className={`cache-status-banner ${fromCache ? "cached" : "fresh"}`}>
            {fromCache ? (
              <span>
                Showing results fetched {fetchedAt ? formatRelativeTime(fetchedAt) : "earlier"}. Cached job data
                is kept for up to 7 days.
              </span>
            ) : (
              <span>Showing the latest job openings matching your search.</span>
            )}
          </div>
        )}

        <div className="results-layout">
          <aside className="filter-sidebar glass-panel">
            <div className="filter-sidebar-header">
              <h3>Filters</h3>
              <button type="button" className="link-btn" onClick={clearFilters}>
                Clear all
              </button>
            </div>

            <div className="filter-block">
              <span className="filter-block-title">Search jobs</span>
              <div className="filter-search-wrap">
                <Search size={14} className="filter-search-icon" />
                <input
                  className="filter-search-input"
                  type="search"
                  value={jobSearchText}
                  onChange={(e) => { setJobSearchText(e.target.value); setCurrentPage(1); }}
                  placeholder="Search role, company, location..."
                />
                {jobSearchText && (
                  <button type="button" className="filter-search-clear" onClick={() => setJobSearchText("")}>
                    <X size={13} />
                  </button>
                )}
              </div>
            </div>

            <div className="filter-block">
              <span className="filter-block-title">Job type</span>
              <label className="checkbox-row">
                <input type="checkbox" checked={jobTypes.fullTime} onChange={() => toggleJobType("fullTime")} />
                Full-time
              </label>
              <label className="checkbox-row">
                <input
                  type="checkbox"
                  checked={jobTypes.internshipOrOther}
                  onChange={() => toggleJobType("internshipOrOther")}
                />
                Internship / Other
              </label>
            </div>

            <div className="filter-block">
              <span className="filter-block-title">Experience</span>
              {EXPERIENCE_RANGES.map((range) => (
                <label className="checkbox-row" key={range.key}>
                  <input
                    type="checkbox"
                    checked={experienceRanges.includes(range.key)}
                    onChange={() => toggleExperience(range.key)}
                  />
                  {range.label}
                </label>
              ))}
            </div>

            {userId && recentSearches.length > 0 && (
              <div className="filter-block recent-searches-block">
                <span className="filter-block-title">Already searched</span>
                {recentSearches.map((entry, i) => (
                  <button
                    type="button"
                    key={`${entry.label}-${entry.savedAtEpochMillis}-${i}`}
                    className="recent-search-chip"
                    onClick={() => runRecentSearch(entry)}
                  >
                    <span className="recent-search-label">{entry.label}</span>
                    <span className="recent-search-meta">
                      Searched {formatRelativeTime(entry.savedAtEpochMillis)}
                    </span>
                  </button>
                ))}
              </div>
            )}

            <Link to="/jobs/search" className="secondary-btn full-width text-center">
              Modify search
            </Link>
          </aside>

          <div className="results-main">
            <div className="results-toolbar">
              <span className="results-count">
                {loading ? "Searching..." : `${filteredJobs.length} result${filteredJobs.length === 1 ? "" : "s"} found`}
              </span>

              <div className="results-actions">
                <button type="button" className="secondary-btn" onClick={downloadCSV} disabled={filteredJobs.length === 0}>
                  Download CSV
                </button>
                <button type="button" className="secondary-btn" onClick={downloadPDF} disabled={filteredJobs.length === 0}>
                  Download PDF
                </button>
              </div>
            </div>

            {loading ? <LoadingOverlay message="Loading job openings..." /> : null}

            {!loading && errorMsg && <StatusMessage type="error" message={errorMsg} />}

            {!loading && !errorMsg && filteredJobs.length === 0 && (
              <div className="job-empty-state">
                <p>No job openings match your filters. Try clearing a filter or modifying your search.</p>
              </div>
            )}

            {!loading && pageJobs.length > 0 && (
              <>
                <div className="job-grid">
                  {pageJobs.map((job) => {
                    const score = computeMatchScore(job, skills);
                    return (
                     <article className="job-card" key={`${job.company}-${job.role}-${job.url}`}>
  <div>
    <span className="eyebrow">{job.type}</span>
    <h3>{highlightMatch(job.role, jobSearchText)}</h3>
    <p>{highlightMatch(job.company, jobSearchText)} - {highlightMatch(job.location, jobSearchText)}</p>
  </div>

  {computeMatchScore(job, skills) !== null && (
    <strong className="match-badge">{computeMatchScore(job, skills)}% skill match</strong>
  )}

  <button
    className="secondary-btn w-40 shrink-0 whitespace-nowrap"
    type="button"
    onClick={() => window.open(job.url, "_blank", "noopener,noreferrer")}
  >
    View opening
  </button>
</article>
                    );
                  })}
                </div>

                {totalPages > 1 && (
                  <nav className="pagination">
                    <button type="button" className="page-btn" onClick={() => goToPage(currentPage - 1)} disabled={currentPage === 1}>
                      Prev
                    </button>
                    {pageNumbers[0] > 1 && (
                      <>
                        <button type="button" className="page-btn" onClick={() => goToPage(1)}>1</button>
                        {pageNumbers[0] > 2 && <span className="page-ellipsis">...</span>}
                      </>
                    )}
                    {pageNumbers.map((p) => (
                      <button key={p} type="button" className={`page-btn ${p === currentPage ? "active" : ""}`} onClick={() => goToPage(p)}>
                        {p}
                      </button>
                    ))}
                    {pageNumbers[pageNumbers.length - 1] < totalPages && (
                      <>
                        {pageNumbers[pageNumbers.length - 1] < totalPages - 1 && <span className="page-ellipsis">...</span>}
                        <button type="button" className="page-btn" onClick={() => goToPage(totalPages)}>{totalPages}</button>
                      </>
                    )}
                    <button type="button" className="page-btn" onClick={() => goToPage(currentPage + 1)} disabled={currentPage === totalPages}>
                      Next
                    </button>
                  </nav>
                )}
              </>
            )}
          </div>
        </div>
      </section>
    </PageShell>
  );
}