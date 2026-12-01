"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "motion/react";

interface AnimatedCounterProps {
  value: number;
  suffix?: string;
  prefix?: string;
  durationMs?: number;
  delayMs?: number;
  className?: string;
}

export function AnimatedCounter({
  value,
  suffix = "",
  prefix = "",
  durationMs = 1750,
  delayMs = 0,
  className,
}: AnimatedCounterProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const reduceMotion = useReducedMotion();
  const isInView = useInView(ref, { once: true, amount: 0.65 });
  const [display, setDisplay] = useState<number>(value);
  const [settled, setSettled] = useState<boolean>(false);

  useEffect(() => {
    if (!isInView) return;
    if (reduceMotion) {
      setDisplay(value);
      setSettled(true);
      return;
    }

    let frameId = 0;
    let timeoutId: ReturnType<typeof setTimeout> | null = null;
    setDisplay(0);
    setSettled(false);

    const startAnimation = () => {
      const start = performance.now();
      const tick = (now: number) => {
        const elapsed = now - start;
        const progress = Math.min(elapsed / durationMs, 1);
        // Curva easeOutQuart más pausada para apreciar el recorrido numérico
        const eased = 1 - Math.pow(1 - progress, 4);
        setDisplay(Math.round(value * eased));
        if (progress < 1) {
          frameId = requestAnimationFrame(tick);
        } else {
          setDisplay(value);
          setSettled(true);
        }
      };
      frameId = requestAnimationFrame(tick);
    };

    if (delayMs > 0) {
      timeoutId = setTimeout(startAnimation, delayMs);
    } else {
      startAnimation();
    }

    return () => {
      if (timeoutId) clearTimeout(timeoutId);
      if (frameId) cancelAnimationFrame(frameId);
    };
  }, [isInView, value, durationMs, delayMs, reduceMotion]);

  return (
    <motion.span
      ref={ref}
      animate={
        settled && !reduceMotion ? { scale: [1, 1.07, 1] } : { scale: 1 }
      }
      transition={{ duration: 0.32, ease: [0.19, 1, 0.22, 1] }}
      className={`inline-block ${className ?? ""}`}
    >
      {prefix}
      {display}
      {suffix}
    </motion.span>
  );
}
