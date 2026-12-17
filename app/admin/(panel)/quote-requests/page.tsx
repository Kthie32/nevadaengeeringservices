import { QuoteBoard } from "@/components/admin/QuoteBoard";
import { readContent, storageMode } from "@/lib/admin/store";

type Quote = { id: string; ref: string; name: string; org?: string; location?: string; service?: string; message: string; status: string; items?: number; createdAt: string; updatedAt: string };

export default async function QuoteRequestsPage() {
  const d = (await readContent("quotes").catch(() => ({ quotes: [] }))) as { quotes?: Quote[] };
  const quotes = (d.quotes ?? []).slice().sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  return <QuoteBoard quotes={quotes} storageReadonly={storageMode() === "readonly"} />;
}
