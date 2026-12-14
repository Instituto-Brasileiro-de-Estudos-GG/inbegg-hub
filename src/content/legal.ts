// Páginas legais (Figma 01: 108:17143, 108:17838, 108:18533). RASCUNHO para revisão jurídica, versão 0.1.
// Regra do SPEC: cada versão publicada fica registrada com data; a versão aceita vai para consents.policy_version.
export type LegalDoc = {
  slug: "privacidade" | "termos" | "acessibilidade";
  title: string;
  version: string;
  updated: string;
  updatedISO: string;
  readMin: number;
  contact: string;
  sections: { id: string; title: string; body: string[] }[];
};

const base = { version: "0.1", updated: "07/12/2026", updatedISO: "2026-12-07" };

export const legalDocs: Record<LegalDoc["slug"], LegalDoc> = {
  privacidade: {
    ...base,
    slug: "privacidade",
    title: "Política de Privacidade",
    readMin: 7,
    contact: "privacidade@inbe.gg",
    sections: [
      { id: "controlador", title: "Quem cuida dos seus dados", body: ["O Instituto Brasileiro de Estudos em Games (InBEGG), associação civil sem fins lucrativos [CNPJ a definir após a formalização], é o controlador dos dados tratados neste site e no Hub Multipolar."] },
      { id: "canal", title: "Canal de privacidade", body: ["Fale com o canal de privacidade pelo e-mail privacidade@inbe.gg [endereço provisório] ou pela Central de Privacidade do Hub."] },
      { id: "dados", title: "Que dados tratamos", body: ["Conta: nome, e-mail e senha (ou login Google/LinkedIn). Perfil: organização, tipo, bio e, para pesquisadores, ORCID ou Lattes. Uso do Hub: conexões, reuniões, mensagens na Ágora, inscrições e envios à Cooperativa de Dados. Contato: o que você escreve no formulário. Técnicos: registros de acesso (IP, data e hora). Não pedimos CPF, data de nascimento nem telefone."] },
      { id: "bases", title: "Para que e com qual base legal", body: ["Conta e Hub: execução de contrato (art. 7º, V). Registros de acesso: obrigação legal (Marco Civil, art. 15). Perfil visível, Cooperativa, newsletter, alertas e medição de audiência: consentimento (art. 7º, I), que você pode revogar a qualquer momento. Formulário de contato: atender ao seu pedido."] },
      { id: "cookies", title: "Cookies", body: ["Antes da sua escolha, usamos só cookies essenciais (sessão e segurança). Medição de audiência só com consentimento, pelo banner ou pela Central de Privacidade."] },
      { id: "compartilhamento", title: "Com quem compartilhamos", body: ["Com fornecedores que operam a plataforma em nosso nome: hospedagem e banco de dados (região São Paulo) e envio de e-mails. Não vendemos dados. Dados da Cooperativa só aparecem em agregados com cinco ou mais participantes."] },
      { id: "retencao", title: "Por quanto tempo guardamos", body: ["Conta: até você excluí-la. Registros de acesso: 6 meses. Mensagens de contato: 12 meses. Pedidos de acessibilidade em eventos: 30 dias após o evento. Registros de pedidos LGPD e de incidentes: pelo prazo exigido em norma."] },
      { id: "direitos", title: "Seus direitos", body: ["Confirmar o tratamento, acessar, corrigir, anonimizar, portar, eliminar, saber com quem compartilhamos e revogar consentimentos (art. 18). Use a Central de Privacidade ou o e-mail acima. Respondemos em até 15 dias. Você também pode peticionar à ANPD."] },
      { id: "seguranca", title: "Segurança e incidentes", body: ["Acesso por papéis, verificação em duas etapas para a equipe, registros de auditoria e criptografia em trânsito. Se um incidente puder causar risco ou dano relevante, avisamos a ANPD e os titulares nos prazos da Resolução CD/ANPD nº 15/2024."] },
      { id: "idade", title: "Idade mínima", body: ["O Hub é destinado a maiores de 18 anos."] },
      { id: "mudancas", title: "Mudanças nesta política", body: ["Avisamos mudanças relevantes por e-mail e no Hub. Cada versão fica registrada com data."] },
    ],
  },
  termos: {
    ...base,
    slug: "termos",
    title: "Termos de Uso",
    readMin: 7,
    contact: "privacidade@inbe.gg",
    sections: [
      { id: "aceite", title: "Aceite", body: ["Ao criar uma conta no Hub Multipolar você aceita estes termos e a Política de Privacidade."] },
      { id: "quem", title: "Quem pode usar", body: ["Pessoas com 18 anos ou mais, falando por si ou por uma organização que representam."] },
      { id: "conta", title: "Sua conta", body: ["Mantenha seus dados corretos e sua senha protegida. Você responde pelo que é feito com a sua conta."] },
      { id: "convivencia", title: "Regras de convivência", body: ["Debate com fontes e respeito entre países, posições e pessoas. Não são permitidos discurso ofensivo, assédio, spam, perfis falsos nem exposição de dados pessoais de terceiros."] },
      { id: "moderacao", title: "Moderação", body: ["Conteúdos denunciados são analisados pela equipe. Podemos ocultar conteúdo ou suspender contas. Você recebe o motivo por e-mail e pode contestar em até 7 dias."] },
      { id: "publica", title: "O que você publica", body: ["Você mantém os direitos sobre o que escreve e autoriza o InBEGG a exibi-lo no Hub. Sugestões para a Biblioteca exigem que você possa compartilhar o arquivo."] },
      { id: "dados", title: "Dados do Observatório", body: ["Cada série mostra a fonte e a licença. Reutilize respeitando a licença indicada e citando o InBEGG e a fonte original."] },
      { id: "calculadora", title: "Calculadora e análises", body: ["A Calculadora e as publicações oferecem estimativas e pesquisa. Não são consultoria financeira, jurídica ou tributária."] },
      { id: "reunioes", title: "Reuniões e conexões", body: ["Reuniões são combinadas entre os participantes, online ou presenciais. O InBEGG não participa nem responde pelos acordos fechados entre membros."] },
      { id: "encerramento", title: "Encerramento", body: ["Você pode excluir sua conta a qualquer momento na Central de Privacidade."] },
      { id: "lei", title: "Lei e foro", body: ["Estes termos seguem a lei brasileira."] },
    ],
  },
  acessibilidade: {
    ...base,
    slug: "acessibilidade",
    title: "Declaração de Acessibilidade",
    readMin: 3,
    contact: "contato@inbe.gg",
    sections: [
      { id: "compromisso", title: "Compromisso", body: ["O InBEGG quer que qualquer pessoa use o site e o Hub, inclusive quem usa leitor de tela, teclado, ampliação ou legendas. A meta é a WCAG 2.2 nível AA e a ABNT NBR 17225:2025, em linha com a Lei Brasileira de Inclusão (art. 63)."] },
      { id: "situacao", title: "Situação atual", body: ["Parcialmente conforme. A avaliação completa será feita antes do lançamento público, com ferramentas automáticas e testes com leitores de tela."] },
      { id: "recursos", title: "O que já existe", body: ["Link para pular ao conteúdo, navegação completa por teclado, foco visível, temas claro e escuro com contraste verificado, animações reduzidas quando o sistema pede, tabela equivalente para mapas e gráficos, legendas nas salas ao vivo, Libras quando disponível e PDFs com marcação."] },
      { id: "limitacoes", title: "Limitações conhecidas", body: ["Alguns documentos de terceiros na Biblioteca podem não ter marcação acessível; nesses casos oferecemos o resumo em HTML. Gravações antigas podem ter só legenda automática."] },
      { id: "contato", title: "Fale com a gente", body: ["Encontrou uma barreira? Escreva para contato@inbe.gg [provisório] com o endereço da página. Respondemos em até 5 dias úteis e, quando possível, enviamos o conteúdo em formato alternativo."] },
    ],
  },
};
