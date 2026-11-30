import React from "react";
import { Badge, type BadgeProps } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface StatChipProps {
  icon?: React.ReactNode;
  label: string;
  variant?: BadgeProps["variant"];
  className?: string;
}

export function StatChip({
  icon,
  label,
  variant = "neutral",
  className,
}: StatChipProps) {
  return (
    <Badge
      variant={variant}
      className={cn("tabular-nums px-3 py-1.5 text-sm font-semibold", className)}
    >
      {icon}
      <span>{label}</span>
    </Badge>
  );
}
