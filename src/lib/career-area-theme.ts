export interface AreaVisualTheme {
  accentBar: string;
  hex: string;
  headerBg: string;
  headerTint: string;
  iconBox: string;
  badgeSoft: string;
  filterActive: string;
  dotColor: string;
  cardHoverBorder: string;
  selectedBorder: string;
}

const AREA_THEMES: Record<string, AreaVisualTheme> = {
  Tecnología: {
    accentBar: "bg-[#2563EB]",
    hex: "#2563EB",
    headerBg: "bg-[#0F295C]",
    headerTint: "bg-[#EFF6FF] border-b border-[#BFDBFE]",
    iconBox: "bg-white text-[#1D4ED8] border border-[#BFDBFE] shadow-2xs",
    badgeSoft: "bg-[#EFF6FF] text-[#1D4ED8] border border-[#BFDBFE]",
    filterActive:
      "border-[#1D4ED8] border-b-[3px] bg-[#1D4ED8] text-white shadow-sm",
    dotColor: "bg-[#2563EB]",
    cardHoverBorder: "hover:border-[#2563EB]",
    selectedBorder: "border-[#1D4ED8] ring-2 ring-[#2563EB]/25",
  },
  Salud: {
    accentBar: "bg-[#059669]",
    hex: "#059669",
    headerBg: "bg-[#064E3B]",
    headerTint: "bg-[#ECFDF5] border-b border-[#A7F3D0]",
    iconBox: "bg-white text-[#047857] border border-[#A7F3D0] shadow-2xs",
    badgeSoft: "bg-[#ECFDF5] text-[#047857] border border-[#A7F3D0]",
    filterActive:
      "border-[#047857] border-b-[3px] bg-[#059669] text-white shadow-sm",
    dotColor: "bg-[#059669]",
    cardHoverBorder: "hover:border-[#059669]",
    selectedBorder: "border-[#059669] ring-2 ring-[#059669]/25",
  },
  Ingeniería: {
    accentBar: "bg-[#0284C7]",
    hex: "#0284C7",
    headerBg: "bg-[#0C4A6E]",
    headerTint: "bg-[#F0F9FF] border-b border-[#BAE6FD]",
    iconBox: "bg-white text-[#0369A1] border border-[#BAE6FD] shadow-2xs",
    badgeSoft: "bg-[#F0F9FF] text-[#0369A1] border border-[#BAE6FD]",
    filterActive:
      "border-[#0369A1] border-b-[3px] bg-[#0284C7] text-white shadow-sm",
    dotColor: "bg-[#0284C7]",
    cardHoverBorder: "hover:border-[#0284C7]",
    selectedBorder: "border-[#0284C7] ring-2 ring-[#0284C7]/25",
  },
  Industria: {
    accentBar: "bg-[#EA580C]",
    hex: "#EA580C",
    headerBg: "bg-[#7C2D12]",
    headerTint: "bg-[#FFF7ED] border-b border-[#FED7AA]",
    iconBox: "bg-white text-[#C2410C] border border-[#FED7AA] shadow-2xs",
    badgeSoft: "bg-[#FFF7ED] text-[#C2410C] border border-[#FED7AA]",
    filterActive:
      "border-[#9A3412] border-b-[3px] bg-[#EA580C] text-white shadow-sm",
    dotColor: "bg-[#EA580C]",
    cardHoverBorder: "hover:border-[#EA580C]",
    selectedBorder: "border-[#EA580C] ring-2 ring-[#EA580C]/25",
  },
  Negocios: {
    accentBar: "bg-[#D97706]",
    hex: "#D97706",
    headerBg: "bg-[#78350F]",
    headerTint: "bg-[#FFFBEB] border-b border-[#FDE68A]",
    iconBox: "bg-white text-[#B45309] border border-[#FDE68A] shadow-2xs",
    badgeSoft: "bg-[#FFFBEB] text-[#B45309] border border-[#FDE68A]",
    filterActive:
      "border-[#92400E] border-b-[3px] bg-[#D97706] text-white shadow-sm",
    dotColor: "bg-[#D97706]",
    cardHoverBorder: "hover:border-[#D97706]",
    selectedBorder: "border-[#D97706] ring-2 ring-[#D97706]/25",
  },
  "Arte y diseño": {
    accentBar: "bg-[#E11D48]",
    hex: "#E11D48",
    headerBg: "bg-[#881337]",
    headerTint: "bg-[#FFF1F2] border-b border-[#FECDD3]",
    iconBox: "bg-white text-[#BE123C] border border-[#FECDD3] shadow-2xs",
    badgeSoft: "bg-[#FFF1F2] text-[#BE123C] border border-[#FECDD3]",
    filterActive:
      "border-[#9F1239] border-b-[3px] bg-[#E11D48] text-white shadow-sm",
    dotColor: "bg-[#E11D48]",
    cardHoverBorder: "hover:border-[#E11D48]",
    selectedBorder: "border-[#E11D48] ring-2 ring-[#E11D48]/25",
  },
  "Sociales y comunicación": {
    accentBar: "bg-[#0F766E]",
    hex: "#0F766E",
    headerBg: "bg-[#134E4A]",
    headerTint: "bg-[#F0FDFA] border-b border-[#99F6E4]",
    iconBox: "bg-white text-[#0F766E] border border-[#99F6E4] shadow-2xs",
    badgeSoft: "bg-[#F0FDFA] text-[#0F766E] border border-[#99F6E4]",
    filterActive:
      "border-[#115E59] border-b-[3px] bg-[#0F766E] text-white shadow-sm",
    dotColor: "bg-[#0F766E]",
    cardHoverBorder: "hover:border-[#0F766E]",
    selectedBorder: "border-[#0F766E] ring-2 ring-[#0F766E]/25",
  },
  Servicios: {
    accentBar: "bg-[#65A30D]",
    hex: "#65A30D",
    headerBg: "bg-[#365314]",
    headerTint: "bg-[#F7FEE7] border-b border-[#D9F99D]",
    iconBox: "bg-white text-[#4D7C0F] border border-[#D9F99D] shadow-2xs",
    badgeSoft: "bg-[#F7FEE7] text-[#4D7C0F] border border-[#D9F99D]",
    filterActive:
      "border-[#3F6212] border-b-[3px] bg-[#4D7C0F] text-white shadow-sm",
    dotColor: "bg-[#65A30D]",
    cardHoverBorder: "hover:border-[#65A30D]",
    selectedBorder: "border-[#4D7C0F] ring-2 ring-[#65A30D]/25",
  },
};

const FALLBACK_THEME: AreaVisualTheme = {
  accentBar: "bg-[#0B1B3A]",
  hex: "#0B1B3A",
  headerBg: "bg-[#0B1B3A]",
  headerTint: "bg-[#EEF2F8] border-b border-[#CBD5E1]",
  iconBox: "bg-white text-[#0B1B3A] border border-[#CBD5E1] shadow-2xs",
  badgeSoft: "bg-[#EEF2F8] text-[#0B1B3A] border border-[#CBD5E1]",
  filterActive:
    "border-[#0B1B3A] border-b-[3px] bg-[#0B1B3A] text-white shadow-sm",
  dotColor: "bg-[#0B1B3A]",
  cardHoverBorder: "hover:border-[#0B1B3A]",
  selectedBorder: "border-[#0B1B3A] ring-2 ring-[#0B1B3A]/20",
};

export function getAreaVisualTheme(area: string): AreaVisualTheme {
  return AREA_THEMES[area] ?? FALLBACK_THEME;
}
