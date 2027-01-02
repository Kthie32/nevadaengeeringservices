import { notFound } from "next/navigation";
import { FormBuilder } from "@/components/admin/FormBuilder";
import { readContent } from "@/server/content/store";
import { requireView } from "@/server/auth/guard";

type FormField = { id: string; type: string; label: string; name: string; required?: boolean; width?: string; placeholder?: string; help?: string; options?: string[] };
type FormDef = { id: string; key: string; name: string; usedFor: string; active: boolean; updatedAt: string; fields: FormField[] };

export default async function EditForm({ params }: { params: { id: string } }) {
  await requireView("forms.view");
  const [fd, md, qd] = await Promise.all([
    readContent("forms").catch(() => ({ forms: [] })),
    readContent("messages").catch(() => ({ messages: [] })),
    readContent("quotes").catch(() => ({ quotes: [] })),
  ]);
  const form = ((fd as { forms?: FormDef[] }).forms ?? []).find((f) => f.id === params.id);
  if (!form) notFound();
  const messages = (md as { messages?: { formKey: string }[] }).messages ?? [];
  const quotes = ((qd as { quotes?: unknown[] }).quotes ?? []).length;
  const count = (form.key === "quote" ? quotes : 0) + messages.filter((m) => m.formKey === form.key).length;
  return <FormBuilder form={form} messageCount={count} />;
}
