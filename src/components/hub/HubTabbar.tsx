"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { hubModules } from "@/content/hub";

/** Tab bar inferior do Hub no mobile (Figma 21:23091): os 5 módulos principais. */
export function HubTabbar() {
  const pathname = usePathname();
  return (
    <nav className="hub-tabbar" aria-label="Módulos do Hub (atalhos)">
      <ul>
        {hubModules
          .filter((m) => m.group === "modulos")
          .map((m) => {
            const href = `/hub/${m.slug}`;
            const active = pathname.startsWith(href);
            return (
              <li key={m.slug}>
                <Link href={href} className="hub-tab" aria-current={active ? "page" : undefined}>
                  <span className={`hub-nav__sq tone-bg--${m.tone}`} aria-hidden="true" />
                  <span className="mono" aria-hidden="true">
                    {m.short}
                  </span>
                  <span className="sr-only">{m.label}</span>
                </Link>
              </li>
            );
          })}
      </ul>
    </nav>
  );
}
