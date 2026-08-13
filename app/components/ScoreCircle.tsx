import React from "react";
import { AnimatedProgressRing } from "./motion/AnimatedProgressRing";
import { AnimatedNumber } from "./motion/AnimatedNumber";

const ScoreCircle = ({ score = 75 }: { score: number }) => {
  return (
    <div className="relative inline-flex items-center justify-center">
      <AnimatedProgressRing score={score} size={90} strokeWidth={8} />
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="font-bold text-sm text-gray-900">
          <AnimatedNumber value={score} />
          <span className="text-xs text-gray-500 font-normal">/100</span>
        </span>
      </div>
    </div>
  );
};

export default ScoreCircle;

