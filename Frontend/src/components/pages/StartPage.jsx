import { motion } from "framer-motion";
import { ChevronRight } from "lucide-react";
import { startChoices } from "../../data/content.js";
import PageShell from "../ui/PageShell";
import SectionIntro from "../ui/SectionIntro";

export default function StartPage({ navigate }) {
  return (
    <PageShell>
      <section className="section-pad split-section page-hero">
        <SectionIntro kicker="Choose workflow" title="What do you want to start with?" text="Pick one module. The selected page opens directly and can later call your backend API." />
        <div className="choice-grid">
          {startChoices.map((choice) => {
            const Icon = choice.icon;
            return (
              <motion.button className="choice-card" key={choice.id} onClick={() => navigate(choice.id)} whileHover={{ y: -8, rotateX: 2 }}>
                <Icon size={26} />
                <strong>{choice.title}</strong>
                <span>{choice.text}</span>
                <ChevronRight size={18} />
              </motion.button>
            );
          })}
        </div>
      </section>
    </PageShell>
  );
}
