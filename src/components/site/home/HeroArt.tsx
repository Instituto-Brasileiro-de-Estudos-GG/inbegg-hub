"use client";

import { forwardRef } from "react";
import { heroVoxels, type Voxel } from "@/content/hero-voxels";

// Faces do voxel isométrico (Figma CMP · Voxel 18:303), em coordenadas de 52 × 60.
const TOP = "M26 0 52 15 26 30 0 15Z";
const LEFT = "M0 15 26 30V60L0 45Z";
const RIGHT = "M26 30 52 15V45L26 60Z";

const NODES = [
  { id: "BR", x: 594, y: 439, tone: "brics-green" },
  { id: "RU", x: 454, y: 521, tone: "brics-blue" },
  { id: "IN", x: 174, y: 521, tone: "brics-saffron" },
  { id: "CN", x: 34, y: 439, tone: "brics-red" },
  { id: "ZA", x: 174, y: 357, tone: "brics-yellow" },
  { id: "+5", x: 454, y: 357, tone: "accent" },
];
const TICKS = [
  [40, 40], [110, 260], [180, 480], [250, 150], [320, 370], [390, 40], [460, 260], [530, 480], [600, 150],
];
const PX = [
  [60, 80, 8, "highlight"], [157, 141, 12, "accent"], [254, 202, 16, "px-muted"], [351, 263, 8, "px-muted"],
  [448, 324, 12, "highlight"], [545, 385, 16, "accent"], [122, 446, 8, "px-muted"], [219, 507, 12, "px-muted"],
  [316, 108, 16, "highlight"],
] as const;

function VoxelShape({ v, i }: { v: Voxel; i: number }) {
  const k = v.s / 52;
  // centro do voxel em coordenadas da arte, usado pelo hover e pelo scroll
  const cx = v.x + v.s / 2;
  const cy = v.y + (v.s * 60) / 52 / 2;
  return (
    <g
      className={`vx vx--${v.c}${v.debris ? " vx--debris" : ""}`}
      transform={`translate(${v.x} ${v.y}) scale(${k})`}
      data-cx={cx}
      data-cy={cy}
      data-i={i}
    >
      {/* dois níveis: .vx-scroll (scroll/entrada) e .vx-hover (mouse) não brigam pelo mesmo transform */}
      <g className="vx-scroll">
        <g className="vx-hover">
          <path className="vx__top" d={TOP} />
          <path className="vx__left" d={LEFT} />
          <path className="vx__right" d={RIGHT} />
        </g>
      </g>
    </g>
  );
}

/** ART · Hero Voxel (Figma 18:2719). Decorativa: aria-hidden. */
export const HeroArt = forwardRef<SVGSVGElement>(function HeroArt(_, ref) {
  return (
    <svg ref={ref} className="hero-art" viewBox="0 0 640 620" aria-hidden="true" focusable="false">
      <g className="hero-art__orbits">
        <ellipse className="orbit orbit--outer" cx="320" cy="445" rx="280" ry="95" />
        <circle className="orbit orbit--inner" cx="320" cy="320" r="210" />
      </g>
      <rect className="hero-art__scan" x="0" y="150" width="640" height="1" />
      {TICKS.map(([x, y]) => (
        <text key={`${x}-${y}`} className="hero-art__tick" x={x} y={y + 12}>
          +
        </text>
      ))}
      {PX.map(([x, y, s, tone]) => (
        <rect key={`${x}-${y}`} className={`hero-art__px hero-art__px--${tone}`} x={x} y={y} width={s} height={s} />
      ))}
      <g className="hero-art__cube">
        {heroVoxels.map((v, i) => (
          <VoxelShape key={i} v={v} i={i} />
        ))}
      </g>
      {NODES.map((n) => (
        <g key={n.id} className="hero-art__node" transform={`translate(${n.x} ${n.y})`}>
          <rect x="0" y="2" width="10" height="10" style={{ fill: `var(--${n.tone})` }} />
          <text x="16" y="11">
            {n.id}
          </text>
        </g>
      ))}
      <text className="hero-art__hud" x="24" y="31">
        <tspan x="24">&gt; RENDERING_</tspan>
        <tspan x="24" dy="14">
          {"  "}
          <tspan className="hud-render">37</tspan>%
        </tspan>
      </text>
      <g transform="translate(514 462)">
        <rect className="hero-art__hudbox" width="110" height="58" />
        <text className="hero-art__coords" x="8" y="19">
          <tspan x="8">X_-15.7801</tspan>
          <tspan x="8" dy="14">Y_-47.9292</tspan>
          <tspan x="8" dy="14">Z_0.0812</tspan>
        </text>
      </g>
      <text className="hero-art__node-label" x="24" y="603">
        {"//NODE_BSB · MULTIPOLAR"}
      </text>
      <text className="hero-art__globe" x="596" y="38">
        ◎
      </text>
    </svg>
  );
});
