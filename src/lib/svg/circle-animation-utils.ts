import { useEffect, useState } from "react";
export interface BounceAnimationOptions {
  circleCount: number;
  bounceDuration?: number;
  fadeDuration?: number;
}

// Returns the transform style for a bouncing circle
export function getCircleBounceTransform(
  circleIndex: number,
  time: number,
  options: BounceAnimationOptions
): string {
  const bounceDuration = options.bounceDuration ?? 0.1;
  const startTime = circleIndex * bounceDuration;
  const totalCycleTime = options.circleCount * bounceDuration;
  const normalizedTime = time % totalCycleTime;
  const timeSinceStart = normalizedTime - startTime;

  if (timeSinceStart >= 0 && timeSinceStart <= bounceDuration) {
    const progress = timeSinceStart / bounceDuration;
    const bounceHeight = Math.sin(progress * Math.PI) * 2;
    return `translateY(-${bounceHeight}px)`;
  }
  return "translateY(0px)";
}

// Returns the opacity for a fading wave effect
export function getCircleFadeOpacity(
  circleIndex: number,
  time: number,
  options: BounceAnimationOptions
): number {
  const fadeDuration = options.fadeDuration ?? 0.6;
  const startTime = circleIndex * fadeDuration * 0.5;
  const totalCycleTime = options.circleCount * fadeDuration * 0.5;
  const normalizedTime = time % totalCycleTime;
  const timeSinceStart = normalizedTime - startTime;

  if (timeSinceStart >= 0 && timeSinceStart <= fadeDuration) {
    const progress = timeSinceStart / fadeDuration;
    // Fade out from 1 to 0, then back to 1
    return 1 - Math.sin(progress * Math.PI);
  }
  return 1;
}


export function useAnimation(circleCount: number) {
  const [animationTime, setAnimationTime] = useState(0);

  useEffect(() => {
    if (circleCount === 0) return;
    let animationId: number;
    const animate = () => {
      setAnimationTime((prev) => prev + 0.016); // ~60fps
      animationId = requestAnimationFrame(animate);
    };
    animate();
    return () => {
      if (animationId !== undefined) cancelAnimationFrame(animationId);
    };
  }, [circleCount]);

  return animationTime;
}
