import React from "react";
import { cn } from "@/lib/utils";

interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  align?: "left" | "center";
  tone?: "light" | "dark";
  className?: string;
}

export function SectionHeader({
  title,
  subtitle,
  align = "left",
  tone = "light",
  className,
}: SectionHeaderProps) {
  return (
    <div
      className={cn(
        align === "center" ? "mx-auto max-w-2xl text-center" : "max-w-2xl text-left",
        className
      )}
    >
      <h2
        className={cn(
          "text-2xl font-extrabold leading-tight sm:text-[32px]",
          tone === "dark" ? "text-white" : "text-[#0F172A]"
        )}
      >
        {title}
      </h2>
      {subtitle && (
        <p
          className={cn(
            "mt-3 text-base leading-relaxed",
            tone === "dark" ? "text-[#CBD5E1]" : "text-[#475569]"
          )}
        >
          {subtitle}
        </p>
      )}
    </div>
  );
}
