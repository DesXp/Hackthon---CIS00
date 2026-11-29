import type { Metadata, Viewport } from "next";
import "@fontsource/plus-jakarta-sans/600.css";
import "@fontsource/plus-jakarta-sans/700.css";
import "@fontsource/plus-jakarta-sans/800.css";
import "@fontsource/dm-sans/400.css";
import "@fontsource/dm-sans/500.css";
import "@fontsource/dm-sans/600.css";
import "@fontsource/dm-sans/700.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "Rumbo · Orientador Vocacional con IA para Secundaria y Familias (Perú)",
  description:
    "Explora 3 caminos reversibles (técnicos y universitarios) con datos oficiales, transparencia anti-alucinación, Radar IA 2026–2030 y Modo Familia. 100% anónimo y gratuito.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0F5C5C",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body className="min-h-screen antialiased selection:bg-[#0F5C5C]/15 selection:text-[#0F5C5C]">
        {children}
      </body>
    </html>
  );
}
