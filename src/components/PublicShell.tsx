import { getProjects, getServices, getSiteBundle } from "@/lib/db";
import { ScrollProgress } from "./Reveal";
import { SiteFooter } from "./SiteFooter";
import { SiteHeader } from "./SiteHeader";

export function PublicShell({ children }: { children: React.ReactNode }) {
  const { branding, navigation, footer } = getSiteBundle();
  const projects = getProjects({ publishedOnly: true });
  const services = getServices(true);

  return (
    <>
      <ScrollProgress />
      <SiteHeader branding={branding} navigation={navigation} />
      <main className="page-enter">{children}</main>
      <SiteFooter
        branding={branding}
        footer={footer}
        projects={projects}
        services={services}
      />
    </>
  );
}
