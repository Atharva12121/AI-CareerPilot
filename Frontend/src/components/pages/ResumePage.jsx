import { useState, useRef, useEffect } from "react";
import PageShell from "../ui/PageShell";
import SectionIntro from "../ui/SectionIntro";
import ProgressBar from "../ui/ProgressBar";
import LoadingOverlay from "../ui/LoadingOverlay";
import { useFlash } from "../ui/FlashMessageContext";
import SavedResumesPanel from "./resume/SavedResumesPanel";
import UploadResumePanel from "./resume/UploadResumePanel";
import AnalysisPanel from "./resume/AnalysisPanel";
import { ROLE_OPTIONS } from "./resume/constants";

const MAX_FILE_SIZE_MB = 2;
const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;

const BACKEND_URL =  import.meta.env.VITE_APP_Backend|| "http://localhost:8081";
const RESUME_API = `${BACKEND_URL}/api/resume`;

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

export default function ResumePage() {
  const [dragActive, setDragActive] = useState(false);
  const [file, setFile] = useState(null);
  const [roleInput, setRoleInput] = useState("");

  const [saveStatus, setSaveStatus] = useState("idle");

  const [status, setStatus] = useState("idle");
  const [result, setResult] = useState(null);

  const [suggestionsStatus, setSuggestionsStatus] = useState("idle");
  const [suggestionsResult, setSuggestionsResult] = useState(null);

  const [resumes, setResumes] = useState([]);
  const [resumesLoading, setResumesLoading] = useState(false);
  const [selectedResumeId, setSelectedResumeId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const { showFlash } = useFlash();
  const fileInputRef = useRef(null);
  const targetRole = roleInput.trim();
  const skillBars = result?.skillBars || result?.skills || [];
  const canSuggest = Boolean(result && status === "done");
  const isResumeLoading = status === "loading" || suggestionsStatus === "loading";
  const resumeLoadingMessage = status === "loading" ? "Analyzing resume..." : "Generating suggestions...";

  const requireUserId = () => {
    const userId = getStoredUserId();
    if (!userId) throw new Error("Please login first. User id was not found.");
    return userId;
  };

  const resetAnalysis = () => {
    setResult(null);
    setStatus("idle");
    setSuggestionsResult(null);
    setSuggestionsStatus("idle");
  };

  const sortResumesByLatest = (items) => {
    return [...items].sort((a, b) => {
      const bTime = b.uploadedAt ? new Date(b.uploadedAt).getTime() : 0;
      const aTime = a.uploadedAt ? new Date(a.uploadedAt).getTime() : 0;
      return bTime - aTime;
    });
  };
const friendlyMessage = (rawMessage) => {
  if (!rawMessage) return "Something went wrong. Please try again.";
  if (rawMessage.includes("Unrecognized token") || rawMessage.includes("JSON")) {
    return "The AI had trouble analyzing this resume. Please try again in a moment.";
  }
  return rawMessage;
};
  const fetchResumes = async () => {
    setResumesLoading(true);

    try {
      const userId = requireUserId();
      const response = await fetch(`${RESUME_API}/list?userId=${encodeURIComponent(userId)}`);
      const data = await response.json().catch(() => []);
      if (!response.ok) throw new Error(data.message || "Could not load saved resumes.");

      const nextResumes = sortResumesByLatest(Array.isArray(data) ? data : []);
      setResumes(nextResumes);

      if (nextResumes.length > 0 && !file) {
        setSelectedResumeId(nextResumes[0].id);
      }
      return nextResumes;
   } catch (err) {
  setStatus("error");
  showFlash(friendlyMessage(err.message), "error");
} finally {
      setResumesLoading(false);
    }
  };

  useEffect(() => {
    fetchResumes();
  }, []);

  const validateAndSetFile = (selected) => {
    if (!selected) return;

    if (selected.type !== "application/pdf") {
      showFlash("Only PDF files are supported.", "error");
      return;
    }
    if (selected.size > MAX_FILE_SIZE_BYTES) {
      showFlash(`File is ${(selected.size / (1024 * 1024)).toFixed(2)}MB. Max allowed is ${MAX_FILE_SIZE_MB}MB.`, "error");
      return;
    }

    setFile(selected);
    setSelectedResumeId(null);
    setSaveStatus("idle");
    resetAnalysis();
  };

  const handleFileInput = (e) => validateAndSetFile(e.target.files?.[0]);

  const clearFile = () => {
    setFile(null);
    setSaveStatus("idle");
    resetAnalysis();
    if (resumes.length > 0) setSelectedResumeId(resumes[0].id);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleSelectResume = (resumeId) => {
    setSelectedResumeId(resumeId);
    setFile(null);
    setSaveStatus("idle");
    resetAnalysis();
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleDeleteResume = async (resumeId, e) => {
    e.stopPropagation();
    if (!window.confirm("Delete this resume? This can't be undone.")) return;

    setDeletingId(resumeId);
    try {
      const userId = requireUserId();
      const response = await fetch(`${RESUME_API}/${resumeId}?userId=${encodeURIComponent(userId)}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.message || "Could not delete resume.");
      }

      const nextResumes = resumes.filter((r) => r.id !== resumeId);
      setResumes(nextResumes);
      if (selectedResumeId === resumeId) setSelectedResumeId(nextResumes.length > 0 ? nextResumes[0].id : null);
    } catch (err) {
      showFlash(err.message || "Could not delete resume.", "error");
    } finally {
      setDeletingId(null);
    }
  };

  const handleSave = async () => {
    if (!file) {
      showFlash("Please upload a resume PDF first.", "error");
      return;
    }

    setSaveStatus("saving");

    try {
      const userId = requireUserId();
      const formData = new FormData();
      formData.append("file", file);
      formData.append("userId", userId);

      const response = await fetch(`${RESUME_API}/save`, {
        method: "POST",
        body: formData,
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.message || "Could not save resume. Please try again.");

      setSaveStatus("saved");
      showFlash(`Saved "${file.name}" to your account.`, "success");
      try {
        const refreshed = await fetchResumes();
        if (Array.isArray(refreshed) && refreshed.length > 0) {
          setSelectedResumeId(refreshed[0].id);
        }
      } catch (e) {
        // ignore
      }

      try {
        if (fileInputRef.current) fileInputRef.current.value = "";
      } catch (e) {
        // ignore
      }
      setFile(null);
    } catch (err) {
      setSaveStatus("error");
      showFlash(err.message || "Something went wrong while saving.", "error");
    }
  };

  const handleAnalyze = async () => {
    if (!targetRole) {
      showFlash("Please select a target role.", "error");
      return;
    }

    setStatus("loading");
    setResult(null);
    setSuggestionsResult(null);
    setSuggestionsStatus("idle");

    try {
      const userId = requireUserId();
      let response;

      if (selectedResumeId) {
        response = await fetch(`${RESUME_API}/${selectedResumeId}/analyze`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ role: targetRole, userId }),
        });
      } else {
        if (!file) {
          showFlash("Please upload a resume.", "error");
          setStatus("idle");
          return;
        }

        const formData = new FormData();
        formData.append("file", file);
        formData.append("role", targetRole);
        formData.append("userId", userId);

        response = await fetch(`${RESUME_API}/analyze`, {
          method: "POST",
          body: formData,
        });
      }

      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.message || "Analysis failed.");

      setResult(data);
      setStatus("done");
    } catch (err) {
      setStatus("error");
      showFlash(err.message || "Analysis failed.", "error");
    }
  };

  const handleSuggestions = async () => {
    if (!targetRole) {
      showFlash("Please select a role for suggestions.", "error");
      return;
    }

    setSuggestionsStatus("loading");
    setSuggestionsResult(null);

    try {
      const userId = requireUserId();
      let response;

      if (selectedResumeId) {
        response = await fetch(`${RESUME_API}/${selectedResumeId}/suggestions`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ role: targetRole, userId }),
        });
      } else {
        if (!file) {
          showFlash("Please upload a resume.", "error");
          setSuggestionsStatus("idle");
          return;
        }

        const formData = new FormData();
        formData.append("file", file);
        formData.append("role", targetRole);
        formData.append("userId", userId);

        response = await fetch(`${RESUME_API}/suggestions`, {
          method: "POST",
          body: formData,
        });
      }

      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.message || "Could not generate suggestions.");

      setSuggestionsResult(data);
      setSuggestionsStatus("done");
    } catch (err) {
      setSuggestionsStatus("error");
      showFlash(err.message || "Could not generate suggestions.", "error");
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setDragActive(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setDragActive(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragActive(false);
    validateAndSetFile(e.dataTransfer.files?.[0]);
  };

  return (
    <PageShell>
      <section className="section-pad split-section page-hero">
        <SectionIntro
          
          title="Resume Upload, Analysis & Suggestions"
          text="Upload a PDF, analyze the resume for a target role, and request improvement suggestions only when you need them."
        />

        <div className="resume-workflow">
          <SavedResumesPanel
            resumes={resumes}
            resumesLoading={resumesLoading}
            selectedResumeId={selectedResumeId}
            deletingId={deletingId}
            onSelectResume={handleSelectResume}
            onDeleteResume={handleDeleteResume}
          />

          <UploadResumePanel
            dragActive={dragActive}
            file={file}
            fileInputRef={fileInputRef}
            onBrowse={handleFileInput}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClearFile={clearFile}
            saveStatus={saveStatus}
            onSave={handleSave}
            maxFileSizeMb={MAX_FILE_SIZE_MB}
          />

          <AnalysisPanel
            status={status}
            result={result}
            skillBars={skillBars}
            targetRole={targetRole}
            roleInput={roleInput}
            setRoleInput={setRoleInput}
            onAnalyze={handleAnalyze}
            suggestionsStatus={suggestionsStatus}
            onSuggestions={handleSuggestions}
            suggestionsResult={suggestionsResult}
            canSuggest={canSuggest}
          />
        </div>
        {isResumeLoading && <LoadingOverlay message={resumeLoadingMessage} />}
      </section>
    </PageShell>
  );
}