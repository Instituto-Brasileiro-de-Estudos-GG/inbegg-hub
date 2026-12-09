import type { VoxelColor } from "@/content/hero-voxels";

// Faces do voxel isométrico (Figma CMP · Voxel 18:303), em 52 × 60.
const TOP = "M26 0 52 15 26 30 0 15Z";
const LEFT = "M0 15 26 30V60L0 45Z";
const RIGHT = "M26 30 52 15V45L26 60Z";

/** Voxel isolado, decorativo. A cor vem das classes .vx--* (tokens). */
export function Voxel({ color, size = 44, className = "" }: { color: VoxelColor; size?: number; className?: string }) {
  return (
    <svg
      className={`voxel-icon ${className}`}
      width={size}
      height={(size * 60) / 52}
      viewBox="0 0 52 60"
      aria-hidden="true"
      focusable="false"
    >
      <g className={`vx vx--${color}`}>
        <g className="voxel-icon__spin">
          <path className="vx__top" d={TOP} />
          <path className="vx__left" d={LEFT} />
          <path className="vx__right" d={RIGHT} />
        </g>
      </g>
    </svg>
  );
}

export const VOXEL_FACES = { TOP, LEFT, RIGHT };
