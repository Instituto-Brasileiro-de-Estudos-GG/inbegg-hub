"use client";

/**
 * Prepara uma imagem enviada no editor: confere tipo e tamanho e reduz no navegador
 * (até 1600 px de largura, WebP ou JPEG) antes de guardar. No Supabase, o arquivo
 * reduzido sobe para o Storage e o bloco guarda só o caminho.
 */
export const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
export const IMAGE_MAX_MB = 5;

export type PreparedImage = { src: string; file: string; size: string; width: number; height: number };

export async function prepareImage(file: File): Promise<PreparedImage> {
  if (!IMAGE_TYPES.includes(file.type)) throw new Error("Use JPG, PNG, WebP ou GIF.");
  if (file.size > IMAGE_MAX_MB * 1024 * 1024) throw new Error(`A imagem passa de ${IMAGE_MAX_MB} MB. Reduza e tente de novo.`);
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((ok, fail) => {
      const i = new Image();
      i.onload = () => ok(i);
      i.onerror = () => fail(new Error("Não conseguimos abrir essa imagem."));
      i.src = url;
    });
    const scale = Math.min(1, 1600 / img.naturalWidth);
    const w = Math.round(img.naturalWidth * scale);
    const h = Math.round(img.naturalHeight * scale);
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    canvas.getContext("2d")!.drawImage(img, 0, 0, w, h);
    let src = canvas.toDataURL("image/webp", 0.8);
    if (!src.startsWith("data:image/webp")) src = canvas.toDataURL("image/jpeg", 0.82);
    const kb = Math.round((src.length * 3) / 4 / 1024);
    return { src, file: file.name, size: `${w}×${h} · ${kb} KB`, width: w, height: h };
  } finally {
    URL.revokeObjectURL(url);
  }
}
