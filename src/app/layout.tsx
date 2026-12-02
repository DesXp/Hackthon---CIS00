import type { Metadata, Viewport } from "next";
import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/inter/700.css";
import "@fontsource/inter/800.css";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://rumbo-vocacional.vercel.app"),
  title: "Rumbo · Orientación Vocacional para Secundaria y Familias (Perú)",
  description:
    "Descubre 3 caminos reales después del colegio (carreras universitarias y técnicas de 3 años) con costos en soles y guía para conversar en casa. Gratis y sin registro.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "Rumbo · Orientación Vocacional para Secundaria y Familias (Perú)",
    description:
      "Descubre 3 caminos reales después del colegio (carreras universitarias y técnicas de 3 años) con costos en soles y guía para conversar en casa. Gratis y sin registro.",
    url: "https://rumbo-vocacional.vercel.app",
    siteName: "Rumbo Perú",
    locale: "es_PE",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Rumbo · Orientación Vocacional para Secundaria y Familias (Perú)",
    description:
      "Descubre 3 caminos reales después del colegio con costos en soles y guía para conversar en casa. Gratis y sin registro.",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0B1B3A",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body className="min-h-screen bg-[#F8FAFC] font-sans text-base text-[#0F172A] antialiased">
        {children}
      </body>
    </html>
  );
}
