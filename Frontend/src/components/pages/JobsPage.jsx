import { useState } from "react";
import { useNavigate } from "react-router-dom";
import PageShell from "../ui/PageShell";
import SectionIntro from "../ui/SectionIntro";
import JobsResumePage from "./jobs/JobsResumePage";
import JobsSearchPage from "./jobs/JobsSearchPage.jsx";

export default function JobsLandingPage() {
  const [mode, setMode] = useState("resume");
   const navigate = useNavigate(); // <-- add here

  const goToLastResults = () => { // <-- add here
    const lastQuery = sessionStorage.getItem("lastJobSearchParams");
    if (lastQuery) {
      navigate(`/jobs/results?${lastQuery}`);
    } else {
      navigate("/jobs/search");
    }
  }

  return (
    <PageShell>
      <section className="section-pad split-section page-hero">
        <SectionIntro
          
          title="Job Opening Recommendations"
          text="Students and Working Professionals can find jobs through AI recommendations from resume skills or manual search by role, location, experience, skills, and preferences."
        />

        <div className="job-mode-tabs">
          <button className={mode === "resume" ? "active" : ""} onClick={() => setMode("resume")}>
            From resume
          </button>
          <button className={mode === "form" ? "active" : ""} onClick={() => setMode("form")}>
            Manual form
          </button>
           <button  className={mode === "result" ? "active" : ""} onClick={goToLastResults}>
            View last results
          </button>
        </div>

        {mode === "resume" ? <JobsResumePage /> : <JobsSearchPage />}
      </section>
    </PageShell>
  );
}

