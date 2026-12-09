// Acervo da Biblioteca (Figma 18:9345 e P12 75:33376). Referências bibliográficas reais;
// o resumo do InBEGG existe só onde o Figma o traz. Quando o CRUD do admin existir, vem da tabela articles (kind = biblioteca).

export type DocType = "artigo" | "livro" | "relatorio" | "case" | "tese";
export const docTypeLabel: Record<DocType, string> = { artigo: "Artigo", livro: "Livro", relatorio: "Relatório", case: "Case", tese: "Tese" };

export type LibraryDoc = {
  id: string;
  title: string;
  authorsShort: string;
  year: number;
  country: string | null; // ISO2 do recorte; null = "—" (global)
  type: DocType;
  access?: "aberto" | "restrito";
  source?: string; // revista, editora
  tags?: string[];
  lang?: string;
  summary?: string; // resumo do InBEGG
  format?: string;
  usedIn?: string;
  abnt?: string;
  url?: string;
};

export const libraryDocs: LibraryDoc[] = [
  {
    id: "nieborg-poell",
    title: "The platformization of cultural production",
    authorsShort: "Nieborg; Poell",
    year: 2018,
    country: null,
    type: "artigo",
    access: "aberto",
    source: "Nieborg, D. B.; Poell, T. · New Media & Society, v. 20, n. 11, 2018",
    tags: ["Plataformas", "Economia política", "EN"],
    lang: "Inglês · resumo em português",
    summary:
      "Mostra como lojas digitais, engines e intermediários passam a definir as regras de produção e circulação de bens culturais. Base para o eixo \"plataformas\" do Índice de Soberania.",
    format: "Link para a editora · resumo em HTML",
    usedIn: "Índice de Soberania v1",
    abnt: "NIEBORG, David B.; POELL, Thomas. The platformization of cultural production. New Media & Society, v. 20, n. 11, p. 4275-4292, 2018.",
    url: "https://doi.org/10.1177/1461444818769694",
  },
  {
    id: "couture-toupin",
    title: "What does the notion of “sovereignty” mean when referring to the digital?",
    authorsShort: "Couture; Toupin",
    year: 2019,
    country: null,
    type: "artigo",
    source: "Couture, S.; Toupin, S. · New Media & Society, v. 21, n. 10, 2019",
    tags: ["Soberania digital", "EN"],
    lang: "Inglês",
    url: "https://doi.org/10.1177/1461444819865984",
  },
  { id: "furtado-1978", title: "Criatividade e dependência na civilização industrial", authorsShort: "Furtado", year: 1978, country: "BR", type: "livro", lang: "Português", tags: ["Dependência", "Cultura"] },
  { id: "stuenkel-2018", title: "O mundo pós-ocidental", authorsShort: "Stuenkel", year: 2018, country: "BR", type: "livro", lang: "Português", tags: ["Multipolaridade"] },
  { id: "srnicek-2017", title: "Platform Capitalism", authorsShort: "Srnicek", year: 2017, country: null, type: "livro", lang: "Inglês", tags: ["Plataformas"] },
  { id: "acharya-2014", title: "The End of American World Order", authorsShort: "Acharya", year: 2014, country: "IN", type: "livro", lang: "Inglês", tags: ["Multipolaridade"] },
  { id: "abragames-2023", title: "Pesquisa da Indústria Brasileira de Games 2023", authorsShort: "Abragames; ApexBrasil", year: 2023, country: "BR", type: "relatorio", lang: "Português", tags: ["Indústria BR"] },
  { id: "newzoo-2026", title: "Global Games Market Report 2026", authorsShort: "Newzoo", year: 2026, country: null, type: "relatorio", lang: "Inglês", tags: ["Mercado"] },
];

export const libraryCountries = [
  { id: "todos", label: "Todos" },
  { id: "BR", label: "BR" },
  { id: "RU", label: "RU" },
  { id: "IN", label: "IN" },
  { id: "CN", label: "CN" },
  { id: "ZA", label: "ZA" },
  { id: "sul", label: "+ Sul Global" },
];
