import { notFound, redirect } from "next/navigation";
import { ContentEditor, type Obj } from "@/components/admin/ContentEditor";
import { iconNames } from "@/components/shared/Icon";
import { sitePages } from "@/lib/admin/collections";
import { getSettingsSection } from "@/lib/admin/settingsSections";
import { readContent } from "@/server/content/store";
import { requireView } from "@/server/auth/guard";

export default async function SettingsSection({ params }: { params: { section: string } }) {
  await requireView("settings.view");
  if (params.section === "colours") redirect("/admin/settings/branding"); // old "Colours & fonts" screen
  const section = getSettingsSection(params.section);
  if (!section || section.kind === "custom") notFound();

  const heading = (
    <div>
      <h2 className="font-heading text-2xl font-bold text-white">{section.label}</h2>
      <p className="mt-1 text-ad-muted">{section.desc}</p>
    </div>
  );

  if (section.kind === "collection") {
    const [data, svc, nws] = await Promise.all([readContent(section.name), readContent("services"), readContent("news")]);
    const links = sitePages({
      services: (svc as { services: { slug: string; title: string }[] }).services,
      news: (nws as { news: { slug: string; title: string }[] }).news,
    });
    return (
      <div>
        {heading}
        <ContentEditor name={section.name} initial={data as Obj} iconNames={iconNames} links={links} />
      </div>
    );
  }

  const data = (await readContent("settings")) as Obj;
  return (
    <div>
      {heading}
      {section.key === "email" || section.key === "quote" ? (
        <p className="mt-4 rounded-xl border border-ad-border bg-ad-panel2 p-3 text-xs text-ad-muted">
          This wording is saved now. It takes effect once the Quote and Contact forms are connected to it (part of the quote-requests/messages work that needs a database).
        </p>
      ) : null}
      <ContentEditor name="settings" initial={data} only={section.key} iconNames={iconNames} />
    </div>
  );
}
