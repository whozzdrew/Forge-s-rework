import { getProjects, getServices, getSiteBundle } from "@/lib/db";
import { BackgroundEngine } from "./BackgroundEngine";
import { SiteFooter } from "./SiteFooter";
import { SiteHeader } from "./SiteHeader";

export async function PublicShell({ children }: { children: React.ReactNode }) {
  const { branding, navigation, footer } = await getSiteBundle();
  const projects = await getProjects({ publishedOnly: true });
  const services = await getServices(true);

  return (
    <>
      <BackgroundEngine
        style={branding.background_style || "ash"}
        imageUrl={branding.background_image_url || ""}
        theme={branding.theme || "apple-pro"}
      />
      <SiteHeader branding={branding} navigation={navigation} />
      <main className="page-enter" style={{ position: "relative", zIndex: 2 }}>
        {children}
      </main>
      <SiteFooter
        branding={branding}
        footer={footer}
        projects={projects}
        services={services}
      />
    </>
  );
}
