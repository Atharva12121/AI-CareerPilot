import { useState, useEffect, useRef, useCallback } from "react";
import { Upload, FileText, Sparkles, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import PageShell from "../../ui/PageShell";
import LoadingOverlay from "../../ui/LoadingOverlay";
import StatusMessage from "../../ui/StatusMessage";
import SavedResumesPanel from "../resume/SavedResumesPanel";

const BACKEND_URL = import.meta.env.VITE_APP_Backend || "http://localhost:8081";
const MAX_FILE_SIZE = 2 * 1024 * 1024; // 2MB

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

export default function JobsResumePage() {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [choice, setChoice] = useState(null); // null | "upload" | "existing"
  const [analyzing, setAnalyzing] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [keywords, setKeywords] = useState(null);

  const [resumes, setResumes] = useState([]);
  const [resumesLoading, setResumesLoading] = useState(true);
  const [resumesError, setResumesError] = useState("");
  const [selectedResumeId, setSelectedResumeId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const [isDragging, setIsDragging] = useState(false);
  const [uploadError, setUploadError] = useState("");

  useEffect(() => {
    const fetchResumes = async () => {
      setResumesLoading(true);
      setResumesError("");
      try {
        const userId = getStoredUserId();
        if (!userId) {
          setResumesError("Please log in to see saved resumes.");
          setResumes([]);
          return;
        }
        const response = await fetch(`${BACKEND_URL}/api/resume/list?userId=${encodeURIComponent(userId)}`);
        const data = await response.json().catch(() => []);
        if (!response.ok) throw new Error("Could not load saved resumes.");
        setResumes(Array.isArray(data) ? data : []);
      } catch (err) {
        setResumesError(err.message || "Could not load saved resumes.");
        setResumes([]);
      } finally {
        setResumesLoading(false);
      }
    };

    fetchResumes();
  }, []);

  // Auto-dismiss the upload validation error (e.g. "file too large") after a few seconds
  useEffect(() => {
    if (!uploadError) return;
    const timer = setTimeout(() => setUploadError(""), 4000);
    return () => clearTimeout(timer);
  }, [uploadError]);

  const hasResumes = resumes.length > 0;
  const latestResume = hasResumes
    ? [...resumes].sort((a, b) => new Date(b.uploadedAt) - new Date(a.uploadedAt))[0]
    : null;

  const validateFile = (file) => {
    if (!file) return "No file selected.";
    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
      return "Only PDF files are supported.";
    }
    if (file.size > MAX_FILE_SIZE) {
      return `File is too large (${(file.size / (1024 * 1024)).toFixed(1)}MB). Max size is 2MB.`;
    }
    return null;
  };

  const analyzeUpload = async (file) => {
    const validationError = validateFile(file);
    if (validationError) {
      setUploadError(validationError);
      return;
    }
    setUploadError("");
    setAnalyzing(true);
    setErrorMsg("");
    setKeywords(null);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch(`${BACKEND_URL}/api/jobs/keywords/upload`, {
        method: "POST",
        body: formData,
      });
      const data = await response.json().catch(() => ({}));

      if (!response.ok) throw new Error(data.message || "Could not analyze resume.");
      setKeywords(data);
    } catch (err) {
      setErrorMsg(err.message || "Could not analyze resume. Please check your connection and try again.");
    } finally {
      setAnalyzing(false);
    }
  };

  const analyzeSaved = async (resumeId) => {
    setSelectedResumeId(resumeId);
    setAnalyzing(true);
    setErrorMsg("");
    setKeywords(null);

    try {
      const userId = getStoredUserId();
      const response = await fetch(
        `${BACKEND_URL}/api/jobs/keywords/from-saved/${resumeId}?userId=${userId}`,
        { method: "GET" }
      );
      const data = await response.json().catch(() => ({}));

      if (!response.ok) throw new Error(data.message || "Could not analyze resume.");
      setKeywords(data);
    } catch (err) {
      setErrorMsg(err.message || "Could not analyze resume.");
      setSelectedResumeId(null);
    } finally {
      setAnalyzing(false);
    }
  };

  const handleDeleteResume = async (resumeId, e) => {
    e.stopPropagation();
    setDeletingId(resumeId);
    try {
      const response = await fetch(`${BACKEND_URL}/api/resumes/${resumeId}`, { method: "DELETE" });
      if (!response.ok) throw new Error("Could not delete resume.");
      setResumes((current) => current.filter((r) => r.id !== resumeId));
      if (selectedResumeId === resumeId) {
        setSelectedResumeId(null);
        setKeywords(null);
      }
    } catch (err) {
      setResumesError(err.message || "Could not delete resume.");
    } finally {
      setDeletingId(null);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) analyzeUpload(file);
    e.target.value = ""; // allow re-selecting the same file if they retry
  };

  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) analyzeUpload(file);
  }, []);

  const openFilePicker = () => {
    fileInputRef.current?.click();
  };

  const handleFindJobs = () => {
    if (!keywords) return;
    const params = new URLSearchParams({
      role: (keywords.role || "").replaceAll(" ", "-"),
      location: keywords.location || "",
      maxDaysOld: "7",
    });
      sessionStorage.setItem("lastJobSearchParams", params.toString()); // add this line
    navigate(`/jobs/results?${params.toString()}`);
  };

  const useLatestResume = () => {
    if (latestResume) analyzeSaved(latestResume.id);
  };

  const resetChoice = () => {
    setChoice(null);
    setKeywords(null);
    setErrorMsg("");
    setUploadError("");
    setSelectedResumeId(null);
  };

  useEffect(() => {
    if (resumesLoading) return;
    if (choice !== null) return;
    setChoice(hasResumes ? null : "upload");
  }, [resumesLoading, hasResumes, choice]);

  return (
    <PageShell>
      <section className="section-pad split-section page-hero">
        <div className="glass-panel job-search-panel">
          <div className="panel-header">
            <h3>Match jobs from your resume</h3>
            <p>We'll pull your role and location to search live openings.</p>
          </div>

          {resumesLoading && (
            <div className="job-loading-state">Checking your resumes...</div>
          )}

          {!resumesLoading && choice === null && hasResumes && (
            <div className="resume-source-choice">
              {latestResume && (
                <button type="button" className="quick-latest-btn" onClick={useLatestResume}>
                  <Sparkles size={16} />
                  <span>
                    Use latest resume — <strong>{latestResume.fileName}</strong>
                  </span>
                  <ArrowRight size={16} />
                </button>
              )}

              <div className="choice-divider"><span>or choose</span></div>

              <div className="choice-cards">
                <button type="button" className="choice-card" onClick={() => setChoice("upload")}>
                  <Upload size={28} />
                  <strong>Upload a new resume</strong>
                  <span>We'll extract your skills and role fit automatically.</span>
                </button>
                <button type="button" className="choice-card" onClick={() => setChoice("existing")}>
                  <FileText size={28} />
                  <strong>Use an existing resume</strong>
                  <span>Pick from resumes you've already uploaded.</span>
                </button>
              </div>
            </div>
          )}

          {choice === "upload" && !keywords && (
            <div>
              <div
                className={`drop-zone ${isDragging ? "dragging" : ""}`}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={openFilePicker}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") openFilePicker(); }}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="application/pdf,.pdf"
                  onChange={handleFileChange}
                  style={{ display: "none" }}
                  disabled={analyzing}
                />
                <Upload size={30} className="drop-zone-icon" />
                <strong>{isDragging ? "Drop your resume here" : "Drag & drop your resume"}</strong>
                <span>or click to browse — PDF only, max 2MB</span>
              </div>

              {uploadError && <StatusMessage type="error" message={uploadError} />}

              {hasResumes && (
                <button type="button" className="link-btn" onClick={resetChoice}>
                  Back
                </button>
              )}
            </div>
          )}

          {choice === "existing" && !keywords && (
            <div>
              <SavedResumesPanel
                resumes={resumes}
                resumesLoading={resumesLoading}
                resumesError={resumesError}
                selectedResumeId={selectedResumeId}
                deletingId={deletingId}
                onSelectResume={analyzeSaved}
                onDeleteResume={handleDeleteResume}
              />
              <button type="button" className="link-btn" onClick={resetChoice}>
                Back
              </button>
            </div>
          )}

          {errorMsg && !analyzing && <StatusMessage type="error" message={errorMsg} />}

          {keywords && !analyzing && (
            <div className="job-signal-list">
              <div>
                <strong>Preferred role</strong>
                <span>{keywords.role || "Not detected"}</span>
              </div>

              <div>
                <strong>Location</strong>
                <span>{keywords.location || "Not detected"}</span>
              </div>

              <div className="signal-actions">
                <button type="button" className="secondary-btn" onClick={resetChoice}>
                  Try a different resume
                </button>
                <button type="button" className="primary-btn" onClick={handleFindJobs}>
                  Search jobs
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

      {analyzing && <LoadingOverlay message="Analyzing your resume..." />}
    </PageShell>
  );
}