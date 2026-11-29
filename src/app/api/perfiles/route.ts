import { NextResponse } from "next/server";
import { loadDemoProfiles, loadOfficialCareers } from "@/lib/data-loader";

export async function GET() {
  const perfiles = loadDemoProfiles();
  const carreras = loadOfficialCareers();

  return NextResponse.json(
    {
      totalCarrerasOficiales: carreras.length,
      totalPerfilesDemo: perfiles.length,
      perfiles,
    },
    {
      status: 200,
      headers: {
        "Cache-Control": "no-store",
      },
    }
  );
}
