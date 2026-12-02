import { loadDemoProfiles, loadOfficialCareers } from "@/lib/data-loader";
import { jsonApiResponse } from "@/lib/api-security";
import { getLlmTelemetrySnapshot } from "@/lib/llm-telemetry";

export async function GET() {
  const carreras = loadOfficialCareers();
  const perfiles = loadDemoProfiles();

  const configured = {
    gemini: Boolean(
      process.env.GEMINI_API_KEY && !/your_|dummy/i.test(process.env.GEMINI_API_KEY)
    ),
    openrouter: Boolean(
      process.env.OPENROUTER_API_KEY &&
        !/your_|dummy/i.test(process.env.OPENROUTER_API_KEY)
    ),
  };

  return jsonApiResponse(
    {
      ok: true,
      carrerasOficiales: carreras.length,
      perfilesFicticios: perfiles.length,
      proveedoresDisponibles: configured,
      fallbackDeterminista: true,
      telemetriaLlm: getLlmTelemetrySnapshot(),
    },
    200
  );
}
