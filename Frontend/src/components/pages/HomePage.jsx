import { Suspense, lazy } from "react";
import { motion } from "framer-motion";
import { Play, Upload } from "lucide-react";
import { heroTags, platformModules, SparkleIcon, stats } from "../../data/content.js";
import PageShell from "../ui/PageShell";
import SectionIntro from "../ui/SectionIntro";

const NeuralCore = lazy(() => import("../NeuralCore.jsx"));

const fadeUp = {
  hidden: { opacity: 0, y: 26 },
  show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.16, 1, 0.3, 1] } }
};

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08 } }
};

export default function HomePage({ theme, heroLift, navigate }) {
  return (
    <PageShell>
      <section className="hero-section section-pad">
        <motion.div className="hero-copy" style={{ y: heroLift }}>
          <div className="eyebrow"><SparkleIcon size={16} /> AI career preparation platform</div>
          <h1>
            <span className="hero-word">Prepare</span>{" "}
            <span className="hero-word">for</span>{" "}
            <span className="hero-word accent-text">jobs</span>{" "}
            <span className="hero-word">with</span>{" "}
            <span className="hero-word">AI guidance.</span>
          </h1>
          <p>Students get one place for resume analysis, interview preparation, AI evaluation, skill-gap analytics, improvement roadmap, interview history, and job discovery.</p>
          <div className="hero-actions">
            <button className="primary-btn" onClick={() => navigate("start")}><Upload size={18} /> Start</button>
            <button className="secondary-btn" onClick={() => navigate("demo-work")}><Play size={18} /> Demo</button>
          </div>
          <div className="tag-row">{heroTags.map((tag) => <span className="orbital-chip" key={tag}>{tag}</span>)}</div>
        </motion.div>

        <motion.div className="hero-visual" initial={{ opacity: 0, scale: 0.92 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.9, ease: "easeOut" }}>
          <Suspense fallback={<div className="neural-core-fallback" />}><NeuralCore theme={theme} /></Suspense>
          <div className="hud-card hud-score"><span>ATS readiness</span><strong>88%</strong></div>
          <div className="hud-card hud-live"><span>Mock test</span><strong>Ready</strong></div>
        </motion.div>
      </section>

      <motion.section className="stats-strip" variants={stagger} initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.25 }}>
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <motion.div className="stat-card" key={stat.label} variants={fadeUp}>
              <Icon size={22} />
              <span>{stat.label}</span>
              <strong>{stat.value}</strong>
            </motion.div>
          );
        })}
      </motion.section>

      <section className="section-pad split-section">
        <SectionIntro kicker="What we do" title="Complete career preparation from resume to job openings." text="The frontend is arranged around your 10 project modules, with every screen ready to connect to Spring Boot endpoints later." />
        <ModuleGrid items={platformModules} navigate={navigate} />
      </section>
    </PageShell>
  );
}

function ModuleGrid({ items, navigate }) {
  return <div className="module-grid">{items.map((item) => <ModuleCard key={item.id} item={item} navigate={navigate} />)}</div>;
}

function ModuleCard({ item, navigate }) {
  const Icon = item.icon;
  return (
    <motion.button className={`module-card ${item.accent}`} onClick={() => navigate(item.id)} whileHover={{ y: -8, rotateX: 2 }}>
      <Icon size={24} />
      <strong>{item.title}</strong>
      <span>{item.text}</span>
    </motion.button>
  );
}
