import { Users } from "lucide-react";
import type { AudienceMode } from "./LandingHero";

export function FamilyJourneyLabel() {
  return (
    <span className="ml-auto inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#CBD5E1] bg-white px-3 py-1.5 text-xs font-bold text-[#0B1B3A]">
      <Users className="h-3.5 w-3.5" aria-hidden="true" />
      Recorrido en familia
    </span>
  );
}

export function FamilyJourneyNote({ audience }: { audience: AudienceMode }) {
  if (audience !== "familia") return null;

  return (
    <p className="mb-4 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3 text-sm leading-relaxed text-[#334155]">
      Completen el recorrido juntos. Las respuestas deben reflejar lo que le interesa al estudiante; la familia puede ayudar a conversarlas.
    </p>
  );
}
