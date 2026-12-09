// Conteúdo da página Contato (Figma 21:30533 / 21:31368). E-mails são placeholders até o autor confirmar (CLAUDE.md, pendências).

export type SubjectKey = "pesquisa" | "imprensa" | "cooperativa" | "pesquisador" | "privacidade" | "outro";

/** Assunto → destinatário (SPEC §4, Página Contato) e meta de resposta. */
export const subjects: { key: SubjectKey; label: string; to: string; sla: string }[] = [
  { key: "pesquisa", label: "Pesquisa e parcerias", to: "contato@inbe.gg", sla: "5 dias úteis" },
  { key: "imprensa", label: "Imprensa", to: "imprensa@inbe.gg", sla: "5 dias úteis" },
  { key: "cooperativa", label: "Cooperativa de Dados", to: "contato@inbe.gg", sla: "5 dias úteis" },
  { key: "pesquisador", label: "Seja pesquisador", to: "contato@inbe.gg", sla: "5 dias úteis" },
  { key: "privacidade", label: "Privacidade (LGPD)", to: "privacidade@inbe.gg", sla: "15 dias" },
  { key: "outro", label: "Outro", to: "contato@inbe.gg", sla: "5 dias úteis" },
];

export const contato = {
  rail: "Instituto Brasileiro de Estudos em Games  ·  2027",
  hero: {
    index: "/01",
    title: "Contato",
    lead: "Pesquisa, parcerias, imprensa ou dados pessoais: escolha o assunto e a mensagem chega à pessoa certa.",
    terminalTitle: "inbegg://contato",
  },
  form: {
    index: "/02",
    label: "Escreva para o instituto",
    privacy: "Usamos seus dados só para responder a esta mensagem e os apagamos em 12 meses.",
    privacyLink: { label: "Veja a Política de Privacidade", href: "/privacidade" },
    submit: "Enviar mensagem",
    required: "* obrigatório",
    maxMessage: 2000,
  },
  channels: {
    label: "Canais diretos",
    items: [
      { label: "E-mail geral", email: "contato@inbe.gg", note: null },
      { label: "Imprensa", email: "imprensa@inbe.gg", note: "Pautas, entrevistas e dados para matérias" },
      { label: "Privacidade (LGPD)", email: "privacidade@inbe.gg", note: "Encarregado de dados · resposta em até 15 dias" },
    ],
    networks: { label: "Redes", names: ["LinkedIn", "Instagram", "YouTube"] },
    note: "Atendimento online. A sede física será definida na formalização do instituto.",
  },
  faq: {
    index: "/03",
    label: "Perguntas frequentes",
    items: [
      {
        q: "Como entro na Cooperativa de Dados?",
        a: "Crie uma conta no Hub, aceite o termo da Cooperativa e envie seus dados pelo painel. Nada é publicado em recortes com menos de cinco estúdios.",
      },
      {
        q: "Sou pesquisador. Como me associo?",
        a: "Escolha o assunto “Seja pesquisador” neste formulário e informe seu ORCID ou Lattes. A rede de pesquisadores associados tem missões de pesquisa, níveis de contribuição e crédito público no portal.",
      },
      {
        q: "Como peço acesso ou exclusão dos meus dados?",
        a: "Se você tem conta no Hub, use a Central de Privacidade: lá você pede acesso, correção, portabilidade ou exclusão (LGPD, art. 18). Sem conta, escolha o assunto “Privacidade (LGPD)”; o encarregado responde em até 15 dias.",
      },
      {
        q: "O InBEGG faz estudos sob encomenda?",
        a: "Sim. Projetos sob demanda fazem parte do modelo de sustentação, com escopo e resultados públicos e teto de 30% por financiador. Escolha o assunto “Pesquisa e parcerias” e conte o que você precisa.",
      },
    ],
  },
  sent: {
    title: "Mensagem enviada",
    again: "Enviar outra mensagem",
    home: "Voltar ao início",
  },
};
