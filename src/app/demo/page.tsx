import { loadDemoProfiles } from "@/lib/data-loader";
import { DemoProfilesView } from "@/components/DemoProfilesView";

export default function DemoPage() {
  const demoProfiles = loadDemoProfiles();
  return <DemoProfilesView demoProfiles={demoProfiles} />;
}
