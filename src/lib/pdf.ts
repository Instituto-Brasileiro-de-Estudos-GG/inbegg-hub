import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from "pdf-lib";

/**
 * PDF simples gerado no servidor (pdf-lib, fontes padrão). Não é PDF/UA marcado:
 * a versão HTML da página continua sendo a versão acessível de referência.
 */
export type PdfBlock = { kind: "h1" | "h2" | "p" | "meta" | "quote" | "small"; text: string };

// Helvetica padrão usa WinAnsi: troca o que ela não desenha.
const clean = (t: string) =>
  t
    .replace(/[→↗]/g, "->")
    .replace(/≈/g, "~")
    .replace(/[   ]/g, " ")
    .replace(/[^\x00-\xff–—‘’“”•…€]/g, "");

export async function buildPdf(title: string, blocks: PdfBlock[], footer: string) {
  const doc = await PDFDocument.create();
  doc.setTitle(clean(title));
  doc.setAuthor("Instituto Brasileiro de Estudos em Games (InBEGG)");
  doc.setLanguage("pt-BR");
  doc.setCreator("inbe.gg");
  const reg = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const W = 595.28;
  const H = 841.89;
  const M = 56;
  const maxW = W - M * 2;
  let page: PDFPage = doc.addPage([W, H]);
  let y = H - M;
  const ink = rgb(0.043, 0.043, 0.047);
  const muted = rgb(0.38, 0.38, 0.4);
  const accent = rgb(0.12, 0.31, 1);

  const header = (p: PDFPage) => {
    p.drawText("InBEGG", { x: M, y: H - 32, size: 10, font: bold, color: ink });
    p.drawText("Instituto Brasileiro de Estudos em Games · inbe.gg", { x: M + 46, y: H - 32, size: 8, font: reg, color: muted });
  };
  header(page);
  y -= 16;

  const wrap = (text: string, font: PDFFont, size: number) => {
    const words = clean(text).split(/\s+/);
    const lines: string[] = [];
    let line = "";
    for (const w of words) {
      const test = line ? `${line} ${w}` : w;
      if (font.widthOfTextAtSize(test, size) > maxW && line) {
        lines.push(line);
        line = w;
      } else line = test;
    }
    if (line) lines.push(line);
    return lines;
  };

  const styles: Record<PdfBlock["kind"], { font: PDFFont; size: number; lead: number; color: ReturnType<typeof rgb>; before: number }> = {
    h1: { font: bold, size: 22, lead: 26, color: ink, before: 8 },
    h2: { font: bold, size: 13, lead: 17, color: ink, before: 16 },
    p: { font: reg, size: 10.5, lead: 15.5, color: ink, before: 6 },
    meta: { font: reg, size: 8.5, lead: 12, color: accent, before: 4 },
    quote: { font: bold, size: 11, lead: 16, color: accent, before: 12 },
    small: { font: reg, size: 8.5, lead: 12, color: muted, before: 10 },
  };

  for (const b of blocks) {
    const st = styles[b.kind];
    y -= st.before;
    for (const l of wrap(b.text, st.font, st.size)) {
      if (y - st.lead < M + 20) {
        page = doc.addPage([W, H]);
        header(page);
        y = H - M - 16;
      }
      y -= st.lead;
      page.drawText(l, { x: M, y, size: st.size, font: st.font, color: st.color });
    }
  }

  const pages = doc.getPages();
  pages.forEach((p, i) => {
    p.drawText(clean(`${footer}  ·  ${i + 1}/${pages.length}`), { x: M, y: 28, size: 7.5, font: reg, color: muted });
  });
  return doc.save();
}

export function pdfResponse(bytes: Uint8Array, filename: string) {
  return new Response(Buffer.from(bytes), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "public, max-age=3600",
    },
  });
}
