import React, { useRef, useEffect } from "react";
import gsap from "gsap";
import { motionTokens, prefersReducedMotion } from "~/animations/tokens";

interface RevealProps {
  children: React.ReactNode;
  delay?: number;
  direction?: "up" | "down" | "none";
  className?: string;
}

export const Reveal: React.FC<RevealProps> = ({
  children,
  delay = 0,
  direction = "up",
  className = "",
}) => {
  const elRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!elRef.current) return;
    if (prefersReducedMotion()) {
      gsap.set(elRef.current, { opacity: 1 });
      return;
    }

    const yOffset = direction === "up" ? 16 : direction === "down" ? -16 : 0;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        elRef.current,
        { opacity: 0, y: yOffset },
        {
          opacity: 1,
          y: 0,
          duration: motionTokens.duration.normal,
          delay,
          ease: motionTokens.ease.smooth,
        }
      );
    }, elRef);

    return () => ctx.revert();
  }, [delay, direction]);

  return (
    <div ref={elRef} className={`opacity-0 ${className}`}>
      {children}
    </div>
  );
};
