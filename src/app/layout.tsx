import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, Inter } from "next/font/google";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Rumbo · Orientación Vocacional para Secundaria y Familias (Perú)",
  description:
    "Descubre 3 caminos reales después del colegio (carreras universitarias y técnicas de 3 años) con costos en soles y guía para conversar en casa. Gratis y sin registro.",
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
    <html lang="es" className={`${plusJakarta.variable} ${inter.variable}`}>
      <body className="min-h-screen bg-[#F8FAFC] font-sans text-base text-[#0F172A] antialiased">
        {children}
      </body>
    </html>
  );
}
