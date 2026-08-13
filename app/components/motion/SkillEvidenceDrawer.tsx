import React, { useState, useRef } from "react";
import gsap from "gsap";
import { motionTokens, prefersReducedMotion } from "~/animations/tokens";

export interface SkillItem {
  name: string;
  matched: boolean;
  evidence?: string;
  sourceSection?: string;
}

interface SkillEvidenceDrawerProps {
  skills: SkillItem[];
  title?: string;
}

export const SkillEvidenceDrawer: React.FC<SkillEvidenceDrawerProps> = ({
  skills,
  title = "Skill Analysis",
}) => {
  const [selectedSkill, setSelectedSkill] = useState<SkillItem | null>(null);
  const drawerRef = useRef<HTMLDivElement | null>(null);

  const handleSelect = (skill: SkillItem) => {
    if (selectedSkill?.name === skill.name) {
      setSelectedSkill(null);
      return;
    }

    setSelectedSkill(skill);

    if (drawerRef.current && !prefersReducedMotion()) {
      gsap.fromTo(
        drawerRef.current,
        { height: 0, opacity: 0 },
        {
          height: "auto",
          opacity: 1,
          duration: motionTokens.duration.normal,
          ease: motionTokens.ease.smooth,
        }
      );
    }
  };

  return (
    <div className="w-full bg-white rounded-2xl p-6 border border-gray-100 shadow-md">
      <h3 className="text-xl font-bold text-gray-900 mb-4">{title}</h3>

      <div className="flex flex-wrap gap-2 mb-4">
        {skills.map((skill, idx) => {
          const isSelected = selectedSkill?.name === skill.name;
          return (
            <button
              key={idx}
              onClick={() => handleSelect(skill)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 transition-all duration-200 cursor-pointer ${
                skill.matched
                  ? isSelected
                    ? "bg-green-600 text-white shadow-md"
                    : "bg-green-50 text-green-800 border border-green-200 hover:bg-green-100"
                  : isSelected
                  ? "bg-red-600 text-white shadow-md"
                  : "bg-red-50 text-red-800 border border-red-200 hover:bg-red-100"
              }`}
            >
              <span>{skill.matched ? "✓" : "✕"}</span>
              <span>{skill.name}</span>
            </button>
          );
        })}
      </div>

      {selectedSkill && (
        <div
          ref={drawerRef}
          className="overflow-hidden border-t border-gray-100 pt-4 mt-2"
        >
          <div className="bg-gray-50 rounded-xl p-4 border border-gray-200/60">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-bold text-gray-900">
                {selectedSkill.name}
              </span>
              <span
                className={`text-xs px-2 py-0.5 rounded font-semibold ${
                  selectedSkill.matched
                    ? "bg-green-100 text-green-700"
                    : "bg-red-100 text-red-700"
                }`}
              >
                {selectedSkill.matched ? "Matched in Resume" : "Missing Qualification"}
              </span>
            </div>

            {selectedSkill.evidence ? (
              <p className="text-xs text-gray-700 italic bg-white p-2.5 rounded-lg border border-gray-200 mb-2">
                "{selectedSkill.evidence}"
              </p>
            ) : (
              <p className="text-xs text-gray-500 mb-2">
                {selectedSkill.matched
                  ? "Explicitly found in your experience section."
                  : "Not explicitly present in your uploaded resume content."}
              </p>
            )}

            {selectedSkill.sourceSection && (
              <span className="text-[11px] text-gray-400 font-medium">
                Source: {selectedSkill.sourceSection}
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
