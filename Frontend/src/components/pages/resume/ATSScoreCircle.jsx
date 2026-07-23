import { motion } from "framer-motion";

export default function ATSScoreCircle({ score }) {
  const radius = 70;
  const stroke = 12;
  const normalizedRadius = radius - stroke / 2;
  const circumference = normalizedRadius * 2 * Math.PI;

  const progress = Math.min(Math.max(score, 0), 100);
  const strokeDashoffset =
    circumference - (progress / 100) * circumference;

  const getColor = () => {
    if (score >= 80) return "#22c55e"; // green
    if (score >= 60) return "#f59e0b"; // orange
    return "#ef4444"; // red
  };

  return (
    <div className="relative flex items-center justify-center">
      <svg width="170" height="170" className="-rotate-90">
        {/* Background */}
        <circle
          cx="85"
          cy="85"
          r={normalizedRadius}
          stroke="#e5e7eb"
          strokeWidth={stroke}
          fill="transparent"
        />

        {/* Progress */}
        <motion.circle
          cx="85"
          cy="85"
          r={normalizedRadius}
          stroke={getColor()}
          strokeWidth={stroke}
          strokeLinecap="round"
          fill="transparent"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset }}
          transition={{ duration: 1.8, ease: "easeOut" }}
        />
      </svg>

      {/* Center Text */}
      <motion.div
        className="absolute text-center"
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ delay: 0.6 }}
      >
        <div className="text-4xl font-bold">{score}/100</div>
        <div className="text-gray-500 text-sm">ATS Score</div>
      </motion.div>
    </div>
  );
}