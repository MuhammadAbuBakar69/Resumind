// Motion Design System Tokens - Resumind SaaS

export const motionTokens = {
  duration: {
    instant: 0.15,
    fast: 0.25,
    normal: 0.45,
    slow: 0.7,
    dramatic: 1.0,
  },

  ease: {
    standard: "power2.out",
    smooth: "power3.out",
    entrance: "power4.out",
    elastic: "back.out(1.4)",
    outQuad: "power1.out",
  },

  stagger: {
    micro: 0.03,
    small: 0.06,
    normal: 0.1,
    large: 0.15,
  },
};

export const prefersReducedMotion = (): boolean => {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
};
