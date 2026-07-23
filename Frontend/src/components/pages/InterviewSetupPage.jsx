import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Upload, FileText, CheckCircle2, ArrowRight, ArrowLeft, Sparkles } from "lucide-react";
import PageShell from "../ui/PageShell";
import SectionIntro from "../ui/SectionIntro";
import StatusMessage from "../ui/StatusMessage";
import LoadingOverlay from "../ui/LoadingOverlay";
import { useFlash } from "../ui/FlashMessageContext";

const BACKEND_URL = "http://localhost:8081"|| import.meta.env.VITE_APP_Backend;
const MAX_FILE_SIZE = 2 * 1024 * 1024;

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

const stepVariants = {
  enter: { opacity: 0, x: 24 },
  center: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: -24 },
};

export default function InterviewSetupPage({ navigate }) {
  const [step, setStep] = useState(1); // 1: track, 2: role/exp, 3: resume, done: generating
  const [track, setTrack] = useState("PERSONAL_DEVELOPMENT");
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [experienceLevel, setExperienceLevel] = useState("fresher");

  const [resumes, setResumes] = useState([]);
  const [resumesLoading, setResumesLoading] = useState(true);
  const [selectedResumeId, setSelectedResumeId] = useState(null);
  const [uploadingResume, setUploadingResume] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef(null);

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [statusMsg, setStatusMsg] = useState("");
  const [statusType, setStatusType] = useState("info");
  const [activeTestConflict, setActiveTestConflict] = useState(null);
  const [checkingConflict, setCheckingConflict] = useState(false);
  const { showFlash } = useFlash();

  useEffect(() => {
    const fetchResumes = async () => {
      setResumesLoading(true);
      try {
        const userId = getStoredUserId();
        if (!userId) return;
        const response = await fetch(`${BACKEND_URL}/api/resume/list?userId=${encodeURIComponent(userId)}`);
        const data = await response.json().catch(() => []);
        if (response.ok && Array.isArray(data)) {
          const sorted = [...data].sort((a, b) => new Date(b.uploadedAt) - new Date(a.uploadedAt));
          setResumes(sorted);
          if (sorted.length === 1) setSelectedResumeId(sorted[0].id);
          else if (sorted.length > 1) setSelectedResumeId(sorted[0].id); // default to latest, still changeable
        }
      } catch {
        // silent — resume step will just show upload option
      } finally {
        setResumesLoading(false);
      }
    };
    fetchResumes();
  }, []);

  const auto_uploadResume = async (file) => {
    if (!file) return;
    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
      setUploadError("Only PDF files are supported.");
      return;
    }
    if (file.size > MAX_FILE_SIZE) {
      setUploadError(`File is too large (${(file.size / (1024 * 1024)).toFixed(1)}MB). Max size is 2MB.`);
      return;
    }

    setUploadError("");
    setUploadingResume(true);
    try {
      const userId = getStoredUserId();
      const formData = new FormData();
      formData.append("file", file);
      formData.append("userId", userId);

      const response = await fetch(`${BACKEND_URL}/api/resume/save`, { method: "POST", body: formData });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.message || "Could not save resume.");

      const newResume = { id: data.id, fileName: data.fileName || file.name, uploadedAt: new Date().toISOString() };
      setResumes((current) => [newResume, ...current]);
      setSelectedResumeId(newResume.id);
    } catch (err) {
      setUploadError(err.message || "Could not upload resume.");
    } finally {
      setUploadingResume(false);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) auto_uploadResume(file);
    e.target.value = "";
  };

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) auto_uploadResume(file);
  }, []);

  const fetchActiveTest = async (userId) => {
    const response = await fetch(`${BACKEND_URL}/api/mocktest/active?userId=${userId}`);
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error("Could not check for an active test.");
    return data && data.testId ? data : null;
  };

  const canProceedFromStep2 = () => {
    if (track === "COMPANY_SPECIFIC" && !company.trim()) return false;
    return Boolean(role.trim());
  };

  const canGenerate = () => {
    if (track === "COMPANY_SPECIFIC") return canProceedFromStep2();
    return canProceedFromStep2() && Boolean(selectedResumeId);
  };

  const goNext = () => {
    setErrorMsg("");
    if (step === 1) {
      setStep(2);
      return;
    }
    if (step === 2) {
      if (!canProceedFromStep2()) {
        setErrorMsg(track === "COMPANY_SPECIFIC" ? "Please enter a company and role." : "Please enter a target role.");
        return;
      }
      setStep(track === "PERSONAL_DEVELOPMENT" ? 3 : 4);
      return;
    }
    if (step === 3) {
      if (!selectedResumeId) {
        setErrorMsg("Please select or upload a resume.");
        return;
      }
      setStep(4);
    }
  };

  const goBack = () => {
    setErrorMsg("");
    if (step === 4 && track === "COMPANY_SPECIFIC") setStep(2);
    else setStep((s) => Math.max(1, s - 1));
  };

  const handleGenerate = async () => {
    if (!canGenerate()) return;

    setLoading(true);
    setErrorMsg("");
    setStatusMsg("Generating your tailored question set...");
    setStatusType("info");

    try {
      const userId = getStoredUserId();
      if (!userId) throw new Error("Please log in first.");

      const response = await fetch(`${BACKEND_URL}/api/mocktest/start`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId,
          track,
          company: track === "COMPANY_SPECIFIC" ? company : null,
          role,
          experienceLevel,
          questionCount: 10,
          durationMinutes: 30,
          resumeId: track === "PERSONAL_DEVELOPMENT" ? selectedResumeId : null,
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (response.status === 409) {
        setCheckingConflict(true);
        try {
          const active = await fetchActiveTest(userId);
          if (active) {
            setActiveTestConflict(active);
            setStatusMsg("You already have an active test. Resume it or cancel it to generate a new one.");
            setStatusType("info");
          } else {
            setErrorMsg("A previous test is blocking this, but it couldn't be loaded. Please try again.");
            setStatusMsg("");
          }
        } catch (fetchErr) {
          setErrorMsg(fetchErr.message || "Could not load your active test.");
          setStatusMsg("");
        } finally {
          setCheckingConflict(false);
        }
        setLoading(false);
        return;
      }

      if (!response.ok) throw new Error(data.message || "Could not start test.");

      sessionStorage.setItem("activeMockTest", JSON.stringify(data));
      showFlash("Your mock test is ready. Good luck!", "success");
      navigate("mock-test");
    } catch (err) {
      setErrorMsg(err.message || "Could not start test.");
      setStatusMsg("");
      setStatusType("error");
    } finally {
      setLoading(false);
    }
  };

  const handleResumeActive = () => {
    if (!activeTestConflict) return;
    sessionStorage.setItem("activeMockTest", JSON.stringify(activeTestConflict));
    showFlash("Resuming your active mock test.", "info");
    navigate("mock-test");
  };

  const handleAbandonActive = async () => {
    if (!activeTestConflict) return;
    setErrorMsg("");
    try {
      const response = await fetch(`${BACKEND_URL}/api/mocktest/${activeTestConflict.testId}/abandon`, { method: "POST" });
      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.message || "Could not cancel the previous test.");
      }
      setActiveTestConflict(null);
      setStatusMsg("Previous test has been cancelled. You can generate a new one.");
      setStatusType("success");
    } catch (err) {
      setErrorMsg(err.message || "Could not cancel the previous test. Please try again.");
      setStatusMsg("");
    }
  };

  const totalSteps = track === "PERSONAL_DEVELOPMENT" ? 4 : 3;
  const visibleStepNumber = track === "PERSONAL_DEVELOPMENT" ? step : step === 4 ? 3 : step;

  return (
    <PageShell>
      <section className="section-pad page-hero form-page-grid">
        {(loading || checkingConflict) && (
          <LoadingOverlay message={checkingConflict ? "Checking active test..." : "Generating questions..."} />
        )}
        <SectionIntro
          
          title="AI-Powered Practice Tests"
          text="Choose personal development practice or company-specific preparation, and we'll generate a tailored question set."
        />

        {activeTestConflict ? (
          <motion.div
            className="glass-panel form-panel active-test-conflict"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <h3>You have a test already in progress</h3>
            <p>
              Started {new Date(activeTestConflict.startedAt).toLocaleString()} —{" "}
              {activeTestConflict.totalQuestions} questions, {activeTestConflict.duration} min.
            </p>
            <div className="signal-actions">
              <button type="button" className="secondary-btn" onClick={handleAbandonActive}>
                Cancel that test
              </button>
              <button type="button" className="primary-btn" onClick={handleResumeActive}>
                Resume it
              </button>
            </div>
          </motion.div>
        ) : (
          <div className="glass-panel form-panel setup-wizard">
            {statusMsg ? <StatusMessage type={statusType} message={statusMsg} /> : null}
            <div className="wizard-progress">
              {Array.from({ length: totalSteps }).map((_, i) => (
                <div key={i} className={`wizard-dot ${i + 1 <= visibleStepNumber ? "done" : ""} ${i + 1 === visibleStepNumber ? "current" : ""}`} />
              ))}
            </div>

            <AnimatePresence mode="wait">
              {step === 1 && (
                <motion.div key="step1" variants={stepVariants} initial="enter" animate="center" exit="exit" transition={{ duration: 0.25 }}>
                  <h3 className="wizard-step-title">How would you like to prepare?</h3>
                  <div className="track-choice-cards">
                    <button
                      type="button"
                      className={`track-choice-card ${track === "PERSONAL_DEVELOPMENT" ? "selected" : ""}`}
                      onClick={() => setTrack("PERSONAL_DEVELOPMENT")}
                    >
                      <Sparkles size={26} />
                      <strong>Personal development</strong>
                      <span>Practice questions based on your resume and skills.</span>
                      {track === "PERSONAL_DEVELOPMENT" && <CheckCircle2 className="track-check" size={18} />}
                    </button>
                    <button
                      type="button"
                      className={`track-choice-card ${track === "COMPANY_SPECIFIC" ? "selected" : ""}`}
                      onClick={() => setTrack("COMPANY_SPECIFIC")}
                    >
                      <FileText size={26} />
                      <strong>Company specific</strong>
                      <span>Simulate a real interview for a target company and role.</span>
                      {track === "COMPANY_SPECIFIC" && <CheckCircle2 className="track-check" size={18} />}
                    </button>
                  </div>

                  <div className="wizard-nav">
                    <span />
                    <button type="button" className="primary-btn" onClick={goNext}>
                      Continue <ArrowRight size={16} />
                    </button>
                  </div>
                </motion.div>
              )}

              {step === 2 && (
                <motion.div key="step2" variants={stepVariants} initial="enter" animate="center" exit="exit" transition={{ duration: 0.25 }}>
                  <h3 className="wizard-step-title">Tell us the target role</h3>

                  {track === "COMPANY_SPECIFIC" && (
                    <label>
                      Company name
                      <input
                        value={company}
                        onChange={(e) => setCompany(e.target.value)}
                        placeholder="Example: TCS, Infosys, Google"
                        autoFocus
                      />
                    </label>
                  )}

                  <label>
                    Role
                    <input
                      value={role}
                      onChange={(e) => setRole(e.target.value)}
                      placeholder="Java Backend Developer"
                      autoFocus={track === "PERSONAL_DEVELOPMENT"}
                    />
                  </label>

                  <label>
                    Experience level
                    <select value={experienceLevel} onChange={(e) => setExperienceLevel(e.target.value)}>
                      <option value="fresher">Fresher</option>
                      <option value="intern">Internship</option>
                      <option value="1-2">1-2 years</option>
                      <option value="3+">3+ years</option>
                    </select>
                  </label>

                  {errorMsg && <div className="form-error">{errorMsg}</div>}

                  <div className="wizard-nav">
                    <button type="button" className="secondary-btn" onClick={goBack}>
                      <ArrowLeft size={16} /> Back
                    </button>
                    <button type="button" className="primary-btn" onClick={goNext}>
                      Continue <ArrowRight size={16} />
                    </button>
                  </div>
                </motion.div>
              )}

              {step === 3 && track === "PERSONAL_DEVELOPMENT" && (
                <motion.div key="step3" variants={stepVariants} initial="enter" animate="center" exit="exit" transition={{ duration: 0.25 }}>
                  <h3 className="wizard-step-title">Choose your resume</h3>

                  {resumesLoading && <div className="job-loading-state">Checking your resumes...</div>}

                  {!resumesLoading && resumes.length === 0 && (
                    <div className="resume-step-upload">
                      <p className="form-hint">No saved resume found. Upload one to personalize your questions.</p>
                      <div
                        className={`drop-zone ${isDragging ? "dragging" : ""}`}
                        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                        onDragLeave={(e) => { e.preventDefault(); setIsDragging(false); }}
                        onDrop={handleDrop}
                        onClick={() => fileInputRef.current?.click()}
                        role="button"
                        tabIndex={0}
                      >
                        <input
                          ref={fileInputRef}
                          type="file"
                          accept="application/pdf,.pdf"
                          onChange={handleFileChange}
                          style={{ display: "none" }}
                          disabled={uploadingResume}
                        />
                        <Upload size={28} className="drop-zone-icon" />
                        <strong>{uploadingResume ? "Uploading..." : isDragging ? "Drop your resume here" : "Drag & drop your resume"}</strong>
                        <span>or click to browse — PDF only, max 2MB</span>
                      </div>
                      {uploadError && <div className="form-error">{uploadError}</div>}
                    </div>
                  )}

                  {!resumesLoading && resumes.length === 1 && (
                    <motion.div className="single-resume-confirm" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                      <FileText size={22} />
                      <div>
                        <strong>{resumes[0].fileName}</strong>
                        <span>Selected automatically — your only saved resume.</span>
                      </div>
                      <CheckCircle2 className="track-check" size={20} />
                    </motion.div>
                  )}

                  {!resumesLoading && resumes.length > 1 && (
                    <div className="resume-picker-grid">
                      {resumes.map((r) => (
                        <button
                          type="button"
                          key={r.id}
                          className={`resume-picker-card ${selectedResumeId === r.id ? "selected" : ""}`}
                          onClick={() => setSelectedResumeId(r.id)}
                        >
                          <FileText size={22} />
                          <strong>{r.fileName}</strong>
                          {r.uploadedAt && <span>{new Date(r.uploadedAt).toLocaleDateString()}</span>}
                          {selectedResumeId === r.id && <CheckCircle2 className="track-check" size={16} />}
                        </button>
                      ))}
                    </div>
                  )}

                  {!resumesLoading && resumes.length > 0 && (
                    <button
                      type="button"
                      className="link-btn upload-different-btn"
                      onClick={() => fileInputRef.current?.click()}
                    >
                      Upload a different resume
                    </button>
                  )}
                  {resumes.length > 0 && (
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="application/pdf,.pdf"
                      onChange={handleFileChange}
                      style={{ display: "none" }}
                      disabled={uploadingResume}
                    />
                  )}
                  {uploadError && resumes.length > 0 && <div className="form-error">{uploadError}</div>}

                  {errorMsg && <div className="form-error">{errorMsg}</div>}

                  <div className="wizard-nav">
                    <button type="button" className="secondary-btn" onClick={goBack}>
                      <ArrowLeft size={16} /> Back
                    </button>
                    <button type="button" className="primary-btn" onClick={goNext} disabled={!selectedResumeId}>
                      Continue <ArrowRight size={16} />
                    </button>
                  </div>
                </motion.div>
              )}

              {step === 4 && (
                <motion.div key="step4" variants={stepVariants} initial="enter" animate="center" exit="exit" transition={{ duration: 0.25 }}>
                  <h3 className="wizard-step-title">Ready to generate your questions</h3>

                  <div className="summary-card">
                    <div className="summary-row">
                      <span>Track</span>
                      <strong>{track === "PERSONAL_DEVELOPMENT" ? "Personal development" : "Company specific"}</strong>
                    </div>
                    {track === "COMPANY_SPECIFIC" && (
                      <div className="summary-row">
                        <span>Company</span>
                        <strong>{company}</strong>
                      </div>
                    )}
                    <div className="summary-row">
                      <span>Role</span>
                      <strong>{role}</strong>
                    </div>
                    <div className="summary-row">
                      <span>Experience</span>
                      <strong>{experienceLevel}</strong>
                    </div>
                    {track === "PERSONAL_DEVELOPMENT" && selectedResumeId && (
                      <div className="summary-row">
                        <span>Resume</span>
                        <strong>{resumes.find((r) => r.id === selectedResumeId)?.fileName || "Selected"}</strong>
                      </div>
                    )}
                  </div>

                  {errorMsg && <div className="form-error">{errorMsg}</div>}

                  <div className="wizard-nav">
                    <button type="button" className="secondary-btn" onClick={goBack} disabled={loading}>
                      <ArrowLeft size={16} /> Back
                    </button>
                    <button type="button" className="primary-btn" onClick={handleGenerate} disabled={loading || checkingConflict}>
                      {loading || checkingConflict ? "Generating questions..." : "Generate questions"}
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </section>
    </PageShell>
  );
}