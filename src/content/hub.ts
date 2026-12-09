// Navegação do Hub Multipolar (Figma 18:7684, sidebar).
export type HubModule = { slug: string; label: string; short: string; n: string; tone: string; group: "modulos" | "ferramentas" };

export const hubModules: HubModule[] = [
  { slug: "observatorio", label: "Observatório", short: "Obs", n: "01", tone: "Green", group: "modulos" },
  { slug: "conexoes", label: "Conexões", short: "Conex", n: "02", tone: "Blue", group: "modulos" },
  { slug: "agora", label: "Ágora", short: "Ágora", n: "03", tone: "Saffron", group: "modulos" },
  { slug: "biblioteca", label: "Biblioteca", short: "Biblio", n: "04", tone: "Yellow", group: "modulos" },
  { slug: "simposios", label: "Simpósios", short: "Simp", n: "05", tone: "Red", group: "modulos" },
  { slug: "calculadora", label: "Calculadora", short: "Calc", n: "", tone: "Yellow", group: "ferramentas" },
  { slug: "radar", label: "Radar regulatório", short: "Radar", n: "", tone: "Blue", group: "ferramentas" },
];
