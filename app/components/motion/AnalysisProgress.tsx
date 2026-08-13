import React, { useEffect, useState } from "react";
import gsap from "gsap";
import { motionTokens, prefersReducedMotion } from "~/animations/tokens";

interface AnalysisProgressProps {
  statusText?: string;
  isProcessing: boolean;
}

const STAGES = [
  { id: 1, label: "Uploading & Validating Document" },
  { id: 2, label: "Extracting Resume Content & Structure" },
  { id: 3, label: "Evaluating Skills & Experience Relevance" },
  { id: 4, label: "Calculating ATS Compatibility Score" },
  { id: 5, label: "Generating Actionable Insights" },
];

export const AnalysisProgress: React.FC<AnalysisProgressProps> = ({
  statusText,
  isProcessing,
}) => {
  const [activeStage, setActiveStage] = useState(1);

  useEffect(() => {
    if (!isProcessing) return;

    // Progression timer to visually reflect current stage without fake backend claims
    const interval = setInterval(() => {
      setActiveStage((prev) => (prev < STAGES.length ? prev + 1 : prev));
    }, 1800);

    return () => clearInterval(interval);
  }, [isProcessing]);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const stageElements = document.querySelectorAll("[data-stage-item]");
    if (stageElements.length > 0) {
      gsap.fromTo(
        stageElements,
        { opacity: 0, x: -10 },
        {
          opacity: 1,
          x: 0,
          duration: motionTokens.duration.normal,
          stagger: motionTokens.stagger.small,
          ease: motionTokens.ease.smooth,
        }
      );
    }
  }, [activeStage]);

  return (
    <div className="w-full max-w-xl mx-auto bg-white/90 backdrop-blur-md rounded-2xl p-6 border border-gray-200/80 shadow-xl">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-3 h-3 rounded-full bg-blue-600 animate-ping" />
        <h3 className="text-lg font-bold text-gray-900">
          {statusText || "Analyzing Resume..."}
        </h3>
      </div>

      <div className="space-y-4">
        {STAGES.map((stage) => {
          const isDone = stage.id < activeStage;
          const isCurrent = stage.id === activeStage;

          return (
            <div
              key={stage.id}
              data-stage-item
              className={`flex items-center gap-4 transition-all duration-300 ${
                isCurrent
                  ? "opacity-100 scale-102 font-medium"
                  : isDone
                  ? "opacity-60"
                  : "opacity-30"
              }`}
            >
              <div
                className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-300 ${
                  isDone
                    ? "bg-green-100 text-green-700 border border-green-300"
                    : isCurrent
                    ? "bg-blue-600 text-white shadow-md shadow-blue-500/20"
                    : "bg-gray-100 text-gray-400 border border-gray-200"
                }`}
              >
                {isDone ? "✓" : stage.id}
              </div>
              <span
                className={`text-sm ${
                  isCurrent
                    ? "text-gray-900 font-semibold"
                    : isDone
                    ? "text-gray-600"
                    : "text-gray-400"
                }`}
              >
                {stage.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
