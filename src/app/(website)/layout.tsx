import { staticExport } from "@/config/site";
import { connection } from "next/server";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { settingsService } from "@/modules/settings/settings.service";

export default async function WebsiteLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  if (!staticExport) await connection();
  const settings = await settingsService.getAll();

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader
        siteName={settings.site_name}
        announcement={settings.announcement_banner}
      />
      <main className="flex-1">{children}</main>
      <SiteFooter
        siteName={settings.site_name}
        description={settings.site_description}
        contactEmail={settings.contact_email}
      />
    </div>
  );
}
