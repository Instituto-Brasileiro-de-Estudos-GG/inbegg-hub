// Conteúdo da Home, extraído do Figma (Home · Light, nó 18:2723).
// Números com fonte citada; o que é exemplo está marcado como ilustrativo.

export const nav = [
  { label: "O Instituto", href: "/instituto" },
  { label: "Observatório", href: "/#observatorio" },
  { label: "Publicações", href: "/#publicacoes" },
  { label: "Seminários", href: "/#seminarios" },
  { label: "Contato", href: "/contato" },
];

export const hero = {
  rail: "Instituto Brasileiro de Estudos em Games  ·  2027",
  index: "/01",
  title: ["Games no", "mundo", "multipolar"],
  kicker: "Dados.  Soberania.  Cooperação.",
  lead:
    "Observatório independente que conecta o Brasil aos mercados do Sul Global na economia dos jogos: dados abertos, pesquisa aplicada e rotas de cooperação para estúdios, governos e investidores.",
  primary: { label: "Explorar observatório", href: "/hub/observatorio" },
  secondary: { label: "Ler o manifesto", href: "/?modal=manifesto" },
};

export const ticker = [
  { label: "Mercado global 2026", value: "US$ 213,9 bi", delta: "▲ 6,1%", tone: "up" },
  { label: "Estúdios BR (2026)", value: "~1.680", delta: "nova metodologia", tone: "highlight" },
  { label: "China + EUA", value: "52% dos gastos", delta: "■", tone: "highlight" },
  { label: "Indonésia", value: "150 mi+ jogadores", delta: "▲", tone: "up" },
  { label: "No azul em 2025", value: "25% exportam · 7% só BR", delta: "▲", tone: "up" },
  { label: "ECA Digital", value: "Loot boxes vedadas", delta: "■", tone: "highlight" },
] as const;

export const axes = {
  index: "/02",
  label: "Eixos de atuação",
  // trechos: [texto, tom] — tom "muted" | "strong" | "accent"
  statement: [
    ["Enquanto o mercado mede consumo, ", "muted"],
    ["o InBEGG mede ", "strong"],
    ["dependência, captura de valor", "accent"],
    [" e ", "strong"],
    ["rotas de cooperação.", "accent"],
  ] as const,
  items: [
    {
      n: "01",
      icon: "research",
      title: "Pesquisa aplicada",
      text: "Estudos e whitepapers sobre exportação, regulação e captura de valor na indústria brasileira de games.",
    },
    {
      n: "02",
      icon: "observatory",
      title: "Observatório & índice",
      text: "Dados abertos e o Índice de Soberania Digital & Games: câmbio, propriedade intelectual, plataformas e pagamentos locais.",
    },
    {
      n: "03",
      icon: "routes",
      title: "Rotas Sul–Sul",
      text: "Corredores com África do Sul, Emirados, China, Índia e Indonésia para coprodução e distribuição.",
    },
    {
      n: "04",
      icon: "policy",
      title: "Políticas públicas",
      text: "Radar Regulatório comparado e indicadores para acompanhar o Marco Legal dos Games e o ECA Digital.",
    },
  ],
};

export const observatory = {
  index: "/03",
  label: "Observatório",
  title: ["O pulso dos", "games no", "Sul Global"],
  lead: "Indicadores de mercado, regulação e soberania digital, atualizados de forma contínua e em acesso aberto.",
  cta: { label: "Abrir observatório", href: "/hub/observatorio" },
  sources: "Fontes: Newzoo 2026 · Abragames 2026 · Lei 15.211/2025",
  kpis: [
    { label: "Mercado global · 2026", value: "US$ 213,9 BI", note: "+6,1% sobre 2025, segundo a Newzoo.", kind: "bars" },
    { label: "Concentração", value: "52%", note: "dos gastos globais com games estão em China e EUA.", kind: "share", tone: "accent" },
    { label: "Estúdios BR", value: "~1.680", note: "operações de desenvolvimento, com coletivos e autônomos (Abragames 2026, nova metodologia)." },
    { label: "No positivo em 2025", value: "25% vs 7%", note: "dos estúdios com receita do exterior, contra 7% dos que vendem só no Brasil.", tone: "up" },
  ],
  index_: {
    label: "Índice de soberania",
    version: "v1 · 2027",
    dims: [
      { label: "Pagamentos", tone: "brics-green" },
      { label: "Câmbio", tone: "brics-yellow" },
      { label: "Propriedade intelectual", tone: "brics-blue" },
      { label: "Plataformas", tone: "brics-red" },
    ],
  },
  calculator: {
    label: "Calculadora",
    title: "Quanto fica no Brasil?",
    badge: "Simulação hipotética",
    disclaimer: "Percentuais hipotéticos, ainda sem fonte: a metodologia está em construção.",
    revenueLabel: "Faturamento anual",
    revenue: "US$ 100.000",
    // percentuais ilustrativos (protótipo); a metodologia sai com a ferramenta
    split: [
      { label: "Comissões", pct: 30, tone: "brics-red" },
      { label: "Câmbio", pct: 8, tone: "brics-saffron" },
      { label: "Tributos", pct: 14, tone: "brics-blue" },
      { label: "Custos em US$", pct: 18, tone: "text" },
      { label: "Fica no Brasil", pct: 30, tone: "brics-green" },
    ],
  },
};

export const publications = {
  index: "/04",
  label: "Publicações recentes",
  all: { label: "Ver todas", href: "/publicacoes" },
  items: [
    { slug: "politica-industrial-para-games", type: "/Artigo", meta: "Exemplo", title: "Por que o Brasil precisa de uma política industrial para games", author: "Eder Bronson", cover: "bars" },
    { slug: "gargalos-da-dolarizacao", type: "/Whitepaper", meta: "Em breve", title: "Gargalos da dolarização e rotas alternativas de publishing no Sul Global", author: "InBEGG · Pesquisa", cover: "fx" },
    { slug: "eca-digital-loot-boxes", type: "/Radar", meta: "Exemplo", title: "O que muda com a vedação de loot boxes para crianças e adolescentes", author: "Radar Regulatório", cover: "blocked" },
    { slug: "brics-geopolitica-das-plataformas", type: "/Artigo", meta: "Exemplo", title: "BRICS e a geopolítica das plataformas de distribuição digital", author: "Pesquisador(a) associado(a)", cover: "grid" },
  ],
};

export const agenda = {
  index: "/05",
  label: "Seminários e eventos",
  title: "Agenda",
  items: [
    { date: "2027", title: "Gamescom Latam · apresentação institucional do InBEGG", meta: "São Paulo · presencial" },
    { date: "2027", title: "Lançamento do Observatório e do Índice de Soberania v1", meta: "São Paulo + online" },
    { date: "2027", title: "1º Fórum Temático Online · Soberania digital nos games", meta: "Online · gratuito" },
    { date: "2029", title: "1ª Cúpula Anual de Games e Soberania Digital do Sul Global", meta: "Brasil · presencial" },
  ],
};

export const about = {
  index: "/06",
  label: "Sobre o InBEGG",
  statement: "Um centro de pesquisas independente e sem fins lucrativos que trata os games como indústria cultural estratégica.",
  lead:
    "Produzimos dados e pesquisa aplicada para que estúdios, governos e investidores brasileiros encontrem rotas próprias nos mercados do Sul Global, com menos dependência de intermediários e mais valor retido no país.",
  cta: { label: "Conheça o instituto", href: "/instituto" },
  principles: [
    { n: "01", title: "Independência", text: "Lista de financiadores pública e nenhum deles acima de 30% da receita." },
    { n: "02", title: "Acesso aberto", text: "Relatórios, Índice e Radar Regulatório com leitura gratuita." },
    { n: "03", title: "Rede", text: "Conselho Consultivo e rede de pesquisadores associados." },
  ],
  // links sem página pronta aparecem como "em breve", sem link
  links: [
    { label: "Manifesto", href: "/?modal=manifesto" },
    { label: "Conselho", href: "/instituto#governanca" },
    { label: "Transparência", href: "/instituto#transparencia" },
    { label: "Estatuto", soon: "2027" },
    { label: "Relatório", soon: "2027" },
  ] as { label: string; href?: string; soon?: string }[],
};

export const hubTeaser = {
  index: "/07",
  label: "Plataforma",
  title: ["Hub", "multipolar"],
  lead: "Dados, conexões e debate num só lugar, para quem decide e produz games no Sul Global.",
  cta: { label: "Entrar no Hub", href: "/hub/observatorio" },
  nodes: [
    { n: "01", title: "Observatório", text: "Mercados, crescimento e soberania digital comparados.", tone: "brics-green", href: "/hub/observatorio" },
    { n: "02", title: "Conexões", text: "Matchmaking entre estúdios, fundos e governos.", tone: "brics-blue", href: "/hub/conexoes" },
    { n: "03", title: "Ágora", text: "Salas temáticas de debate multilateral.", tone: "brics-saffron", href: "/hub/agora" },
    { n: "04", title: "Biblioteca", text: "Acervo científico de games por país do BRICS.", tone: "brics-yellow", href: "/hub/biblioteca" },
    { n: "05", title: "Simpósios", text: "Agenda, inscrições e gravações.", tone: "brics-red", href: "/hub/simposios", wide: true },
  ],
};

export const footer = {
  index: "/08",
  newsletter: { label: "Sinal multipolar", text: "Análises, publicações e convites para eventos, uma vez por mês." },
  columns: [
    { title: "Instituto", links: [{ label: "Manifesto", href: "/?modal=manifesto" }, { label: "Missão", href: "/instituto#missao" }, { label: "Conselho", href: "/instituto#governanca" }, { label: "Transparência", href: "/instituto#transparencia" }] },
    { title: "Hub", links: [{ label: "Observatório", href: "/hub/observatorio" }, { label: "Conexões", href: "/hub/conexoes" }, { label: "Ágora", href: "/hub/agora" }, { label: "Biblioteca", href: "/hub/biblioteca" }, { label: "Simpósios", href: "/hub/simposios" }] },
    { title: "Contato", links: [{ label: "Fale conosco", href: "/contato" }, { label: "Imprensa", href: "/contato" }] },
  ],
  corridors: "Corredores  BSB · JNB · DXB · PEK · DEL · CGK",
  legal: [
    { label: "Privacidade", href: "/privacidade" },
    { label: "Termos de uso", href: "/termos" },
    { label: "Acessibilidade", href: "/acessibilidade" },
    { label: "Preferências de cookies", href: "?modal=cookies" },
  ],
};
