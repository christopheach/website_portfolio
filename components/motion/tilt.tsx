"use client";

import * as React from "react";
import { motion, useMotionValue, useReducedMotion, useSpring } from "motion/react";

import { cn } from "@/lib/utils";

/**
 * 3D tilt that follows the mouse, the same effect as the hero photo.
 * Mouse only (no effect on touch) and off when the visitor prefers reduced motion.
 */
export function Tilt({ className, children }: { className?: string; children: React.ReactNode }) {
  const reduceMotion = useReducedMotion();
  const rotateX = useSpring(useMotionValue(0), { stiffness: 140, damping: 18 });
  const rotateY = useSpring(useMotionValue(0), { stiffness: 140, damping: 18 });

  function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
    if (reduceMotion || event.pointerType !== "mouse") return;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    rotateY.set(x * 8);
    rotateX.set(y * -8);
  }

  function reset() {
    rotateX.set(0);
    rotateY.set(0);
  }

  return (
    <div className={cn("[perspective:1200px]", className)}>
      <motion.div onPointerMove={handlePointerMove} onPointerLeave={reset} style={{ rotateX, rotateY }}>
        {children}
      </motion.div>
    </div>
  );
}
