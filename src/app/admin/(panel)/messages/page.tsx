import { MessagesInbox } from "@/components/admin/MessagesInbox";
import { privateStorage } from "@/server/content/store";
import { readContent } from "@/server/content/store";
import { requireView } from "@/server/auth/guard";

type Message = { id: string; formKey: string; name: string; email: string; phone?: string; subject?: string; message: string; status: string; createdAt: string };
type FormDef = { key: string; name: string };

export default async function MessagesPage() {
  await requireView("messages.view");
  const [md, fd] = await Promise.all([
    readContent("messages").catch(() => ({ messages: [] })),
    readContent("forms").catch(() => ({ forms: [] })),
  ]);
  const messages = ((md as { messages?: Message[] }).messages ?? []).slice().sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const forms = (fd as { forms?: FormDef[] }).forms ?? [];
  const formNames = Object.fromEntries(forms.map((f) => [f.key, f.name]));
  return <MessagesInbox messages={messages} formNames={formNames} storageReadonly={privateStorage() === "readonly"} />;
}
