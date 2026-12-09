// Simpósios (Figma 18:9709, P14 81:43230, P15 75:33504). Agenda do roadmap 2027–2029 do Doc.

export type HubEvent = { id: string; year: string; title: string; where: string; tone: string; featured?: boolean; lead?: string };

export const featured: HubEvent = {
  id: "gamescom-latam-2027",
  year: "2027",
  title: "Gamescom Latam",
  lead: "Gamescom Latam · apresentação institucional do InBEGG e chamada da Rede de Pesquisadores Associados.",
  where: "Distrito Anhembi · São Paulo",
  tone: "Yellow",
  featured: true,
};

export const program: HubEvent[] = [
  { id: "lancamento-observatorio", year: "2027", title: "Lançamento do Observatório e do Índice de Soberania v1", where: "São Paulo + online", tone: "Green" },
  { id: "forum-1", year: "2027", title: "1º Fórum Temático Online · Soberania digital nos games", where: "Online · gratuito", tone: "Blue" },
  { id: "missoes", year: "2028", title: "Missões Brasil–China e Brasil–Índia", where: "Pequim · Nova Délhi", tone: "Red" },
  { id: "cupula-1", year: "2029", title: "1ª Cúpula Anual de Games e Soberania Digital do Sul Global", where: "Brasil · presencial", tone: "Saffron" },
];

export const allEvents = [featured, ...program];

/** Datas marcadas no calendário do Figma (abril de 2027). */
export const calendarMonth = { year: 2027, month: 3, marked: [22, 23, 24, 25] };
