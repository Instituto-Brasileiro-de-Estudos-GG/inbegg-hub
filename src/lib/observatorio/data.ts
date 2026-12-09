// Dados do Observatório enquanto o Supabase não está ligado (etapa 2).
// O formato espelha as tabelas data_sources e series (supabase/migrations/…_init.sql),
// para trocar por consultas sem mudar os componentes.
//
// Regras (CLAUDE.md §2):
// - série sem fonte não vai ao ar;
// - fonte com license_status diferente de "ok" não publica (o card mostra o estado "aguardando licença");
// - dado de demonstração tem illustrative = true e mostra o selo "DADO ILUSTRATIVO".

export type LicenseStatus = "ok" | "a_confirmar" | "bloqueada";

export type DataSource = {
  id: string;
  name: string;
  license: string;
  license_status: LicenseStatus;
  citation: string;
  url?: string;
};

export const sources: Record<string, DataSource> = {
  newzoo: {
    id: "newzoo",
    name: "Newzoo",
    license: "Citação de número público, com link e data",
    license_status: "ok",
    citation: "Newzoo, Global Games Market Report 2026 (números públicos)",
    url: "https://newzoo.com/",
  },
  abragames: {
    id: "abragames",
    name: "Abragames",
    license: "Pesquisa setorial",
    // Pendência do autor (CLAUDE.md): licença dos dados Abragames ainda não confirmada.
    license_status: "a_confirmar",
    citation: "Abragames, Pesquisa da Indústria Brasileira de Games",
  },
  worldbank: {
    id: "worldbank",
    name: "Banco Mundial",
    license: "CC BY 4.0",
    license_status: "ok",
    citation: "World Bank Open Data (API v2), CC BY 4.0",
    url: "https://data.worldbank.org/",
  },
  inbegg: {
    id: "inbegg",
    name: "InBEGG",
    license: "Protótipo",
    license_status: "ok",
    citation: "InBEGG, protótipo do Observatório",
  },
};

export function isPublishable(s: DataSource) {
  return s.license_status === "ok";
}

export type Kpi = {
  id: string;
  label: string;
  value: string;
  sub: string;
  trend?: "up";
  source: keyof typeof sources;
  illustrative: boolean;
};

export const kpis: Kpi[] = [
  { id: "mercado", label: "Mercado global · 2026", value: "US$ 213,9 bi", sub: "6,1% a/a", trend: "up", source: "newzoo", illustrative: false },
  { id: "china-eua", label: "China + EUA", value: "52%", sub: "dos gastos globais", source: "newzoo", illustrative: false },
  { id: "estudios", label: "Estúdios BR", value: "~1.680", sub: "61% vs 2024", trend: "up", source: "abragames", illustrative: false },
  { id: "azul", label: "Receita externa no azul", value: "25% vs 7%", sub: "exterior vs só Brasil", source: "abragames", illustrative: false },
];

export type Corridor = {
  code: string; // aeroporto de referência, como no Figma
  country: string;
  iso2: string;
  corridor: string;
  note: string;
  tone: "Green" | "Yellow" | "Red" | "Saffron" | "Blue";
  x: number; // posição no mapa (coordenadas do painel 650 × 380)
  y: number;
  source: keyof typeof sources;
};

// Recorte BRICS+ do SPEC §1. Ainda sem números publicados: a tabela mostra "—".
export const origin = { code: "BSB", country: "Brasil", x: 110, y: 210 };
export const corridors: Corridor[] = [
  { code: "JNB", country: "África do Sul", iso2: "ZA", corridor: "Africano", note: "Corredor africano", tone: "Yellow", x: 322, y: 352, source: "worldbank" },
  { code: "DXB", country: "Emirados Árabes Unidos", iso2: "AE", corridor: "Oriente Médio", note: "Corredor do Oriente Médio", tone: "Saffron", x: 412, y: 192, source: "worldbank" },
  { code: "DEL", country: "Índia", iso2: "IN", corridor: "Asiático", note: "Corredor asiático · 2028", tone: "Saffron", x: 492, y: 262, source: "newzoo" },
  { code: "PEK", country: "China", iso2: "CN", corridor: "Asiático", note: "Corredor asiático · 2028", tone: "Red", x: 562, y: 152, source: "newzoo" },
  { code: "CGK", country: "Indonésia", iso2: "ID", corridor: "Sudeste Asiático", note: "Corredor do Sudeste Asiático", tone: "Green", x: 567, y: 342, source: "newzoo" },
];

export type Group = "brics" | "sul" | "norte";
export const groups: { id: Group; label: string }[] = [
  { id: "brics", label: "BRICS+" },
  { id: "sul", label: "Sul Global" },
  { id: "norte", label: "Norte Global" },
];

// Comparação de mercados: protótipo do Figma, marcado como ilustrativo (índice 0–100, sem unidade monetária).
export const marketComparison = {
  title: "Comparação de mercados · receita 2025",
  illustrative: true,
  unit: "índice ilustrativo (0–100)",
  rows: [
    { iso2: "CN", name: "China", value: 96, tone: "Red", groups: ["brics", "sul"] as Group[] },
    { iso2: "US", name: "Estados Unidos", value: 93, tone: "Ink", groups: ["norte"] as Group[] },
    { iso2: "IN", name: "Índia", value: 23, tone: "Saffron", groups: ["brics", "sul"] as Group[] },
    { iso2: "BR", name: "Brasil", value: 19, tone: "Green", groups: ["brics", "sul"] as Group[] },
    { iso2: "ID", name: "Indonésia", value: 15, tone: "Green", groups: ["brics", "sul"] as Group[] },
    { iso2: "ZA", name: "África do Sul", value: 6, tone: "Yellow", groups: ["brics", "sul"] as Group[] },
  ],
};

export type RadarStatus = "em_vigor" | "exigida" | "monitorar" | "em_estudo";
export const radarStatusLabel: Record<RadarStatus, string> = {
  em_vigor: "Em vigor",
  exigida: "Exigida",
  monitorar: "Monitorar",
  em_estudo: "Em estudo",
};
export const radar: { iso2: string; title: string; summary: string; status: RadarStatus }[] = [
  { iso2: "BR", title: "ECA Digital", summary: "Loot boxes vedadas para crianças e adolescentes", status: "em_vigor" },
  { iso2: "BR", title: "Marco Legal dos Games", summary: "Lei 14.852/2024 · acesso a fomento", status: "em_vigor" },
  { iso2: "CN", title: "Licença de publicação", summary: "Aprovação prévia para lançar jogos", status: "exigida" },
  { iso2: "IN", title: "Bloqueio de aplicativos", summary: "Apps chineses barrados desde 2020", status: "monitorar" },
  { iso2: "ZA", title: "Classificação etária", summary: "Regras em mapeamento pelo InBEGG", status: "em_estudo" },
];

export const library = [
  { title: "Plataformização da produção cultural", authors: "Nieborg & Poell" },
  { title: "Soberania digital: noções e usos", authors: "Couture & Toupin" },
];

// Ágora: não há salas reais antes do Supabase; o card do Figma entra como ilustrativo.
export const agoraLive = { title: "Soberania digital e meios de pagamento locais", illustrative: true };
