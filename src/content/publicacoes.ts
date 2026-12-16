// Publicações (Figma 108:16355 lista · 75:37663 matéria). TODO o conteúdo abaixo é DE EXEMPLO:
// textos escritos para o protótipo, sem dados inéditos. A UI mostra "Conteúdo de exemplo" em cada item.
// Quando o admin (Matérias) existir, vem da tabela articles (kind = publicacao).

export type PubType = "whitepaper" | "boletim" | "relatorio" | "radar" | "indice" | "analise" | "case" | "artigo";
export const pubTypeLabel: Record<PubType, string> = {
  whitepaper: "Whitepaper",
  boletim: "Boletim",
  relatorio: "Relatório anual",
  radar: "Nota do Radar",
  indice: "Índice",
  analise: "Análise",
  case: "Case",
  artigo: "Artigo",
};

export type Section = { id: string; title: string; paragraphs: string[] };
export type Publication = {
  slug: string;
  type: PubType;
  title: string;
  lead: string;
  author: string;
  status: string; // "Previsto 2027", "12 mar"…
  dateTime?: string;
  year: number;
  countries: string[]; // ISO2; vazio = recorte geral
  tag: string; // linha de metadados do card
  readMin: number;
  langs: string;
  cover: "bars" | "fx" | "blocked" | "grid" | "index" | "map" | "case";
  featured?: boolean;
  quote?: string;
  figureCaption?: string;
  table?: { caption: string; head: string[]; rows: string[][]; note: string };
  sections: Section[];
};

const ex = "Conteúdo de exemplo";
export const exampleLabel = ex;

export const publicacoes: Publication[] = [
  {
    slug: "gargalos-da-dolarizacao",
    type: "whitepaper",
    title: "Gargalos da dolarização e rotas alternativas de publishing",
    lead: "Quanto da receita de um jogo brasileiro fica pelo caminho, e quais rotas do Sul Global reduzem essa perda.",
    author: "InBEGG · Direção de Pesquisa",
    status: "Previsto para 2027",
    year: 2027,
    countries: ["BR", "IN", "ID", "ZA"],
    tag: "Dolarização",
    readMin: 12,
    langs: "PT | EN",
    cover: "fx",
    featured: true,
    quote: "Enquanto outros medem consumo, o InBEGG mede dependência, captura de valor e rotas de cooperação.",
    figureCaption: "Figura 1. Onde a receita de um jogo brasileiro fica pelo caminho: plataforma, câmbio, tributos e custos dolarizados. Ilustração.",
    table: {
      caption: "Etapas entre o jogador e o estúdio",
      head: ["Etapa", "Quem fica", "Fonte"],
      rows: [
        ["Loja digital", "Comissão da plataforma", "Termos públicos das lojas"],
        ["Câmbio", "Spread e IOF", "BCB · PTAX"],
        ["Tributos", "União, estados, municípios", "Legislação vigente"],
      ],
      note: "Tabela ilustrativa. Os percentuais saem da Calculadora “Quanto fica no Brasil?”, com metodologia publicada.",
    },
    sections: [
      {
        id: "custo",
        title: "1. O custo começa antes do primeiro build",
        paragraphs: [
          "O estúdio brasileiro produz com custos em dólar e recebe, na maior parte, em dólar também, mas por meio de lojas e intermediários que ficam com uma fatia antes de o dinheiro chegar ao país.",
          "Licenças de engine, ferramentas de modelagem, servidores e infraestrutura de rede são cobrados em moeda estrangeira. Cada desvalorização do real encarece a produção e empurra estúdios para contratos de serviço em vez de propriedade intelectual própria.",
        ],
      },
      {
        id: "rotas",
        title: "2. Rotas alternativas",
        paragraphs: [
          "Meios de pagamento locais, acordos em moedas locais e coprodução com os corredores do BRICS reduzem etapas entre o jogador e o estúdio. O whitepaper compara essas rotas com dados do Observatório.",
          "A comparação olha três perguntas: quantas mãos o dinheiro atravessa, em que moeda cada etapa é cobrada e quem detém a propriedade intelectual no fim do caminho.",
        ],
      },
      {
        id: "recomendacoes",
        title: "3. Recomendações",
        paragraphs: [
          "Para estúdios: medir a receita líquida por canal, e não só a bruta, antes de escolher a loja principal. Para o poder público: tratar a infraestrutura de pagamento como parte da política industrial do setor.",
          "Para a rede de pesquisa: padronizar como a captura de valor é medida, para que estudos de países diferentes possam ser comparados.",
        ],
      },
    ],
  },
  {
    slug: "indice-de-soberania-v1-metodologia",
    type: "indice",
    title: "Índice de Soberania Digital & Games v1: metodologia",
    lead: "Como o InBEGG vai medir dependência de plataformas, propriedade intelectual e meios de pagamento no setor de games.",
    author: "InBEGG · Conselho Científico",
    status: "Previsto para 2027",
    year: 2027,
    countries: [],
    tag: "Metodologia",
    readMin: 6,
    langs: "PT | EN",
    cover: "index",
    sections: [
      {
        id: "eixos",
        title: "1. Os três eixos",
        paragraphs: [
          "O índice combina três eixos: plataformas (por onde o jogo chega ao jogador), propriedade intelectual (quem é dono do que é produzido) e pagamentos (em que moeda e por quais intermediários a receita circula).",
          "Cada eixo é calculado a partir de séries públicas com fonte citada. Nenhum financiador participa da definição dos pesos.",
        ],
      },
      {
        id: "validacao",
        title: "2. Validação",
        paragraphs: [
          "A versão 1 é revisada pelo Conselho Científico e publicada com código e dados abertos, para que qualquer pesquisador possa refazer o cálculo.",
        ],
      },
    ],
  },
  {
    slug: "eca-digital-loot-boxes",
    type: "radar",
    title: "ECA Digital: o que muda com a vedação de loot boxes",
    lead: "Um resumo da Lei 15.211/2025 para estúdios e publishers que distribuem jogos no Brasil.",
    author: "Radar Regulatório",
    status: "Radar · Brasil",
    year: 2026,
    countries: ["BR"],
    tag: "Regulação",
    readMin: 6,
    langs: "PT",
    cover: "blocked",
    sections: [
      {
        id: "regra",
        title: "1. A regra",
        paragraphs: [
          "A lei veda caixas de recompensa em jogos direcionados a crianças e adolescentes ou de acesso provável por eles, conforme a classificação indicativa.",
          "Esta nota é um resumo informativo e não substitui parecer jurídico. A ficha completa da norma está no Radar Regulatório do Hub.",
        ],
      },
      {
        id: "pratica",
        title: "2. Na prática",
        paragraphs: [
          "Estúdios devem revisar sistemas de recompensa aleatória, a classificação indicativa de cada título e a forma como a idade do jogador é verificada.",
        ],
      },
    ],
  },
  {
    slug: "marco-legal-dos-games",
    type: "boletim",
    title: "Marco Legal dos Games: o que muda para os estúdios",
    lead: "O que a Lei 14.852/2024 reconhece e como ela abre caminho para instrumentos de fomento.",
    author: "InBEGG · Boletim",
    status: "Boletim · Brasil",
    year: 2026,
    countries: ["BR"],
    tag: "Fomento",
    readMin: 5,
    langs: "PT",
    cover: "bars",
    sections: [
      {
        id: "reconhecimento",
        title: "1. Reconhecimento do setor",
        paragraphs: [
          "O marco legal reconhece os jogos eletrônicos como atividade econômica e cultural, o que facilita o acesso a linhas de fomento e a programas de inovação.",
        ],
      },
      {
        id: "proximos",
        title: "2. Próximos passos",
        paragraphs: [
          "O boletim acompanha a regulamentação e lista os editais abertos para o setor, com links para as fontes oficiais.",
        ],
      },
    ],
  },
  {
    slug: "brics-geopolitica-das-plataformas",
    type: "analise",
    title: "BRICS e a geopolítica das plataformas",
    lead: "Por que lojas, engines e meios de pagamento viraram tema de política externa para os países do bloco.",
    author: "Pesquisador(a) associado(a)",
    status: "Análise · BRICS+",
    year: 2026,
    countries: ["BR", "CN", "IN", "ZA", "AE", "ID"],
    tag: "Plataformas",
    readMin: 8,
    langs: "PT | EN",
    cover: "grid",
    sections: [
      {
        id: "infraestrutura",
        title: "1. Plataforma é infraestrutura",
        paragraphs: [
          "Quem controla a loja controla a vitrine, a cobrança e os dados de quem joga. Para os países do BRICS, isso passou a ser tratado como infraestrutura, e não apenas como mercado.",
        ],
      },
      {
        id: "respostas",
        title: "2. Respostas diferentes",
        paragraphs: [
          "Cada país respondeu de um jeito: licenças prévias, bloqueio de aplicativos, sistemas próprios de classificação etária e regras de localização de dados. O Radar Regulatório do Hub reúne essas normas por país.",
        ],
      },
    ],
  },
  {
    slug: "estado-dos-games-sul-global-2028",
    type: "relatorio",
    title: "Estado dos Games no Sul Global 2028",
    lead: "O primeiro relatório anual do Observatório, com séries comparadas entre os países do recorte BRICS+.",
    author: "InBEGG · Observatório",
    status: "Previsto para 2028",
    year: 2028,
    countries: ["BR", "CN", "IN", "ZA", "AE", "ID"],
    tag: "Relatório anual",
    readMin: 20,
    langs: "PT | EN | ES",
    cover: "map",
    sections: [
      {
        id: "escopo",
        title: "1. Escopo",
        paragraphs: [
          "O relatório vai reunir mercado, crescimento, regulação e cooperação em um só documento, com todas as séries publicadas no Observatório e fonte citada para cada número.",
        ],
      },
    ],
  },
  {
    slug: "exportar-para-a-indonesia",
    type: "case",
    title: "Exportar para a Indonésia: primeiros passos",
    lead: "O caminho de um estúdio brasileiro para lançar um jogo mobile no maior mercado do Sudeste Asiático.",
    author: "Biblioteca de Cases",
    status: "Biblioteca de cases",
    year: 2027,
    countries: ["BR", "ID"],
    tag: "Exportação",
    readMin: 6,
    langs: "PT",
    cover: "case",
    sections: [
      {
        id: "preparacao",
        title: "1. Preparação",
        paragraphs: [
          "Localização para o bahasa indonésio, meios de pagamento locais e a classificação etária do país entram antes do lançamento, não depois.",
        ],
      },
      {
        id: "parceiros",
        title: "2. Parceiros",
        paragraphs: [
          "O case mostra como um publisher regional pode reduzir o tempo até o lançamento e o que fica com cada parte no contrato.",
        ],
      },
    ],
  },
  {
    slug: "politica-industrial-para-games",
    type: "artigo",
    title: "Por que o Brasil precisa de uma política industrial para games",
    lead: "Games como indústria cultural estratégica: um argumento para tratar o setor como política de Estado.",
    author: "Eder Bronson",
    status: "22 mai",
    dateTime: "2026-05-22",
    year: 2026,
    countries: ["BR"],
    tag: "Política industrial",
    readMin: 7,
    langs: "PT",
    cover: "bars",
    sections: [
      {
        id: "argumento",
        title: "1. O argumento",
        paragraphs: [
          "Somos um grande mercado consumidor, com forte diversidade criativa, e ainda atuamos majoritariamente como importadores. Mudar isso exige tratar os jogos como infraestrutura simbólica e unir academia, mercado e Estado.",
        ],
      },
      {
        id: "caminhos",
        title: "2. Caminhos",
        paragraphs: [
          "Fomento contínuo, formação, dados públicos sobre o setor e acordos de cooperação com outros mercados do Sul Global formam a base de uma política que dure mais do que um ciclo de governo.",
        ],
      },
    ],
  },
];

export const getPub = (slug: string) => publicacoes.find((p) => p.slug === slug);

export function abnt(p: Publication) {
  return `INSTITUTO BRASILEIRO DE ESTUDOS EM GAMES. ${p.title}. São Paulo: InBEGG, ${p.year}.`;
}
