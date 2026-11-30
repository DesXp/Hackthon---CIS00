import {
  loadCareerEnrichment,
  loadOfficialCareers,
} from "@/lib/data-loader";
import { OrientadorApp } from "@/components/OrientadorApp";

export default function HomePage() {
  const careers = loadOfficialCareers();
  const enrichmentFile = loadCareerEnrichment();

  const catalogItems = careers.map((career) => {
    const enr = enrichmentFile.carreras[career.id];
    return {
      career,
      diaReal: enr?.diaReal ?? "",
      nivelTransformacion: enr?.radarIa.nivelTransformacion ?? "media",
      automatiza: enr?.radarIa.automatiza ?? [],
      habilidadesHumanas: enr?.radarIa.habilidadesHumanas ?? [],
      microRetoTitulo: enr?.radarIa.microReto7Dias.titulo ?? "",
      microRetoDuracion: enr?.radarIa.microReto7Dias.duracionHoras ?? "",
    };
  });

  return <OrientadorApp catalogItems={catalogItems} />;
}
