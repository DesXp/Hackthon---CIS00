"use client";

import React from "react";
import { motion, useReducedMotion } from "motion/react";

const PARTICLES = [
  { id: 1, x: -72, y: -38, rotate: -35, color: "#16A34A", size: 8, shape: "circle" },
  { id: 2, x: -42, y: -56, rotate: 24, color: "#F25C1F", size: 7, shape: "rect" },
  { id: 3, x: -12, y: -62, rotate: -18, color: "#0B1B3A", size: 6, shape: "circle" },
  { id: 4, x: 18, y: -58, rotate: 42, color: "#D97706", size: 8, shape: "rect" },
  { id: 5, x: 48, y: -48, rotate: -28, color: "#16A34A", size: 7, shape: "circle" },
  { id: 6, x: 74, y: -32, rotate: 32, color: "#F25C1F", size: 8, shape: "rect" },
  { id: 7, x: -58, y: -14, rotate: 15, color: "#D97706", size: 6, shape: "circle" },
  { id: 8, x: 60, y: -12, rotate: -22, color: "#0B1B3A", size: 6, shape: "rect" },
] as const;

interface MilestoneCelebrationProps {
  active: boolean;
}

/**
 * Celebración geométrica ligera (60 fps, solo transform/opacity) respetando prefers-reduced-motion.
 */
export function MilestoneCelebration({ active }: MilestoneCelebrationProps) {
  const reduceMotion = useReducedMotion();

  if (!active || reduceMotion) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-6 flex justify-center overflow-visible"
    >
      <div className="relative h-0 w-0">
        {PARTICLES.map((p, idx) => (
          <motion.span
            key={p.id}
            initial={{ opacity: 0, x: 0, y: 0, scale: 0.4, rotate: 0 }}
            animate={{
              opacity: [0, 1, 1, 0],
              x: p.x,
              y: [0, p.y, p.y + 18],
              scale: [0.4, 1.15, 0.9],
              rotate: p.rotate,
            }}
            transition={{
              duration: 0.95,
              delay: idx * 0.03,
              ease: [0.19, 1, 0.22, 1],
            }}
            style={{
              width: p.size,
              height: p.shape === "rect" ? p.size * 0.65 : p.size,
              backgroundColor: p.color,
              borderRadius: p.shape === "circle" ? "9999px" : "2px",
            }}
            className="absolute top-0 left-0 block"
          />
        ))}
      </div>
    </div>
  );
}
