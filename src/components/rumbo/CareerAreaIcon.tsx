import React from "react";
import {
  Briefcase,
  Building2,
  Code2,
  Compass,
  Cpu,
  HeartPulse,
  Palette,
  Scale,
  Wrench,
} from "lucide-react";

interface CareerAreaIconProps {
  area: string;
  className?: string;
}

export function CareerAreaIcon({ area, className = "h-7 w-7" }: CareerAreaIconProps) {
  const normalized = area.toLowerCase();

  if (normalized.includes("tecnolog") || normalized.includes("inform")) {
    return <Code2 className={className} aria-hidden="true" />;
  }
  if (normalized.includes("ingenier") || normalized.includes("industr")) {
    return <Cpu className={className} aria-hidden="true" />;
  }
  if (normalized.includes("salud") || normalized.includes("medic")) {
    return <HeartPulse className={className} aria-hidden="true" />;
  }
  if (normalized.includes("negoc") || normalized.includes("econom") || normalized.includes("admin")) {
    return <Briefcase className={className} aria-hidden="true" />;
  }
  if (normalized.includes("arte") || normalized.includes("dise") || normalized.includes("comunic")) {
    return <Palette className={className} aria-hidden="true" />;
  }
  if (normalized.includes("derecho") || normalized.includes("social") || normalized.includes("educ")) {
    return <Scale className={className} aria-hidden="true" />;
  }
  if (normalized.includes("construc") || normalized.includes("arqui")) {
    return <Building2 className={className} aria-hidden="true" />;
  }
  if (normalized.includes("mec") || normalized.includes("mant") || normalized.includes("técnic")) {
    return <Wrench className={className} aria-hidden="true" />;
  }
  return <Compass className={className} aria-hidden="true" />;
}
