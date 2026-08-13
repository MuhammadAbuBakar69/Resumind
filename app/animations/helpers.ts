import gsap from "gsap";
import { motionTokens, prefersReducedMotion } from "./tokens";

export const animatePageEntrance = (container: HTMLElement | null) => {
  if (!container) return;
  if (prefersReducedMotion()) {
    gsap.set(container, { opacity: 1 });
    return;
  }

  const elements = container.querySelectorAll("[data-animate-item]");
  if (elements.length > 0) {
    gsap.fromTo(
      elements,
      { opacity: 0, y: 16 },
      {
        opacity: 1,
        y: 0,
        duration: motionTokens.duration.normal,
        ease: motionTokens.ease.smooth,
        stagger: motionTokens.stagger.small,
      }
    );
  } else {
    gsap.fromTo(
      container,
      { opacity: 0, y: 12 },
      {
        opacity: 1,
        y: 0,
        duration: motionTokens.duration.normal,
        ease: motionTokens.ease.smooth,
      }
    );
  }
};

export const animateScoreNumber = (
  target: HTMLElement | null,
  endValue: number,
  onUpdate?: (val: number) => void
) => {
  if (!target) return;
  const clamped = Math.max(0, Math.min(100, Math.round(endValue)));
  if (prefersReducedMotion()) {
    target.textContent = String(clamped);
    onUpdate?.(clamped);
    return;
  }

  const obj = { value: 0 };
  gsap.to(obj, {
    value: clamped,
    duration: motionTokens.duration.slow,
    ease: motionTokens.ease.smooth,
    onUpdate: () => {
      const val = Math.round(obj.value);
      target.textContent = String(val);
      onUpdate?.(val);
    },
  });
};

export const animateScoreRing = (
  circleRef: SVGCircleElement | null,
  score: number,
  circumference: number
) => {
  if (!circleRef) return;
  const clamped = Math.max(0, Math.min(100, Math.round(score)));
  const offset = circumference - (clamped / 100) * circumference;

  if (prefersReducedMotion()) {
    gsap.set(circleRef, { strokeDashoffset: offset });
    return;
  }

  gsap.fromTo(
    circleRef,
    { strokeDashoffset: circumference },
    {
      strokeDashoffset: offset,
      duration: motionTokens.duration.slow,
      ease: motionTokens.ease.smooth,
    }
  );
};

export const applyCardHoverPhysics = (element: HTMLElement | null) => {
  if (!element || prefersReducedMotion()) return () => {};

  const onMouseEnter = () => {
    gsap.to(element, {
      y: -3,
      scale: 1.01,
      duration: motionTokens.duration.fast,
      ease: motionTokens.ease.standard,
    });
  };

  const onMouseLeave = () => {
    gsap.to(element, {
      y: 0,
      scale: 1.0,
      duration: motionTokens.duration.fast,
      ease: motionTokens.ease.standard,
    });
  };

  element.addEventListener("mouseenter", onMouseEnter);
  element.addEventListener("mouseleave", onMouseLeave);

  return () => {
    element.removeEventListener("mouseenter", onMouseEnter);
    element.removeEventListener("mouseleave", onMouseLeave);
  };
};
