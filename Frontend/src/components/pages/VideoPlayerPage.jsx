import { motion } from "framer-motion";
import.meta.env;
import {
  PlayCircle,
  Sparkles,
  FileText,
  Briefcase,
  Brain,
  BarChart3,
  CheckCircle2,
} from "lucide-react";
import VideoPlayer from "./video/VideoPlayer.jsx";
 const videoUrl=import.meta.env.VITE_APP_Video;

export default function VideoPlayerPage() {
  return (
    <div className="video-guide-page">
      <motion.div
        className="guide-hero"
        initial={{ opacity: 0, y: 25 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <div className="guide-badge">
          <Sparkles size={16} />
          <span>Getting Started</span>
        </div>

        <h1>
          Welcome to <span>CareerPrep</span>
        </h1>

        <p>
          New here? Watch this quick walkthrough to explore the platform and
          learn how to make the most of your preparation journey.
        </p>

        <div className="guide-points">
          <div>
            <CheckCircle2 size={18} />
            <span>Resume Analysis</span>
          </div>

          <div>
            <CheckCircle2 size={18} />
            <span>AI Mock Tests</span>
          </div>

          <div>
            <CheckCircle2 size={18} />
            <span>Job Search</span>
          </div>

          <div>
            <CheckCircle2 size={18} />
            <span>Performance Analytics</span>
          </div>
        </div>
      </motion.div>

      <motion.div
        className="video-card"
        initial={{ opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.2 }}
      >
        <div className="video-heading">
          <PlayCircle size={22} />
          <h2>Platform Walkthrough</h2>
        </div>

        <VideoPlayer
          src={videoUrl}
          
          title="AI CareerPilot Platform Overview"
        />
      </motion.div>

      <motion.div
        className="feature-grid"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.35 }}
      >
   
      </motion.div>
    </div>
  );
}