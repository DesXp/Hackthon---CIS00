import { loadDemoProfiles, loadOfficialCareers } from "@/lib/data-loader";
import { OrientadorApp } from "@/components/OrientadorApp";

export default function HomePage() {
  const demoProfiles = loadDemoProfiles();
  const careers = loadOfficialCareers();

  return (
    <OrientadorApp
      demoProfiles={demoProfiles}
      totalOfficialCareers={careers.length}
    />
  );
}
