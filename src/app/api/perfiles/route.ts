import { loadDemoProfiles, loadOfficialCareers } from "@/lib/data-loader";
import { jsonApiResponse } from "@/lib/api-security";

export async function GET() {
  const perfiles = loadDemoProfiles();
  const carreras = loadOfficialCareers();

  return jsonApiResponse(
    {
      totalCarrerasOficiales: carreras.length,
      totalPerfilesDemo: perfiles.length,
      perfiles,
    },
    200
  );
}
