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
    // Liberada pelo autor em 10/12/2026 para publicação no Hub.
    license_status: "ok",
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
  { id: "estudios", label: "Estúdios BR", value: "~1.680", sub: "nova metodologia", trend: "up", source: "abragames", illustrative: false },
  { id: "azul", label: "Receita externa no azul", value: "25% vs 7%", sub: "exterior vs só Brasil", source: "abragames", illustrative: false },
];

export type CorridorStatus = "prioritario" | "missao_2028" | "pesquisa";
export const corridorStatusLabel: Record<CorridorStatus, string> = {
  prioritario: "Corredor prioritário",
  missao_2028: "Missões a partir de 2028",
  pesquisa: "Só pesquisa",
};

export type Corridor = {
  code: string; // aeroporto de referência, como no Figma
  city: string;
  country: string;
  iso2: string;
  corridor: string;
  note: string;
  /** Por que o corredor foi escolhido (TCC, seção "Corredores prioritários"). */
  why: string;
  status: CorridorStatus;
  tone: "Green" | "Yellow" | "Red" | "Saffron" | "Blue" | "Muted";
  /** Letra do país no mapa pontilhado (worldDots.ts). */
  dot: string;
  lon: number;
  lat: number;
  source: keyof typeof sources;
};

// Recorte BRICS+ do SPEC §1. Ainda sem números publicados: a tabela mostra "—".
export const origin = { code: "BSB", city: "Brasília", country: "Brasil", dot: "B", lon: -47.9, lat: -15.8 };
export const corridors: Corridor[] = [
  {
    code: "JNB", city: "Joanesburgo", country: "África do Sul", iso2: "ZA", corridor: "Africano", note: "Corredor africano",
    why: "No bloco desde 2011, porta de entrada para o mercado africano e parceira do Brasil na cooperação Sul-Sul.",
    status: "prioritario", tone: "Yellow", dot: "Z", lon: 28.0, lat: -26.2, source: "worldbank",
  },
  {
    code: "DXB", city: "Dubai", country: "Emirados Árabes Unidos", iso2: "AE", corridor: "Oriente Médio", note: "Corredor do Oriente Médio",
    why: "Polo regional de investimento e de eventos de games, com potencial para financiamento e coprodução.",
    status: "prioritario", tone: "Saffron", dot: "E", lon: 55.3, lat: 25.2, source: "worldbank",
  },
  {
    code: "DEL", city: "Nova Délhi", country: "Índia", iso2: "IN", corridor: "Asiático", note: "Corredor asiático · 2028",
    why: "Um dos maiores mercados emergentes, puxado pelo mobile. Exige mais preparo regulatório e comercial.",
    status: "missao_2028", tone: "Saffron", dot: "I", lon: 77.2, lat: 28.6, source: "newzoo",
  },
  {
    code: "PEK", city: "Pequim", country: "China", iso2: "CN", corridor: "Asiático", note: "Corredor asiático · 2028",
    why: "Cadeia completa de desenvolvimento, publicação e distribuição. Publicar exige licença prévia.",
    status: "missao_2028", tone: "Red", dot: "C", lon: 116.4, lat: 39.9, source: "newzoo",
  },
  {
    code: "CGK", city: "Jacarta", country: "Indonésia", iso2: "ID", corridor: "Sudeste Asiático", note: "Corredor do Sudeste Asiático",
    why: "Mais de 150 milhões de jogadores, a maioria no mobile. Mercado grande e indústria pequena, como o Brasil.",
    status: "prioritario", tone: "Green", dot: "D", lon: 106.8, lat: -6.2, source: "newzoo",
  },
];
/** A Rússia aparece no mapa só como contexto: pesquisa, sem rotas operacionais (sanções). Fora dos filtros. */
export const researchOnly: Corridor = {
  code: "SVO", city: "Moscou", country: "Rússia", iso2: "RU", corridor: "—", note: "Só pesquisa, sem rotas operacionais",
  why: "Entra só como objeto de pesquisa: as sanções limitam meios de pagamento e plataformas.",
  status: "pesquisa", tone: "Muted", dot: "R", lon: 37.6, lat: 55.75, source: "inbegg",
};

export type Group = "brics" | "sul" | "norte";
export const groups: { id: Group; label: string }[] = [
  { id: "brics", label: "BRICS+" },
  { id: "sul", label: "Sul Global" },
  { id: "norte", label: "Norte Global" },
];

/** Países do recorte (SPEC §1: BRICS+; a Rússia entra só como objeto de pesquisa, fora do painel). */
export type Country = { iso2: string; name: string; tone: string; groups: Group[] };
export const countries: Country[] = [
  { iso2: "BR", name: "Brasil", tone: "Green", groups: ["brics", "sul"] },
  { iso2: "CN", name: "China", tone: "Red", groups: ["brics", "sul"] },
  { iso2: "IN", name: "Índia", tone: "Saffron", groups: ["brics", "sul"] },
  { iso2: "ID", name: "Indonésia", tone: "Green", groups: ["brics", "sul"] },
  { iso2: "ZA", name: "África do Sul", tone: "Yellow", groups: ["brics", "sul"] },
  { iso2: "AE", name: "Emirados Árabes Unidos", tone: "Saffron", groups: ["brics", "sul"] },
  { iso2: "US", name: "Estados Unidos", tone: "Ink", groups: ["norte"] },
];

export const years = [2024, 2025, 2026] as const;
export type Year = (typeof years)[number];
/** Ano dos indicadores publicados (KPIs). Outros anos mostram o estado sem dado. */
export const kpiYear: Year = 2026;

/**
 * Indicadores da comparação. TODOS ilustrativos (protótipo do Figma: "valores ilustrativos"):
 * índice 0–100 sem unidade monetária, até a carga real do pipeline (SPEC §7).
 */
export type IndicatorId = "receita" | "jogadores" | "estudios" | "mobile";
export const indicators: { id: IndicatorId; label: string; short: string }[] = [
  { id: "receita", label: "Receita de games", short: "Receita" },
  { id: "jogadores", label: "Jogadores", short: "Jogadores" },
  { id: "estudios", label: "Estúdios ativos", short: "Estúdios" },
  { id: "mobile", label: "Participação do mobile", short: "Mobile" },
];

// índice ilustrativo por indicador → país → [2024, 2025, 2026]
const I: Record<IndicatorId, Record<string, [number, number, number]>> = {
  receita: { CN: [94, 96, 97], US: [95, 93, 92], IN: [19, 23, 27], BR: [17, 19, 21], ID: [12, 15, 17], ZA: [5, 6, 6], AE: [7, 8, 9] },
  jogadores: { CN: [92, 93, 93], US: [48, 48, 47], IN: [78, 84, 88], BR: [41, 42, 43], ID: [44, 47, 50], ZA: [12, 13, 13], AE: [4, 4, 5] },
  estudios: { CN: [88, 90, 91], US: [96, 95, 95], IN: [34, 38, 42], BR: [22, 26, 30], ID: [14, 16, 19], ZA: [6, 7, 7], AE: [5, 6, 8] },
  mobile: { CN: [70, 72, 73], US: [45, 46, 47], IN: [88, 89, 90], BR: [62, 63, 64], ID: [84, 85, 86], ZA: [58, 60, 61], AE: [55, 57, 58] },
};
export function indicatorValue(ind: IndicatorId, iso2: string, year: Year): number | null {
  const row = I[ind][iso2];
  if (!row) return null;
  return row[years.indexOf(year)] ?? null;
}

export const marketComparison = {
  title: "Comparação de mercados",
  illustrative: true,
  unit: "índice ilustrativo (0–100)",
};

export type RadarStatus = "em_vigor" | "exigida" | "monitorar" | "em_estudo";
export const radarStatusLabel: Record<RadarStatus, string> = {
  em_vigor: "Em vigor",
  exigida: "Exigida",
  monitorar: "Monitorar",
  em_estudo: "Em estudo",
};
export const radar: { id: string; iso2: string; title: string; summary: string; status: RadarStatus }[] = [
  { id: "eca-digital", iso2: "BR", title: "ECA Digital", summary: "Loot boxes vedadas para crianças e adolescentes", status: "em_vigor" },
  { id: "marco-legal", iso2: "BR", title: "Marco Legal dos Games", summary: "Lei 14.852/2024 · acesso a fomento", status: "em_vigor" },
  { id: "cn-licenca", iso2: "CN", title: "Licença de publicação", summary: "Aprovação prévia para lançar jogos", status: "exigida" },
  { id: "in-proga", iso2: "IN", title: "Lei de jogos online", summary: "Jogos com dinheiro real proibidos desde mai 2026", status: "em_vigor" },
  { id: "id-classificacao", iso2: "ID", title: "IGRS obrigatório", summary: "Jogo sem classificação não circula desde jan 2026", status: "exigida" },
  { id: "ae-menores", iso2: "AE", title: "Segurança digital da criança", summary: "Verificação de idade em jogos online desde 2026", status: "monitorar" },
];

export const library = [
  { id: "nieborg-poell", title: "Plataformização da produção cultural", authors: "Nieborg & Poell" },
  { id: "couture-toupin", title: "Soberania digital: noções e usos", authors: "Couture & Toupin" },
];

// Ágora: não há salas reais antes do Supabase; o card do Figma entra como ilustrativo.
export const agoraLive = { title: "Soberania digital e meios de pagamento locais", illustrative: true };
