"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { publicacoes } from "@/content/publicacoes";
import { libraryDocs } from "@/lib/hub/library";
import { norms } from "@/lib/hub/radar";
import { useSession } from "@/lib/demo/session";

/**
 * "Banco" do back-office em modo DEMONSTRAÇÃO. Guarda no navegador o que o Supabase vai guardar
 * nas tabelas articles, article_versions, sources, import_rows, events, library_items, regs e audit_log.
 * Toda ação passa por `act()`, que grava a auditoria (equivale a chamar log_action()).
 * Regras que o banco vai impor (constraints e funções) estão espelhadas aqui, com o mesmo nome.
 */

// ---------- tipos ----------
export type ArticleStatus = "rascunho" | "revisao" | "agendado" | "publicado";
export type ArticleType = "artigo" | "whitepaper" | "boletim" | "radar" | "relatorio" | "noticia";
export type Block =
  | { id: string; kind: "h2" | "h3" | "p" | "quote"; text: string }
  /** src: imagem já redimensionada no navegador (data URL). No Supabase vai para o Storage (bucket "media"). */
  | { id: string; kind: "image"; file: string; alt: string; src?: string; caption?: string; size?: string };
export type ArticleVersion = { v: number; at: string; by: string; note: string; title: string; summary: string; blocks: Block[] };
export type Article = {
  id: string;
  slug: string;
  title: string;
  type: ArticleType;
  author: string;
  langs: { pt: "completo" | "traduzir"; en: "completo" | "traduzir" | "nao"; es: "completo" | "traduzir" | "nao" };
  updated: string;
  status: ArticleStatus;
  scheduledFor?: string;
  reviewer?: string;
  summary: string;
  countries: string[];
  themes: string[];
  sourcesCited: boolean;
  blocks: Block[];
  versions: ArticleVersion[];
};

export type SourceMethod = "API" | "CSV" | "MANUAL" | "COOPERATIVA";
export type LicenseStatus = "ok" | "a_confirmar";
export type SourceRun = { at: string; rows: number; result: "ok" | "erro"; stage: "staging" | "publicado" | "repetiu"; note?: string };
export type Source = {
  id: string;
  series: string;
  provider: string;
  method: SourceMethod;
  freq: string;
  lastRun: string;
  license: string;
  licenseStatus: LicenseStatus;
  status: "ok" | "erro" | "revisar" | "aguardando" | "desativada";
  statusNote?: string;
  citation: string;
  url?: string;
  runs: SourceRun[];
};

export type EventStatus = "rascunho" | "agendada" | "publicado";
export type AdminEvent = {
  id: string;
  title: string;
  kind: "Evento" | "Sala Ágora" | "Simpósio" | "Fórum online";
  date: string;
  enrolled: number | null;
  stream: string;
  captions: boolean;
  libras: boolean;
  recording: boolean;
  status: EventStatus;
};

export type LibStatus = "publicado" | "rascunho" | "bloqueado" | "revisao";
export type LibItem = {
  id: string;
  title: string;
  type: "Artigo" | "Tese" | "Relatório" | "Case" | "Whitepaper" | "Livro";
  country: string;
  pdf: string;
  license: string;
  status: LibStatus;
  statusNote?: string;
  suggestedBy?: string;
  link?: string;
};

export type RegItem = { id: string; title: string; law: string; country: string; theme: string; status: string; what: string; url: string; reviewed: boolean; revisedAt: string | null; published: boolean };

export type UserRole = "membro" | "pesquisador" | "editor" | "admin";
export type AdminUser = {
  id: string;
  name: string;
  org: string;
  role: UserRole;
  login: string;
  verification: "ok" | "orcid_pendente" | "suspensa" | "convite";
  orcid?: string;
  area?: string;
  requestedAt?: string;
  email: string;
  suspendedUntil?: string;
};
export type Report = { id: string; title: string; origin: string; received: string; status: "aberta" | "analise" | "resolvida"; excerpt: string; reason: string; reporters: number; rule: string; authorId: string; decision?: string };
export type PrivacyRequest = { id: string; holder: string; type: string; received: string; status: "aberto" | "andamento" | "concluido" | "recusado"; reply?: string; exported?: boolean };
export type Incident = { id: string; detected: string; confirmed: string; what: string; data: string[]; holders: number; risk: boolean; deadline?: string; measures: string; at: string };

export type AuditEntry = { id: string; at: string; who: string; role: string; action: string; target: string; detail?: string };

export type ImportDraft = {
  file: string;
  sourceId: string;
  rows: number;
  cols: string[];
  mapping: Record<string, string>;
  dropped: string[];
  invalid: number;
  preview: { label: string; value: number }[];
  illustrative: boolean;
  note: string;
  /** linhas do arquivo (até 5.000) para recalcular a prévia ao remapear; no Supabase ficam em import_rows */
  data: string[][];
};

type DB = {
  articles: Article[];
  sources: Source[];
  events: AdminEvent[];
  library: LibItem[];
  regs: RegItem[];
  audit: AuditEntry[];
  imp: ImportDraft | null;
  importVersion: number;
  users: AdminUser[];
  reports: Report[];
  requests: PrivacyRequest[];
  incidents: Incident[];
};

// ---------- sementes (o que já está no site) ----------
const now = () => new Date().toISOString();
const uid = () => Math.random().toString(36).slice(2, 10);

export function slugify(t: string) {
  return t
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

const typeFromPub: Record<string, ArticleType> = { whitepaper: "whitepaper", boletim: "boletim", relatorio: "relatorio", radar: "radar", indice: "relatorio", case: "artigo", artigo: "artigo" };

function seedArticles(): Article[] {
  const fromSite = publicacoes.map<Article>((p, i) => {
    const blocks: Block[] = p.sections.flatMap((s) => [
      { id: uid(), kind: "h2" as const, text: s.title },
      ...s.paragraphs.map((t) => ({ id: uid(), kind: "p" as const, text: t })),
    ]);
    if (p.slug === "gargalos-da-dolarizacao") blocks.splice(2, 0, { id: uid(), kind: "image", file: "grafico-custos.png", alt: "" });
    const status: ArticleStatus = p.slug === "gargalos-da-dolarizacao" ? "revisao" : p.slug === "estado-dos-games-sul-global-2028" ? "rascunho" : "publicado";
    const base = { title: p.title, summary: p.lead, blocks };
    return {
      id: p.slug,
      slug: p.slug,
      title: p.title,
      type: typeFromPub[p.type] ?? "artigo",
      author: p.author,
      langs: { pt: "completo", en: p.langs.includes("EN") ? "completo" : "traduzir", es: "traduzir" },
      updated: `2026-12-${String(10 - (i % 8)).padStart(2, "0")}T10:00:00.000Z`,
      status,
      reviewer: status === "revisao" ? "Conselho Científico" : undefined,
      summary: p.lead.slice(0, 160),
      countries: p.countries,
      themes: [p.tag],
      sourcesCited: true,
      blocks,
      versions: [
        { v: 1, at: "2026-12-02T14:00:00.000Z", by: "Editora", note: "primeira versão", ...base },
        { v: 2, at: "2026-12-06T18:40:00.000Z", by: "Conselho", note: "revisão do Conselho", ...base },
      ],
    };
  });
  return fromSite;
}

const seedSources: Source[] = [
  { id: "bcb", series: "Câmbio BRL/USD (PTAX)", provider: "Banco Central · API Olinda", method: "API", freq: "Diária", lastRun: "hoje 06:00", license: "Pública", licenseStatus: "ok", status: "ok", citation: "Banco Central do Brasil, PTAX (API Olinda)", url: "https://olinda.bcb.gov.br/olinda/servico/PTAX/versao/v1/odata/", runs: [{ at: "2026-12-14T06:00:00Z", rows: 1, result: "ok", stage: "publicado" }] },
  { id: "worldbank", series: "PIB, usuários de internet", provider: "Banco Mundial · API v2", method: "API", freq: "Trimestral", lastRun: "07/12", license: "CC BY 4.0", licenseStatus: "ok", status: "ok", citation: "World Bank, World Development Indicators", url: "https://api.worldbank.org/v2/", runs: [{ at: "2026-12-07T09:15:00Z", rows: 12, result: "ok", stage: "staging" }, { at: "2026-09-07T09:15:00Z", rows: 0, result: "erro", stage: "repetiu", note: "falhou (timeout)" }, { at: "2026-09-07T09:25:00Z", rows: 12, result: "ok", stage: "publicado" }] },
  { id: "comex", series: "Exportação de serviços", provider: "MDIC · API Comex Stat", method: "API", freq: "Mensal", lastRun: "05/12", license: "Pública", licenseStatus: "ok", status: "ok", citation: "MDIC, Comex Stat", url: "https://api-comexstat.mdic.gov.br/", runs: [{ at: "2026-12-05T08:00:00Z", rows: 24, result: "ok", stage: "publicado" }] },
  { id: "ibge", series: "População e renda (BR)", provider: "IBGE · API SIDRA", method: "API", freq: "Anual", lastRun: "28/11", license: "Pública", licenseStatus: "ok", status: "ok", citation: "IBGE, SIDRA", url: "https://apisidra.ibge.gov.br/", runs: [{ at: "2026-11-28T08:00:00Z", rows: 27, result: "ok", stage: "publicado" }] },
  { id: "steam", series: "Jogos BR na Steam (catálogo)", provider: "Steam Web API", method: "API", freq: "Semanal", lastRun: "02/12", license: "Termos Steam", licenseStatus: "ok", status: "erro", statusNote: "Erro 429", citation: "Valve, Steam Web API", url: "https://api.steampowered.com/", runs: [{ at: "2026-12-09T03:00:00Z", rows: 0, result: "erro", stage: "repetiu", note: "limite de requisições (429)" }, { at: "2026-12-02T03:00:00Z", rows: 340, result: "ok", stage: "publicado" }] },
  { id: "newzoo", series: "Mercado global e regional", provider: "Newzoo · relatório 2026", method: "MANUAL", freq: "Anual", lastRun: "26/08", license: "Só citação", licenseStatus: "ok", status: "ok", citation: "Newzoo, Global Games Market Report 2026 (números públicos)", runs: [{ at: "2026-08-26T12:00:00Z", rows: 6, result: "ok", stage: "publicado" }] },
  { id: "abragames", series: "Estúdios BR", provider: "Abragames · pesquisa 2026", method: "CSV", freq: "Bienal", lastRun: "27/11", license: "Liberada pelo autor (10/12/2026)", licenseStatus: "ok", status: "revisar", citation: "Abragames, Pesquisa da Indústria Brasileira de Games", runs: [{ at: "2026-11-27T15:00:00Z", rows: 1672, result: "ok", stage: "staging" }] },
  { id: "coop", series: "Custos e receitas de estúdios", provider: "Cooperativa de Dados", method: "COOPERATIVA", freq: "Contínua", lastRun: "—", license: "Própria (agregada)", licenseStatus: "a_confirmar", status: "aguardando", statusNote: "Aguardando termo de adesão", citation: "InBEGG, Cooperativa de Dados (agregados de 5+ estúdios)", runs: [] },
];

const seedEvents: AdminEvent[] = [
  { id: "gamescom", title: "Gamescom Latam · apresentação InBEGG", kind: "Evento", date: "22–25/04/2027", enrolled: null, stream: "Presencial", captions: true, libras: true, recording: true, status: "publicado" },
  { id: "sala-gamif", title: "Gamificação em políticas públicas", kind: "Sala Ágora", date: "18/02/2027 19:00", enrolled: 64, stream: "Online + legenda", captions: true, libras: false, recording: true, status: "agendada" },
  { id: "sala-loot", title: "Regulação de loot boxes: Brasil e Índia", kind: "Sala Ágora", date: "02/03/2027 18:30", enrolled: 31, stream: "Online + legenda", captions: true, libras: false, recording: true, status: "agendada" },
  { id: "lancamento", title: "Lançamento do Observatório e Índice v1", kind: "Evento", date: "2027", enrolled: null, stream: "Híbrido", captions: false, libras: false, recording: false, status: "rascunho" },
  { id: "cupula", title: "1ª Cúpula Anual do Sul Global", kind: "Evento", date: "2029", enrolled: null, stream: "Presencial", captions: false, libras: false, recording: false, status: "rascunho" },
];

const libType: Record<string, LibItem["type"]> = { artigo: "Artigo", livro: "Livro", relatorio: "Relatório", case: "Case", tese: "Tese" };
function seedLibrary(): LibItem[] {
  const site = libraryDocs.slice(0, 6).map<LibItem>((d) => ({
    id: d.id,
    title: d.title,
    type: libType[d.type] ?? "Artigo",
    country: d.country ?? "—",
    pdf: "Link externo",
    license: "Editora",
    status: "publicado",
  }));
  return [
    ...site,
    { id: "dolarizacao-wp", title: "Dolarização e rotas de publishing", type: "Whitepaper", country: "BR", pdf: "Sim (tags)", license: "CC BY 4.0", status: "rascunho" },
    { id: "case-recife", title: "Case: estúdio de Recife na África do Sul", type: "Case", country: "BR · ZA", pdf: "Não", license: "A confirmar", status: "bloqueado", statusNote: "sem tags" },
    { id: "sug-ufrgs", title: "Sugestão de membro · tese UFRGS", type: "Tese", country: "BR", pdf: "Verificar", license: "CC BY-NC", status: "revisao", suggestedBy: "Ana Ribeiro · membro", link: "https://lume.ufrgs.br/" },
  ];
}

function seedRegs(): RegItem[] {
  const list = Object.values(norms).map<RegItem>((n) => ({
    id: n.id,
    title: n.title,
    law: n.law ?? n.title,
    country: n.country,
    theme: n.theme,
    status: n.status,
    what: n.what,
    url: n.source?.url ?? "",
    reviewed: true,
    revisedAt: "2026-12-10",
    published: true,
  }));
  return list;
}

function seed(): DB {
  return {
    articles: seedArticles(),
    sources: seedSources,
    events: seedEvents,
    library: seedLibrary(),
    regs: seedRegs(),
    audit: [
      { id: uid(), at: "2026-12-14T10:42:00Z", who: "Eder Bronson", role: "admin", action: "Publicou matéria", target: "Radar: ECA Digital" },
      { id: uid(), at: "2026-12-14T09:15:00Z", who: "Sistema", role: "cron", action: "Sincronização concluída", target: "Banco Mundial · API v2", detail: "12 linhas para revisão" },
      { id: uid(), at: "2026-12-14T08:03:00Z", who: "Sistema", role: "auth", action: "Novo membro", target: "Estúdio Mandacaru" },
      { id: uid(), at: "2026-12-13T16:20:00Z", who: "Eder Bronson", role: "admin", action: "Agendou sala", target: "Gamificação em políticas públicas" },
      { id: uid(), at: "2026-12-13T11:05:00Z", who: "Eder Bronson", role: "admin", action: "Entregou exportação LGPD", target: "Pedido #12" },
    ],
    imp: null,
    importVersion: 3,
    users: [
      { id: "eder", name: "Eder Bronson", org: "InBEGG", role: "admin", login: "E-mail + 2FA", verification: "ok", email: "eder@inbe.gg" },
      { id: "ana", name: "Ana Ribeiro", org: "Estúdio Mandacaru", role: "membro", login: "Google", verification: "ok", email: "ana@exemplo.com" },
      { id: "rafael", name: "Rafael Moura", org: "UFRGS", role: "membro", login: "LinkedIn", verification: "orcid_pendente", orcid: "0000-0002-1825-0097", area: "Economia da cultura", requestedAt: "2026-12-12T10:00:00Z", email: "r.moura@exemplo.com" },
      { id: "priya", name: "Priya Nair", org: "Lótus Tech Studio", role: "membro", login: "LinkedIn", verification: "ok", email: "p.nair@exemplo.com" },
      { id: "susp", name: "Conta suspensa", org: "—", role: "membro", login: "E-mail", verification: "suspensa", email: "suspensa@exemplo.com", suspendedUntil: "2026-12-20" },
    ],
    reports: [
      { id: "128", title: "Mensagem com ofensa em debate", origin: "Ágora · tópico 34", received: "2026-12-14T09:12:00Z", status: "aberta", excerpt: "[trecho ocultado até a análise]", reason: "discurso ofensivo", reporters: 2, rule: "Regras da Ágora, item 2", authorId: "susp" },
      { id: "127", title: "Perfil falso em Conexões", origin: "Conexões", received: "2026-12-13T15:00:00Z", status: "analise", excerpt: "Perfil com nome de estúdio que não existe e fotos de banco de imagens.", reason: "perfil falso", reporters: 1, rule: "Termos de Uso, item 4", authorId: "susp" },
      { id: "126", title: "Spam em sala ao vivo", origin: "Ágora · sala 01", received: "2026-12-02T20:00:00Z", status: "resolvida", excerpt: "Links repetidos de venda.", reason: "spam", reporters: 5, rule: "Regras da Ágora, item 4", authorId: "susp", decision: "Ocultado e autor avisado" },
    ],
    requests: [
      { id: "041", holder: "r.moura@…", type: "Acesso e cópia", received: "2026-12-04", status: "aberto" },
      { id: "040", holder: "a.ribeiro@…", type: "Correção", received: "2026-11-28", status: "concluido" },
      { id: "039", holder: "p.nair@…", type: "Revogação de consentimento", received: "2026-11-20", status: "concluido" },
      { id: "038", holder: "conta excluída", type: "Eliminação", received: "2026-11-12", status: "concluido" },
    ],
    incidents: [],
  };
}

/** Prazo LGPD (art. 19, II): 15 dias corridos a partir do recebimento. */
export function lgpdDeadline(received: string) {
  const d = new Date(`${received}T12:00:00-03:00`);
  d.setDate(d.getDate() + 15);
  return d;
}
export function daysLeft(d: Date, today = new Date()) {
  return Math.ceil((d.getTime() - today.getTime()) / 86_400_000);
}
/** Res. CD/ANPD 15/2024: 3 dias úteis a partir da ciência (sem contar sábado e domingo). */
export function addBusinessDays(start: Date, n: number) {
  const d = new Date(start);
  let left = n;
  while (left > 0) {
    d.setDate(d.getDate() + 1);
    const w = d.getDay();
    if (w !== 0 && w !== 6) left--;
  }
  return d;
}

// ---------- contexto ----------
const KEY = "inbegg-demo-admin-v1";

type Ctx = {
  db: DB;
  ready: boolean;
  /** aplica uma mudança e grava a auditoria (log_action) */
  act: (action: string, target: string, mutate: (d: DB) => DB, detail?: string) => void;
  /** mudança de rascunho sem auditoria (ex.: digitar uma nota) */
  patch: (mutate: (d: DB) => DB) => void;
  reset: () => void;
  /** o navegador recusou salvar (cota cheia): avisa para não perder trabalho */
  storageFull: boolean;
};
const AdminCtx = createContext<Ctx | null>(null);

export function AdminStoreProvider({ children }: { children: React.ReactNode }) {
  const [db, setDb] = useState<DB>(seed);
  const [ready, setReady] = useState(false);
  const [storageFull, setStorageFull] = useState(false);
  const { user, role } = useSession();

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setDb({ ...seed(), ...(JSON.parse(raw) as Partial<DB>) });
    } catch {
      /* segue com as sementes */
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(db));
      setStorageFull(false);
    } catch {
      // cota do navegador cheia (imagens grandes) ou navegação privada
      setStorageFull(true);
    }
  }, [db, ready]);

  const act = useCallback<Ctx["act"]>(
    (action, target, mutate, detail) => {
      setDb((d) => {
        const next = mutate(d);
        const entry: AuditEntry = { id: uid(), at: now(), who: user.name, role, action, target, detail };
        return { ...next, audit: [entry, ...next.audit].slice(0, 300) };
      });
    },
    [user.name, role],
  );

  const patch = useCallback((mutate: (d: DB) => DB) => setDb(mutate), []);
  const reset = useCallback(() => setDb(seed()), []);
  const value = useMemo(() => ({ db, ready, act, patch, reset, storageFull }), [db, ready, act, patch, reset, storageFull]);
  return <AdminCtx.Provider value={value}>{children}</AdminCtx.Provider>;
}

export function useAdmin() {
  const c = useContext(AdminCtx);
  if (!c) throw new Error("useAdmin fora do AdminStoreProvider");
  return c;
}

export const newId = uid;
export const nowISO = now;

// ---------- regras (espelho das constraints do banco) ----------
export type A11yCheck = { id: string; label: string; ok: boolean; detail: string; optional?: boolean };

/** publish_requires_a11y: imagens com alt, títulos em ordem, links descritivos e fontes citadas. */
export function articleChecklist(a: Article): A11yCheck[] {
  const imgs = a.blocks.filter((b) => b.kind === "image") as Extract<Block, { kind: "image" }>[];
  const withAlt = imgs.filter((b) => b.alt.trim().length >= 5).length;
  let order = true;
  let seenH2 = false;
  for (const b of a.blocks) {
    if (b.kind === "h2") seenH2 = true;
    if (b.kind === "h3" && !seenH2) order = false;
  }
  const texts = a.blocks.filter((b) => b.kind !== "image").map((b) => (b as { text: string }).text);
  const links = texts.flatMap((t) => [...t.matchAll(/\[([^\]]+)\]\(([^)]+)\)/g)].map((m) => m[1]!));
  const badLinks = links.filter((l) => /^(clique aqui|aqui|leia mais|link|saiba mais)$/i.test(l.trim()));
  return [
    { id: "alt", label: "Imagens com texto alternativo", ok: withAlt === imgs.length, detail: `${withAlt} de ${imgs.length}` },
    { id: "order", label: "Títulos em ordem (H2, H3)", ok: order, detail: "Estrutura" },
    { id: "links", label: "Links com texto descritivo", ok: badLinks.length === 0, detail: `${links.length} ${links.length === 1 ? "link" : "links"}` },
    { id: "sources", label: "Fontes citadas para todo número", ok: a.sourcesCited, detail: a.sourcesCited ? "Confirmado" : "Confirme no editor" },
    { id: "en", label: "Versão em inglês", ok: a.langs.en === "completo", detail: "Opcional", optional: true },
  ];
}
export function canPublish(a: Article) {
  return articleChecklist(a).every((c) => c.ok || c.optional);
}

/** publish_import(): recusa com licença não confirmada ou linha pendente. */
export function importBlockers(d: DB): string[] {
  if (!d.imp) return ["Nenhum arquivo em revisão."];
  const src = d.sources.find((s) => s.id === d.imp!.sourceId);
  const out: string[] = [];
  if (!src || src.licenseStatus !== "ok") out.push(`A licença de ${src?.provider ?? "a fonte"} ainda não foi confirmada. Confirme em Fontes e séries para liberar.`);
  return out;
}

export const statusLabel: Record<ArticleStatus, string> = { rascunho: "Rascunho", revisao: "Em revisão", agendado: "Agendado", publicado: "Publicado" };
export const typeLabel: Record<ArticleType, string> = { artigo: "Artigo", whitepaper: "Whitepaper", boletim: "Boletim", radar: "Radar", relatorio: "Relatório", noticia: "Notícia" };

export function fmtDate(iso: string) {
  const d = new Date(iso);
  return d.toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo" });
}
export function fmtDateTime(iso: string) {
  const d = new Date(iso);
  return d.toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
}
