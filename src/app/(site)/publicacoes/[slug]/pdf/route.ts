import { notFound } from "next/navigation";
import { abnt, exampleLabel, getPub, publicacoes, pubTypeLabel } from "@/content/publicacoes";
import { buildPdf, pdfResponse, type PdfBlock } from "@/lib/pdf";

export const dynamic = "force-static";
export function generateStaticParams() {
  return publicacoes.map((p) => ({ slug: p.slug }));
}

/** Baixar PDF da publicação (gerado a partir do mesmo conteúdo da página). */
export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = getPub(slug);
  if (!p) notFound();
  const blocks: PdfBlock[] = [
    { kind: "meta", text: `${pubTypeLabel[p.type].toUpperCase()} · ${p.tag.toUpperCase()} · ${exampleLabel.toUpperCase()}` },
    { kind: "h1", text: p.title },
    { kind: "meta", text: `${p.author} · ${p.status} · ${p.readMin} min de leitura · ${p.langs}` },
    { kind: "p", text: p.lead },
    ...p.sections.flatMap((s) => [{ kind: "h2" as const, text: s.title }, ...s.paragraphs.map((t) => ({ kind: "p" as const, text: t }))]),
    ...(p.quote ? [{ kind: "quote" as const, text: `“${p.quote}”` }] : []),
    ...(p.table
      ? [
          { kind: "h2" as const, text: p.table.caption },
          ...p.table.rows.map((r) => ({ kind: "p" as const, text: r.map((c, i) => `${p.table!.head[i]}: ${c}`).join("  ·  ") })),
          { kind: "small" as const, text: p.table.note },
        ]
      : []),
    { kind: "h2", text: "Como citar (ABNT)" },
    { kind: "p", text: abnt(p) },
    { kind: "small", text: `${exampleLabel}: texto do protótipo do site, sem dados inéditos. Versão acessível em HTML: https://inbe.gg/publicacoes/${p.slug}` },
  ];
  const bytes = await buildPdf(p.title, blocks, `inbe.gg/publicacoes/${p.slug}`);
  return pdfResponse(bytes, `inbegg-${p.slug}.pdf`);
}
