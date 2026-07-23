import { useState } from "react";
import { useNavigate } from "react-router-dom";
import PageShell from "../../ui/PageShell";
import StatusMessage from "../../ui/StatusMessage";

export default function JobsSearchPage() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    skills: "",
    role: "",
    location: "",
    maxDaysOld: "7",
  });

  const [errorMsg, setErrorMsg] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const handleSearch = () => {
    if (!form.role.trim() && !form.skills.trim()) {
      setErrorMsg("Enter at least a role or skills to search.");
      return;
    }
    setErrorMsg("");

    const params = new URLSearchParams({
      role: form.role.replace(/[,\s]+/g, "-"),
      skills: form.skills,
      location: form.location,
      maxDaysOld: form.maxDaysOld,
    });

    sessionStorage.setItem("lastJobSearchParams", params.toString()); // add this line
    navigate(`/jobs/results?${params.toString()}`);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") handleSearch();
  };

  return (
    <PageShell>
      <section className="section-pad page-hero">
        <div className="glass-panel manual-job-form" onKeyDown={handleKeyDown}>
          <h2>Find job openings</h2>
          <p className="form-subtitle">Search live listings by role, skills, and location.</p>

          <label>
            Role preference
            <input
              name="role"
              value={form.role}
              onChange={handleChange}
              
              placeholder="Backend Developer, Full Stack Intern"
            />
          </label>

          <label>
            Primary skills
            <input
              name="skills"
              value={form.skills}
              onChange={handleChange}
              placeholder="Java, SQL, Spring Boot, DSA"
            />
          </label>

          <label>
            Location preference
            <input
              name="location"
              value={form.location}
              onChange={handleChange}
              placeholder="Pune, Bengaluru, Remote"
            />
          </label>

          <label>
            Posted within
            <select name="maxDaysOld" value={form.maxDaysOld} onChange={handleChange}>
              <option value="1">Last 24 hours</option>
              <option value="3">Last 3 days</option>
              <option value="7">Last 7 days</option>
              <option value="30">Last 30 days</option>
            </select>
          </label>

          {errorMsg && <StatusMessage type="error" message={errorMsg} />}

          <button className="primary-btn" type="button" onClick={handleSearch}>
            Search openings
          </button>
        </div>
      </section>
    </PageShell>
  );
}