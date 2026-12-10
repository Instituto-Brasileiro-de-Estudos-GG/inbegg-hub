import { notFound } from "next/navigation";
import { libraryDocs, docTypeLabel } from "@/lib/hub/library";
import { buildPdf, pdfResponse, type PdfBlock } from "@/lib/pdf";

export const dynamic = "force-static";
export function generateStaticParams() {
  return libraryDocs.map((d) => ({ id: d.id }));
}

/**
 * PDF da ficha do InBEGG sobre um item da Biblioteca. O texto integral de obras de terceiros
 * não é redistribuído: a ficha traz resumo, metadados, citação e o link para a editora.
 */
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const d = libraryDocs.find((x) => x.id === id);
  if (!d) notFound();
  const blocks: PdfBlock[] = [
    { kind: "meta", text: `BIBLIOTECA INBEGG · ${docTypeLabel[d.type].toUpperCase()} · FICHA DE LEITURA` },
    { kind: "h1", text: d.title },
    { kind: "meta", text: [d.source ?? d.authorsShort, String(d.year), d.lang].filter(Boolean).join(" · ") },
    ...(d.summary ? [{ kind: "h2" as const, text: "Resumo do InBEGG" }, { kind: "p" as const, text: d.summary }] : []),
    ...(d.usedIn ? [{ kind: "h2" as const, text: "Usado em" }, { kind: "p" as const, text: d.usedIn }] : []),
    ...(d.tags?.length ? [{ kind: "h2" as const, text: "Temas" }, { kind: "p" as const, text: d.tags.join(" · ") }] : []),
    { kind: "h2", text: "Como citar (ABNT)" },
    { kind: "p", text: d.abnt ?? "Citação ABNT em preparação pela curadoria." },
    ...(d.url ? [{ kind: "h2" as const, text: "Texto completo" }, { kind: "p" as const, text: d.url }] : []),
    { kind: "small", text: "Esta ficha não substitui a obra. O texto integral fica com a editora ou o repositório de origem." },
  ];
  const bytes = await buildPdf(d.title, blocks, `inbe.gg/hub/biblioteca · ${d.id}`);
  return pdfResponse(bytes, `inbegg-biblioteca-${d.id}.pdf`);
}
