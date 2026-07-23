import { FileText, Loader2, Upload, X } from "lucide-react";

export default function UploadResumePanel({
  dragActive,
  file,
  fileInputRef,
  onBrowse,
  onDragOver,
  onDragLeave,
  onDrop,
  onClearFile,
  saveStatus,
  onSave,
  maxFileSizeMb,
}) {
  return (
    <div className="resume-panel glass-panel">
      <div className="panel-head compact">
        <span>Upload</span>
        <strong>Save your resume</strong>
      </div>

      {!file ? (
        <div className={`upload-zone ${dragActive ? "drag-active" : ""}`} onClick={() => fileInputRef.current?.click()} onDragOver={onDragOver} onDragLeave={onDragLeave} onDrop={onDrop} role="button" tabIndex={0}>
          <Upload size={40} className={dragActive ? "upload-icon active" : "upload-icon"} />
          <h3>Upload a resume PDF</h3>
          <p>Drop your PDF here or click to browse</p>
          <small>PDF only • max {maxFileSizeMb} MB</small>
          <input ref={fileInputRef} type="file" accept="application/pdf" onChange={onBrowse} hidden />
        </div>
      ) : (
        <div className="file-preview">
          <FileText size={20} />
          <span>{file.name}</span>
          <span className="file-size">({(file.size / (1024 * 1024)).toFixed(2)}MB)</span>
          <button type="button" className="icon-button" onClick={onClearFile} aria-label="Remove file">
            <X size={16} />
          </button>
        </div>
      )}

      <div className="resume-action-row">
        <button type="button" className="auth-nav-btn secondary" onClick={onSave} disabled={!file || saveStatus === "saving"}>
          {saveStatus === "saving" ? <><Loader2 size={16} className="spin" /> Saving...</> : "Save resume"}
        </button>
      </div>

    </div>
  );
}
