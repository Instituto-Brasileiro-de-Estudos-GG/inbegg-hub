import { pixelIcons } from "@/content/pixel-icons";

/** Ícone de pixel decorativo. Cada pixel é um <rect> para a animação de entrada (M05). */
export function PixelIcon({ name }: { name: keyof typeof pixelIcons | string }) {
  const px = pixelIcons[name] ?? [];
  const w = Math.max(...px.map((p) => p[0])) + 1;
  const h = Math.max(...px.map((p) => p[1])) + 1;
  return (
    <svg className="pixel-icon" viewBox={`0 0 ${w * 6} ${h * 6}`} width={w * 6} height={h * 6} aria-hidden="true" focusable="false">
      {px.map(([x, y, tone]) => (
        <rect key={`${x}-${y}`} className="pixel-icon__px" x={x * 6} y={y * 6} width="6" height="6" style={{ fill: `var(--${tone})` }} />
      ))}
    </svg>
  );
}
