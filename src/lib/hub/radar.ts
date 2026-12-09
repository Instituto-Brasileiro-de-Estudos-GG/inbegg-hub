// Radar regulatório (Figma 18:10437 e P17 75:33556). Conteúdo informativo, não é parecer jurídico.

export type Theme = "classificacao" | "licenca" | "lootbox" | "menores" | "dados";
export const themes: { id: Theme; label: string }[] = [
  { id: "classificacao", label: "Classificação etária" },
  { id: "licenca", label: "Licença de publicação" },
  { id: "lootbox", label: "Loot boxes" },
  { id: "menores", label: "Proteção de menores" },
  { id: "dados", label: "Dados pessoais" },
];

export type CellTone = "ok" | "neutral" | "alert" | "warn" | "mapping";
export type Cell = { label: string; tone: CellTone; norm?: string };

const M: Cell = { label: "Em mapeamento", tone: "mapping" };
export const radarRows: { iso2: string; name: string; note?: string; cells: Record<Theme, Cell> }[] = [
  {
    iso2: "BR",
    name: "Brasil",
    cells: {
      classificacao: { label: "Vigente", tone: "ok" },
      licenca: { label: "Não exigida", tone: "neutral" },
      lootbox: { label: "Vedadas p/ menores", tone: "alert", norm: "eca-digital" },
      menores: { label: "Vigente", tone: "ok", norm: "eca-digital" },
      dados: { label: "Vigente", tone: "ok" },
    },
  },
  { iso2: "CN", name: "China", cells: { classificacao: M, licenca: { label: "Exigida", tone: "warn", norm: "cn-licenca" }, lootbox: M, menores: M, dados: M } },
  { iso2: "IN", name: "Índia", cells: { classificacao: M, licenca: M, lootbox: M, menores: M, dados: M } },
  { iso2: "ZA", name: "África do Sul", cells: { classificacao: M, licenca: M, lootbox: M, menores: M, dados: M } },
  { iso2: "AE", name: "Emirados", cells: { classificacao: M, licenca: M, lootbox: M, menores: M, dados: M } },
  { iso2: "ID", name: "Indonésia", cells: { classificacao: M, licenca: M, lootbox: M, menores: M, dados: M } },
  { iso2: "RU", name: "Rússia", note: "Só pesquisa", cells: { classificacao: M, licenca: M, lootbox: M, menores: M, dados: M } },
];

export type Norm = {
  id: string;
  country: string;
  status: string;
  title: string;
  law?: string;
  since?: string;
  theme: string;
  what: string;
  who?: string;
  history?: { label: string; when: string }[];
  source?: { label: string; url?: string };
};

export const norms: Record<string, Norm> = {
  "eca-digital": {
    id: "eca-digital",
    country: "Brasil",
    status: "Em vigor",
    title: "ECA Digital",
    law: "Lei nº 15.211/2025",
    since: "Março de 2026",
    theme: "Proteção de menores · loot boxes",
    what: "Veda caixas de recompensa em jogos direcionados a crianças e adolescentes ou de acesso provável por eles.",
    who: "Estúdios e publishers que distribuem no Brasil",
    history: [
      { label: "Sancionada", when: "17 set 2025" },
      { label: "Em vigor", when: "Mar 2026" },
      { label: "Regulamentação", when: "Decreto 12.880/2026" },
    ],
    source: { label: "Lei 15.211/2025, art. 20" },
  },
  "marco-legal": {
    id: "marco-legal",
    country: "Brasil",
    status: "Em vigor",
    title: "Marco Legal dos Games",
    law: "Lei nº 14.852/2024",
    theme: "Fomento",
    what: "Reconhece os jogos eletrônicos como setor e abre acesso a instrumentos de fomento.",
  },
  "cn-licenca": { id: "cn-licenca", country: "China", status: "Exigida", title: "Licença de publicação", theme: "Licença de publicação", what: "Aprovação prévia para lançar jogos." },
  "in-bloqueio": { id: "in-bloqueio", country: "Índia", status: "Monitorar", title: "Bloqueio de aplicativos", theme: "Distribuição", what: "Apps chineses barrados desde 2020." },
  "za-classificacao": { id: "za-classificacao", country: "África do Sul", status: "Em estudo", title: "Classificação etária", theme: "Classificação etária", what: "Regras em mapeamento pelo InBEGG." },
};
