import { platformModules } from "../../data/content.js";
import PageShell from "../ui/PageShell";
import SectionIntro from "../ui/SectionIntro";

export default function ModuleDetailPage({ page }) {
  const module = platformModules.find((item) => item.id === page) || platformModules[0];
  const Icon = module.icon;

  return (
    <PageShell>
      <section className="section-pad split-section page-hero">
        <SectionIntro kicker="Platform module" title={module.title} text={module.text} />
        <div className={`feature-card ${module.accent}`}>
          <div className="feature-top">
            <span>Frontend screen</span>
            <Icon size={24} />
          </div>
          <h2>{module.title}</h2>
          <p>{module.text}</p>
          <div className="metric-row">
            <span>Ready for API</span>
            <span>Responsive UI</span>
            <span>Dark and light mode</span>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
