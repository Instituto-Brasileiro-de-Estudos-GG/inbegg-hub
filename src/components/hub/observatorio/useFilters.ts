"use client";

import { useCallback, useMemo } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { countries, groups, indicators, years, type Group, type IndicatorId, type Year } from "@/lib/observatorio/data";

const DEFAULT_GROUPS: Group[] = ["brics", "norte"];
// Última query pedida: o router.replace é assíncrono, então duas mudanças seguidas não podem ler a URL antiga.
let pendingQS: string | null = null;

/** Filtros do Observatório guardados na URL (?recorte=&pais=&ind=&ano=): o link leva o recorte junto. */
export function useObsFilters() {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  // quando a URL alcança o pedido, volta a ler dela
  if (pendingQS !== null && params.toString() === pendingQS) pendingQS = null;
  const state = useMemo(() => {
    const r = params.get("recorte");
    const recorte = (r === null ? DEFAULT_GROUPS : r.split(",").filter((g) => groups.some((x) => x.id === g))) as Group[];
    const pais = (params.get("pais")?.split(",") ?? []).filter((c) => countries.some((x) => x.iso2 === c));
    const indRaw = params.get("ind");
    const ind = (indicators.some((i) => i.id === indRaw) ? indRaw : "receita") as IndicatorId;
    const anoRaw = Number(params.get("ano"));
    const ano = ((years as readonly number[]).includes(anoRaw) ? anoRaw : 2026) as Year;
    const visible = countries.filter((c) => c.groups.some((g) => recorte.includes(g)) && (pais.length === 0 || pais.includes(c.iso2)));
    return { recorte, pais, ind, ano, visible, visibleIso: new Set(visible.map((c) => c.iso2)) };
  }, [params]);

  const update = useCallback(
    (patch: Partial<{ recorte: Group[]; pais: string[]; ind: IndicatorId; ano: Year }>) => {
      const q = new URLSearchParams(pendingQS ?? window.location.search);
      if (patch.recorte) q.set("recorte", patch.recorte.join(","));
      if (patch.pais) {
        if (patch.pais.length) q.set("pais", patch.pais.join(","));
        else q.delete("pais");
      }
      if (patch.ind) q.set("ind", patch.ind);
      if (patch.ano) q.set("ano", String(patch.ano));
      pendingQS = q.toString();
      router.replace(`${pathname}?${pendingQS}`, { scroll: false });
    },
    [pathname, router],
  );

  const reset = useCallback(() => {
    const q = new URLSearchParams(pendingQS ?? window.location.search);
    ["recorte", "pais", "ind", "ano"].forEach((k) => q.delete(k));
    const s = q.toString();
    pendingQS = s;
    router.replace(s ? `${pathname}?${s}` : pathname, { scroll: false });
  }, [params, pathname, router]);

  const isDefault = !params.get("recorte") && !params.get("pais") && !params.get("ind") && !params.get("ano");
  return { ...state, update, reset, isDefault };
}
