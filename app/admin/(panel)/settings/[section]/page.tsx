import { notFound } from "next/navigation";
import { ContentEditor, type Obj } from "@/components/admin/ContentEditor";
import { iconNames } from "@/components/Icon";
import { sitePages } from "@/lib/admin/collections";
import { getSettingsSection } from "@/lib/admin/settingsSections";
import { readContent } from "@/lib/admin/store";

export default async function SettingsSection({ params }: { params: { section: string } }) {
  const section = getSettingsSection(params.section);
  if (!section) notFound();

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
      {section.key === "theme" ? (
        <p className="mt-4 rounded-xl border border-ad-border bg-ad-panel2 p-3 text-xs text-ad-muted">
          These values are saved now. Applying them live across the whole website (so the brand colours and fonts change everywhere) is a follow-up step — tell me when you want it wired up.
        </p>
      ) : null}
      {section.key === "email" || section.key === "quote" ? (
        <p className="mt-4 rounded-xl border border-ad-border bg-ad-panel2 p-3 text-xs text-ad-muted">
          This wording is saved now. It takes effect once the Quote and Contact forms are connected to it (part of the quote-requests/messages work that needs a database).
        </p>
      ) : null}
      <ContentEditor name="settings" initial={data} only={section.key} iconNames={iconNames} />
    </div>
  );
}
