import { useLayoutEffect, useEffect, useRef } from "react";
import gsap from "gsap";
import { prefersReducedMotion } from "~/animations/tokens";

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

export const useGsapContext = (
  callback: (ctx: gsap.Context) => void,
  dependencies: any[] = []
) => {
  const scopeRef = useRef<HTMLDivElement | null>(null);

  useIsomorphicLayoutEffect(() => {
    if (prefersReducedMotion()) return;
    const ctx = gsap.context(callback, scopeRef);
    return () => ctx.revert();
  }, dependencies);

  return scopeRef;
};
