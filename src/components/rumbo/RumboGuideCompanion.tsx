"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { X } from "lucide-react";

export type CompanionMood = "curious" | "calm" | "encouraging" | "celebrating";

interface RumboGuideCompanionProps {
  mood?: CompanionMood;
  title?: string;
  message: string;
  dismissible?: boolean;
}

const MOOD_EMOJI: Record<CompanionMood, { src: string; alt: string }> = {
  calm: {
    src: "/images/noto/relieved.webp",
    alt: "Tranquilidad",
  },
  curious: {
    src: "/images/noto/plant.webp",
    alt: "Explorando opciones",
  },
  encouraging: {
    src: "/images/noto/green-heart.webp",
    alt: "Ánimo",
  },
  celebrating: {
    src: "/images/noto/clap.webp",
    alt: "Buen avance",
  },
};

export function RumboGuideCompanion({
  mood = "calm",
  title,
  message,
  dismissible = true,
}: RumboGuideCompanionProps) {
  const [hidden, setHidden] = useState(false);
  const emoji = MOOD_EMOJI[mood];

  return (
    <AnimatePresence>
      {!hidden && (
        <motion.aside
          key={`${mood}-${message}`}
          initial={{ opacity: 0, y: 12, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 8, scale: 0.96 }}
          transition={{ duration: 0.2 }}
          aria-live="polite"
          className="fixed right-4 bottom-4 z-40 max-w-xs sm:right-6 sm:bottom-6"
        >
          <div className="flex items-start gap-3 rounded-2xl border border-[#CBD5E1] bg-white/95 p-3.5 shadow-[0_14px_32px_-8px_rgba(11,27,58,0.22)] backdrop-blur-md">
            <img
              src={emoji.src}
              alt={emoji.alt}
              className="mt-0.5 h-10 w-10 shrink-0 object-contain"
            />
            <div className="min-w-0 flex-1 pr-1">
              {title && (
                <p className="text-xs font-extrabold uppercase tracking-wider text-[#15803D]">
                  {title}
                </p>
              )}
              <p className="text-sm font-semibold leading-snug text-[#0B1B3A]">
                {message}
              </p>
            </div>
            {dismissible && (
              <button
                type="button"
                aria-label="Cerrar recomendación"
                onClick={() => setHidden(true)}
                className="cursor-pointer rounded-lg p-1 text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F172A]"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
