import { FormsList } from "@/components/admin/FormsList";
import { readContent } from "@/server/content/store";
import { requireView } from "@/server/auth/guard";

type FormDef = { id: string; key: string; name: string; usedFor: string; active: boolean; updatedAt: string; fields: unknown[] };

export default async function FormsPage() {
  await requireView("forms.view");
  const [fd, md, qd] = await Promise.all([
    readContent("forms").catch(() => ({ forms: [] })),
    readContent("messages").catch(() => ({ messages: [] })),
    readContent("quotes").catch(() => ({ quotes: [] })),
  ]);
  const forms = (fd as { forms?: FormDef[] }).forms ?? [];
  const messages = (md as { messages?: { formKey: string }[] }).messages ?? [];
  const quotesCount = ((qd as { quotes?: unknown[] }).quotes ?? []).length;
  const counts: Record<string, number> = {};
  for (const m of messages) counts[m.formKey] = (counts[m.formKey] ?? 0) + 1;
  counts.quote = (counts.quote ?? 0) + quotesCount;
  return <FormsList forms={forms.map((f) => ({ ...f, fieldCount: f.fields.length, messages: counts[f.key] ?? 0 }))} />;
}
