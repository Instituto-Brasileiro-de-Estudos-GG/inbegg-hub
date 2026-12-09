import type { VoxelColor } from "@/content/hero-voxels";
import { VOXEL_FACES } from "@/components/ui/Voxel";
import data from "@/content/instituto.json";

// ART · Órbita do Conselho (Figma, § Hero Instituto). 8 cadeiras em volta do núcleo de voxels.
const C = 260;
const R = 220;
const S = 44; // largura do voxel do núcleo

// Núcleo 3 × 3 em isométrico; ordem de desenho de trás para a frente.
const CORE: { i: number; j: number; c: VoxelColor }[] = [
  { i: 0, j: 0, c: "Blue" },
  { i: 1, j: 0, c: "Yellow" },
  { i: 0, j: 1, c: "Neutral" },
  { i: 2, j: 0, c: "Neutral" },
  { i: 1, j: 1, c: "Green" },
  { i: 0, j: 2, c: "Ink" },
  { i: 2, j: 1, c: "Red" },
  { i: 1, j: 2, c: "Saffron" },
  { i: 2, j: 2, c: "Neutral" },
];

export function CouncilOrbit() {
  const seats = data.council.seats;
  return (
    <svg className="orbit-art" viewBox="0 0 520 520" aria-hidden="true" focusable="false">
      <circle className="orbit-art__outer" cx={C} cy={C} r={R} />
      <circle className="orbit-art__inner" cx={C} cy={C} r={128} />
      {seats.map((s, k) => {
        const a = (-90 + k * 45) * (Math.PI / 180);
        const x = C + R * Math.cos(a);
        const y = C + R * Math.sin(a);
        return (
          <g key={s.n} className="orbit-art__seat" data-seat={s.n}>
            <line className="orbit-art__spoke" x1={C} y1={C} x2={x} y2={y} />
            <rect className={`orbit-art__node vx--${s.color}`} x={x - 7} y={y - 7} width={14} height={14} />
            <text className="orbit-art__label" x={x + 12} y={y + 4}>
              {s.n} {s.short}
            </text>
          </g>
        );
      })}
      <g className="orbit-art__core" transform={`translate(${C - S / 2} ${C - S * 0.85})`}>
        {CORE.map(({ i, j, c }) => {
          const x = (i - j) * (S / 2);
          const y = (i + j) * ((S * 15) / 52);
          return (
            <g key={`${i}${j}`} className={`vx vx--${c} orbit-art__vx`} transform={`translate(${x} ${y}) scale(${S / 52})`}>
              <path className="vx__top" d={VOXEL_FACES.TOP} />
              <path className="vx__left" d={VOXEL_FACES.LEFT} />
              <path className="vx__right" d={VOXEL_FACES.RIGHT} />
            </g>
          );
        })}
      </g>
    </svg>
  );
}
