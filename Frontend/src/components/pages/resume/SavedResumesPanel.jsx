import { FileText, Loader2, X } from "lucide-react";
import { useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";

export default function SavedResumesPanel({
  resumes,
  resumesLoading,
  selectedResumeId,
  deletingId,
  onSelectResume,
  onDeleteResume,
}) {
  if (resumesLoading) {
    return (
      <div className="saved-resume-panel glass-panel">
        <Loader2 size={18} className="spin" />
        <span>Loading resumes...</span>
      </div>
    );
  }

  if (resumes.length === 0) {
    return null;
  }

  return (
    <div className="saved-resume-grid">
      <AnimatePresence>
        {resumes.map((r) => (
          <motion.div
            key={r.id}
            layout
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{
              opacity: 0,
              scale: 0.85,
              height: 0,
              padding: 0,
              margin: 0,
              transition: { duration: 0.25, ease: "easeInOut" },
            }}
            transition={{ duration: 0.2 }}
            className={`saved-resume-card ${
              selectedResumeId === r.id ? "selected" : ""
            }`}
            onClick={() => onSelectResume(r.id)}
          >
            <button
              type="button"
              className="delete-btn"
              onClick={(e) => {
                e.stopPropagation();
                onDeleteResume(r.id, e);
              }}
              disabled={deletingId === r.id}
              aria-label="Delete resume"
            >
              {deletingId === r.id ? (
                <Loader2 size={13} className="spin" />
              ) : (
                <X size={14} />
              )}
            </button>

            <input
              type="radio"
              name="saved-resume"
              checked={selectedResumeId === r.id}
              onChange={() => onSelectResume(r.id)}
              className="hidden"
            />

            <FileText size={34} className="resume-icon" />

            <h4>{r.fileName}</h4>

            {r.uploadedAt && (
              <p>{new Date(r.uploadedAt).toLocaleDateString()}</p>
            )}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}