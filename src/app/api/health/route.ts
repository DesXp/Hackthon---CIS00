import { NextResponse } from "next/server";
import { loadDemoProfiles, loadOfficialCareers } from "@/lib/data-loader";

export async function GET() {
  const carreras = loadOfficialCareers();
  const perfiles = loadDemoProfiles();

  const configured = {
    gemini: Boolean(process.env.GEMINI_API_KEY && !/your_|dummy/i.test(process.env.GEMINI_API_KEY)),
    groq: Boolean(process.env.GROQ_API_KEY && !/your_|dummy/i.test(process.env.GROQ_API_KEY)),
    openrouter: Boolean(
      process.env.OPENROUTER_API_KEY && !/your_|dummy/i.test(process.env.OPENROUTER_API_KEY)
    ),
  };

  return NextResponse.json(
    {
      ok: true,
      carrerasOficiales: carreras.length,
      perfilesFicticios: perfiles.length,
      proveedoresDisponibles: configured,
      fallbackDeterminista: true,
    },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}
