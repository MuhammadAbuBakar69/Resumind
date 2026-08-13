import React, { useRef, useEffect } from "react";
import { animateScoreNumber } from "~/animations/helpers";

interface AnimatedNumberProps {
  value: number;
  className?: string;
}

export const AnimatedNumber: React.FC<AnimatedNumberProps> = ({
  value,
  className = "",
}) => {
  const spanRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    animateScoreNumber(spanRef.current, value);
  }, [value]);

  return <span ref={spanRef} className={className}>0</span>;
};
