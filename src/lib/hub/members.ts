// Conteúdo de DEMONSTRAÇÃO das telas de membro (Figma 18:8617, 18:8981, P05–P11, P23).
// Perfis, reuniões, salas e debates são exemplos do protótipo: a UI mostra o selo "DADO ILUSTRATIVO".
// Com o Supabase, vêm de profiles/connections/meetings/events/topics/posts com RLS.

export type Kind = "estudio" | "fundo" | "publisher" | "governo";
export const kindLabel: Record<Kind, string> = { estudio: "Estúdio", fundo: "Fundo", publisher: "Publisher", governo: "Governo" };

export type Profile = {
  id: string;
  initials: string;
  name: string;
  kind: Kind;
  city: string;
  iso2: string;
  tz: string;
  tone: string;
  match: number;
  corridor: string;
  tags: string[];
  about?: string;
  size?: string;
  langs?: string;
  corridors?: string;
  seeks?: string;
  offers?: string;
  why?: string;
};

export const profiles: Profile[] = [
  {
    id: "mandacaru",
    initials: "EM",
    name: "Estúdio Mandacaru",
    kind: "estudio",
    city: "Recife",
    iso2: "BR",
    tz: "America/Recife",
    tone: "Green",
    match: 92,
    corridor: "Corredor africano",
    tags: ["Coprodução", "Mobile", "IP própria"],
    about: "Estúdio independente de jogos mobile e PC. Busca coprodução e publishing no corredor africano.",
    size: "12 pessoas",
    langs: "PT · EN",
    corridors: "Africano · Sudeste Asiático",
    seeks: "Publisher regional, fundo seed",
    offers: "Port mobile, arte 2D, localização PT-BR",
    why: "Mesmo corredor de interesse, porte compatível e foco em IP própria.",
  },
  { id: "savana", initials: "SV", name: "Savana Ventures", kind: "fundo", city: "Joanesburgo", iso2: "ZA", tz: "Africa/Johannesburg", tone: "Yellow", match: 88, corridor: "Corredor africano", tags: ["Seed", "Games", "Sul–Sul"] },
  { id: "kopi", initials: "KP", name: "Kopi Interactive", kind: "estudio", city: "Jacarta", iso2: "ID", tz: "Asia/Jakarta", tone: "Red", match: 85, corridor: "Sudeste Asiático", tags: ["Port mobile", "Localização"] },
  { id: "dunes", initials: "DP", name: "Dunes Publishing", kind: "publisher", city: "Dubai", iso2: "AE", tz: "Asia/Dubai", tone: "Saffron", match: 81, corridor: "Oriente Médio", tags: ["Publishing", "PC/Console"] },
  { id: "fomento", initials: "AF", name: "Agência de Fomento", kind: "governo", city: "Brasília", iso2: "BR", tz: "America/Sao_Paulo", tone: "Blue", match: 77, corridor: "Institucional", tags: ["Editais", "Exportação"] },
  { id: "lotus", initials: "LT", name: "Lótus Tech Studio", kind: "estudio", city: "Bengaluru", iso2: "IN", tz: "Asia/Kolkata", tone: "Saffron", match: 74, corridor: "Corredor asiático", tags: ["Outsourcing", "Unity"] },
];

export type MeetingStatus = "confirmada" | "responder" | "pendente";
export type Meeting = { id: string; day: string; time: string; with: string; format: string; status: MeetingStatus; agenda?: string };

export const meetingDays = [
  { id: "2026-12-14", wd: "Seg", d: "14" },
  { id: "2026-12-15", wd: "Ter", d: "15" },
  { id: "2026-12-16", wd: "Qua", d: "16" },
  { id: "2026-12-17", wd: "Qui", d: "17" },
];

export const meetings: Meeting[] = [
  { id: "m1", day: "2026-12-14", time: "10:00", with: "mandacaru", format: "Online", status: "confirmada" },
  { id: "m2", day: "2026-12-14", time: "10:30", with: "kopi", format: "Proposta: online · aguarda você", status: "responder", agenda: "Port mobile e localização para o Sudeste Asiático" },
  { id: "m3", day: "2026-12-14", time: "11:00", with: "savana", format: "Presencial · local a combinar", status: "pendente" },
  { id: "m4", day: "2026-12-14", time: "14:00", with: "dunes", format: "Online", status: "confirmada" },
  { id: "m5", day: "2026-12-14", time: "14:30", with: "lotus", format: "Formato a combinar", status: "responder", agenda: "Outsourcing de arte para um título Unity" },
  { id: "m6", day: "2026-12-14", time: "15:00", with: "fomento", format: "Presencial · Brasília", status: "pendente" },
];

// ---------------- Ágora ----------------
export const liveRoom = {
  id: "soberania",
  label: "Ao vivo · Sala 01",
  elapsed: "48:12",
  title: "Soberania digital e meios de pagamento locais",
  lead: "Pix, UPI e o que muda para estúdios que vendem fora do eixo do dólar.",
  flags: [
    { iso2: "BR", tone: "Green" },
    { iso2: "IN", tone: "Saffron" },
    { iso2: "ZA", tone: "Yellow" },
    { iso2: "CN", tone: "Red" },
  ],
  meta: "4 palestrantes · sala aberta",
};

export const nextRooms = [
  { id: "gamificacao", date: "Qui 18 fev", time: "19:00 BRT", title: "Gamificação em políticas públicas", theme: "Políticas", tone: "Blue" },
  { id: "lootbox-br-in", date: "Ter 02 mar", time: "18:30 BRT", title: "Regulação de loot boxes: Brasil e Índia", theme: "Regulação", tone: "Red" },
  { id: "br-id", date: "Qui 11 mar", time: "19:00 BRT", title: "Coprodução Brasil–Indonésia: por onde começar", theme: "Coprodução", tone: "Green" },
  { id: "dolar", date: "Ter 23 mar", time: "18:00 BRT", title: "Dolarização dos custos de produção", theme: "Economia", tone: "Saffron" },
];

export const debates = [
  {
    id: "ip-vs-pagamentos",
    title: "O Índice de Soberania deve pesar mais a IP ou os pagamentos?",
    replies: 34,
    active: "há 2 h",
    opener: "Rafael Moura (pesquisador)",
    posts: [
      { who: "Rafael Moura", role: "Pesquisador", when: "2 h", text: "IP define quanto valor fica no país. Pagamento é meio." },
      { who: "Ana Ribeiro", role: "Membro", when: "1 h", text: "Sem Pix/UPI o estúdio perde margem antes de ter IP. Proponho pesos iguais." },
      { who: "Priya Nair", role: "Membro", when: "48 min", text: "Dá para testar as duas versões na série 2023–2026 e comparar." },
    ],
  },
  { id: "fundos-publicos", title: "Experiências de fundos públicos para games no Sul Global", replies: 21, active: "há 2 h", opener: "Equipe InBEGG", posts: [] },
  { id: "captura-valor", title: "Como medir captura de valor de um estúdio exportador?", replies: 17, active: "há 2 h", opener: "Equipe InBEGG", posts: [] },
  { id: "sul-sul", title: "Modelos de cooperação Sul–Sul que já funcionaram", replies: 12, active: "há 2 h", opener: "Equipe InBEGG", posts: [] },
];
