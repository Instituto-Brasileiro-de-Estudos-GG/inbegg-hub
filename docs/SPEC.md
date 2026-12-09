# InBEGG · Especificação do Site e do Hub

Versão 1.0 · 7 de dezembro de 2026 · TCC (pós em Negócios para Jogos Digitais, ESPM)

Este documento é a fonte de verdade para construir o site institucional, o Hub Multipolar e o back-office do Instituto Brasileiro de Estudos em Games (InBEGG). Ele liga cada tela do Figma a uma rota, a um modelo de dados e às regras de LGPD e acessibilidade que a tela precisa cumprir.

- **Figma:** arquivo "HUBrics InBEGG" (fileKey `NWLcW5988T5xfbKH0C2CUG`). A página `05 · Handoff (Claude Code)` resume rotas, componentes, tokens, acessibilidade e dados.
- **Base estratégica:** Google Doc "InBEGG — Linha de Fundamentação Estratégica" (v1.0). O site mostra só o que serve ao usuário. O resto fica no documento.
- **Banco:** `supabase/migrations/20261207000000_init.sql`, com testes em `supabase/tests/`. São 50 verificações de RLS, LGPD e regras de publicação, todas passando.
- **Tokens:** `src/styles/tokens.css`, gerado das variáveis do Figma.

---

## 1. Escopo

| Área | O que é | Quem usa |
|---|---|---|
| Site institucional | Home, Instituto, Contato. Narrativa guiada por scroll (GSAP ScrollTrigger) | Público geral, imprensa, governo |
| Hub Multipolar | Observatório, Conexões, Ágora, Biblioteca, Simpósios, Calculadora, Radar, Central de Privacidade | Visitantes e membros |
| Autenticação | Entrar, cadastro em 3 passos, recuperar senha, verificar e-mail | Todos |
| Back-office (admin) | Painel, Matérias, Editor, Observatório (fontes e importação), Agenda, Usuários, Moderação, Privacidade, Auditoria | Editores e admins |

**Recorte geográfico:** BRICS+ apenas. Os corredores são África do Sul, Emirados Árabes Unidos, China e Índia, e Indonésia. A Rússia entra só como objeto de pesquisa. A lista de países do Observatório fica configurável no admin.

## 2. Stack

- **Next.js 15 (App Router) + TypeScript**, com Server Components por padrão. As mutações usam Server Actions.
- **Supabase:** Postgres com RLS, Auth (e-mail e senha, Google, LinkedIn via `linkedin_oidc`), MFA TOTP, Storage, Edge Functions e Cron. A região deve ser `sa-east-1` (São Paulo).
- **Estilo:** CSS com as variáveis de `tokens.css`. Se usar Tailwind v4, mapeie as variáveis em `@theme inline` e não duplique os valores.
- **Motion:** GSAP 3 (ScrollTrigger, SplitText, ScrambleText, DrawSVG, Flip) com `@gsap/react` (`useGSAP`). Lenis entra só no site institucional, nunca no Hub nem no admin.
- **Hospedagem:** Vercel, com as funções na região `gru1`.
- **Testes:** Vitest, Playwright e `@axe-core/playwright`.

## 3. Estrutura de pastas

```
src/
  app/
    (site)/page.tsx                 Home
    (site)/instituto/page.tsx
    (site)/contato/page.tsx
    (hub)/hub/[modulo]/...          observatorio, conexoes, agora, biblioteca, simposios, calculadora, radar, privacidade
    (auth)/entrar, cadastro/(perfil|consentimentos), recuperar-senha, verificar-email
    auth/callback/route.ts
    (admin)/admin/...
  components/{ui,site,hub,admin}/
  lib/supabase/{server,client,middleware}.ts
  lib/motion/                       timelines GSAP por seção, todas com matchMedia de reduced motion
  styles/tokens.css
supabase/migrations, supabase/functions/{sync-sources,export-my-data,delete-account}
```

## 4. Rotas e telas

A tabela completa, com IDs de nó, está no Figma (página 05, quadro "Rotas e permissões"). O resumo é este:

| Rota | Tela (light / dark) | Acesso |
|---|---|---|
| `/` | 18:2723 / 18:6007 | Público |
| `/instituto` | 21:28662 / 21:31580 | Público |
| `/contato` (+ estado enviado) | 21:30533 / 21:32044 · 21:31368 / 21:32235 | Público |
| `/hub/observatorio`, `/hub/biblioteca`, `/hub/radar` | 18:7684, 18:9345, 18:10437 | Público |
| `/hub/simposios` | 18:9709 | Leitura pública; inscrição para membros |
| `/hub/conexoes`, `/hub/agora`, `/hub/calculadora` | 18:8617, 18:8981, 18:10073 | Membro+ |
| `/hub/privacidade` | 21:20889 | Logado |
| `/entrar` … `/verificar-email` | 21:14125 … 21:19338 | Anônimo |
| `/admin/*` | 21:24235 … 21:25972 · Biblioteca 75:37227 · Radar 75:37436 | Editor+ (usuários, privacidade e auditoria só para admin) |
| `/publicacoes/[slug]` | 75:37663 / 75:38319 | Público |
| `/hub/conta` | 75:33703 / 75:34163 | Logado |
| `/entrar/2fa`, `/hub/conta/2fa`, `/boas-vindas` | 75:34339, 75:35232, 75:36128 | Sessão |
| `/publicacoes` | 108:16355 / 108:16964 | Público |
| `/privacidade`, `/termos`, `/acessibilidade` | 108:17143 / 108:17692 · 108:17838 / 108:18387 · 108:18533 / 108:19052 | Público |
| 403 (`forbidden`) | 108:19195 / 108:19572 | Quem não tem o papel da rota |
| `not-found.tsx`, `error.tsx` | 404: 75:38506 / 75:39004 · 500: 75:39099 / 75:39603 | Público |

### Popups e estados do Hub (página 06 do Figma)

Muitas ações do Hub abrem por cima da tela, sem trocar de rota. São 22 popups (P01–P22), cada um em light e dark. A tabela com gatilho e ID de cada um está no Figma, página 05, quadro "Popups, estados e telas extras".

| Tipo | Uso | Exemplos |
|---|---|---|
| Palette | Busca global (Ctrl/⌘+K) | P01 |
| Popover | Ancorado na topbar, não modal | P02 Notificações, P03 Menu da conta |
| Modal | Ação curta com formulário | P04, P06, P07, P08, P10, P11, P13–P16, P18–P20 |
| Drawer (560px, à direita) | Ler um item sem perder a lista | P05 Perfil, P09 Debate, P12 Documento, P17 Norma |
| Alertdialog | Confirmação e sessão | P21, P22 |
| Bottom sheet | Qualquer popup abaixo de 640px | 03 · Resp · Bottom sheet |

Regras de implementação:

- Um componente `<Dialog variant="modal|drawer|sheet|palette">` sobre o elemento nativo `<dialog>` ou Radix Dialog.
- O estado fica na URL (`?modal=perfil&id=…`), para que o botão voltar feche o popup e o link possa ser compartilhado.
- Foco preso dentro do popup, Esc fecha, o foco volta ao gatilho e o fundo fica `inert`.
- Ação de membro feita por visitante abre o P19 e, depois do login, retoma a ação.
- Estados obrigatórios em toda tela com dados: vazio (S01), carregando (S02), erro com tentar de novo (S03) e toasts em região `aria-live`.

### Navegação do cabeçalho do site

| Item | Destino |
|---|---|
| O INSTITUTO | `/instituto` (página própria) |
| OBSERVATÓRIO | `/#observatorio` (âncora na Home) |
| PUBLICAÇÕES | `/#publicacoes` |
| SEMINÁRIOS | `/#seminarios` |
| CONTATO | `/contato` (página própria) |
| HUB MULTIPOLAR | `/hub/observatorio` |

Regras da navegação:

- Fora da Home, os itens com âncora levam a `/#secao`.
- A rolagem até a seção usa ScrollTo e desconta a altura do header.
- O item da página atual recebe `aria-current="page"`.

### Página Instituto

As seções são: Hero, Missão e tese, Governança (Conselho Consultivo), Equipe e Transparência. Um subnav fixo leva às âncoras `#missao`, `#governanca`, `#equipe` e `#transparencia`.

O conteúdo vem do Doc:

- **Conselho Consultivo:** de 6 a 8 cadeiras, sendo 2 da academia, 2 da indústria e de 2 a 4 internacionais.
- **Equipe:** núcleo de 2027 com 4 profissionais fixos e 3 em meio período ou por projeto.
- **Transparência:** teto de 30% por financiador e metas de receita.

**Regra:** nomes de conselheiros só entram depois do aceite formal. Até lá, cada cadeira mostra "Nome a anunciar". O conteúdo da página (cadeiras, equipe, documentos) fica em `content/instituto.json`, versionado e editado por PR, até existir um CRUD próprio no admin.

### Popups do back-office (página 04 do Figma)

São 17 popups (A01–A17). No protótipo, cada botão do back-office abre o seu popup, e Fechar ou Cancelar volta para a tela de origem. A barra lateral também navega entre as telas.

| Código | Popup | Tela de origem | Regra que o código precisa garantir |
|---|---|---|---|
| A01 | Nova matéria | Matérias | Slug gerado do título; nasce como rascunho |
| A02 | Publicar ou agendar | Editor | Checklist de acessibilidade completo, senão o botão fica desativado (o banco também recusa) |
| A03 | Histórico de versões | Editor | Restaurar cria uma versão nova; nada é apagado |
| A04 | Nova fonte de dados | Fontes e séries | Só admin; com licença "a confirmar", nada é publicado |
| A05 | Sincronização da fonte | Fontes e séries | "Sincronizar agora" manda as linhas para revisão, nunca direto ao site |
| A06 | Importar arquivo | Importar e revisar | Mapeamento de colunas; colunas identificáveis (CNPJ) são descartadas |
| A07 | Publicar importação | Importar e revisar | Bloqueia com linha pendente ou licença não confirmada (`publish_import()`) |
| A08 | Nova sala ou evento | Agenda e salas | Sem legenda, não publica |
| A09 | Convidar editor | Usuários | 2FA obrigatório no primeiro acesso |
| A10 | Aprovar pesquisador | Usuários | Motivo obrigatório ao recusar; decisão auditada (`set_role()`) |
| A11 | Alterar papel ou suspender | Usuários | Motivo vai para a auditoria |
| A12 | Confirmar suspensão | Moderação | O foco começa em Cancelar; o autor pode contestar em 7 dias |
| A13 | Responder pedido LGPD | Privacidade | Mostra o prazo restante (15 dias) e gera a exportação em JSON |
| A14 | Registrar incidente | Privacidade | Com risco relevante, calcula o prazo de 3 dias úteis para ANPD e titulares |
| A15 | Detalhe da auditoria | Auditoria | Somente leitura; exportar período em CSV |
| A16 | Novo item da Biblioteca | Biblioteca | Resumo em HTML e PDF com tags são obrigatórios |
| A17 | Revisar sugestão de membro | Biblioteca | Aceitar, pedir ajuste ou recusar, com mensagem ao membro |

O back-office é desenhado para desktop (1024px ou mais) e só no tema claro, com a barra lateral escura. Em telas menores, ele mostra um aviso pedindo uma tela maior.

### Páginas legais

Política de Privacidade, Termos de Uso e Declaração de Acessibilidade ficam no rodapé de todas as páginas do site, junto com "Preferências de cookies", que reabre o banner.

Os textos do Figma são um **rascunho para revisão jurídica (versão 0.1)**. Eles descrevem exatamente o que o produto faz: dados, bases legais, prazos e direitos. Se o produto mudar, o texto muda junto.

Regras para o código:

- Guardar cada versão publicada com data.
- Gravar a versão aceita em `consents.policy_version`.
- Avisar por e-mail quando houver mudança relevante.

### Página 403

Aparece quando a sessão existe, mas o papel não alcança a rota (por exemplo, um membro tentando abrir `/admin`), ou quando falta 2FA na equipe. Já a falta de login leva a `/entrar?next=…`.

### E-mails do sistema (página 07 do Figma)

São seis e-mails, de E01 a E06: verificar e-mail, redefinir senha, convite de editor, reunião confirmada, resposta a pedido LGPD e confirmar newsletter.

Regras de implementação:

- Usar React Email (ou MJML), com largura de 600px e estilos inline.
- Usar Arial como fallback, já que nem todo cliente carrega webfonts.
- Fazer o botão como link com fundo, para funcionar em qualquer cliente.
- Mandar uma versão em texto puro junto.
- Links de ação expiram:
  - verificação: 24 horas;
  - senha: 1 hora, uso único;
  - convite: 7 dias;
  - exportação LGPD: 7 dias, exigindo login.
- A newsletter só começa depois do clique de confirmação (confirmação dupla).

### Conexões e reuniões

As Conexões e as reuniões acontecem dentro do Hub Multipolar. Elas não estão ligadas a nenhum evento externo.

- Só quem já tem uma conexão aceita pode propor uma reunião (P07).
- Quem convida sugere data, horário e formato: online, presencial ou "a combinar".
- A outra parte pode aceitar, sugerir outro horário ou sugerir outro formato (P23). Cada mudança vira uma contraproposta e passa a vez para quem propôs.
- A reunião só fica **confirmada** quando os dois concordam e o formato está definido.
- Online: o link da sala, com legenda, é gerado na confirmação. Presencial: o local é combinado entre as partes, e o instituto não define mesa nem rodada.
- Horários aparecem no fuso de cada participante.
- Tabela `meetings`. O trigger `guard_meeting` controla de quem é a vez de responder. Tudo isso está testado.

### Página Contato

O formulário tem os campos nome, e-mail, organização (opcional), assunto (grupo de rádio com 6 opções) e mensagem (máximo de 2000 caracteres). O assunto define o destinatário:

| Assunto | Destino |
|---|---|
| Pesquisa e parcerias, Seja pesquisador, Outro | contato@ |
| Imprensa | imprensa@ |
| Cooperativa de Dados | contato@ |
| Privacidade (LGPD) | privacidade@ |

Comportamento:

- O envio grava em `contact_messages` e mostra o estado "Mensagem enviada" com protocolo.
- O anti-spam usa honeypot e limite de 5 envios por IP por hora. Não use CAPTCHA visual, porque ele é uma barreira de acessibilidade.

## 5. Papéis e permissões

| Capacidade | Visitante | Membro | Pesquisador | Editor (2FA) | Admin (2FA) |
|---|:-:|:-:|:-:|:-:|:-:|
| Ler Observatório, Biblioteca, Radar, Agenda | ✓ | ✓ | ✓ | ✓ | ✓ |
| Conexões, Calculadora, inscrição em eventos | | ✓ | ✓ | ✓ | ✓ |
| Responder na Ágora | | ✓ | ✓ | ✓ | ✓ |
| Criar tópico na Ágora | | | ✓ | ✓ | ✓ |
| Enviar dados à Cooperativa (com consentimento) | | ✓ | ✓ | ✓ | ✓ |
| Criar, revisar e publicar conteúdo; agenda; moderação | | | | ✓ | ✓ |
| Importar e publicar dados do Observatório | | | | ✓ | ✓ |
| Criar fonte de dados, trocar papéis, LGPD, auditoria | | | | | ✓ |

- Os papéis ficam em `user_roles` e só mudam pela função `set_role()`, que é auditada.
- Pesquisador exige ORCID ou Lattes e aprovação de um admin.
- Editor e admin precisam de sessão `aal2` (MFA). Sem ela, as policies negam o acesso. Isso está testado.
- O middleware do Next.js também barra `/admin` para quem não tem o papel. A RLS é a garantia real.

## 6. Autenticação

- Os provedores são e-mail e senha, Google e LinkedIn (OIDC). Use PKCE e `/auth/callback`.
- **Cadastro em 3 passos:**
  1. Conta.
  2. Perfil (tipo: estúdio, fundo, governo, pesquisa ou outro).
  3. Consentimentos. As caixas começam desmarcadas. Termos, Privacidade e 18+ são obrigatórios; os demais são opcionais.
- Cada marcação vira uma linha em `consents`, com `policy_version`.
- **Senha:** mínimo de 10 caracteres, verificação contra vazamentos (opção do Supabase), sem regras de composição. O campo deve aceitar colar e gerenciador de senhas (WCAG 3.3.8).
- **Recuperar senha:** a resposta é sempre neutra, para não revelar se o e-mail existe.
- **MFA:** obrigatório para editor e admin. O `/admin` pede o segundo fator antes de abrir.

## 7. Dados do Observatório

| Fonte | Método | Frequência | Observação |
|---|---|---|---|
| BCB PTAX (API Olinda) | API | diária | Câmbio para converter valores |
| Banco Mundial API v2 | API | trimestral | PIB, população, internet; CC BY 4.0 |
| Comex Stat (MDIC) | API | mensal | Bens ligados a games; NCMs definidos no admin |
| IBGE SIDRA | API | conforme divulgação | Indicadores brasileiros |
| Steam Web API | API | diária | Respeitar os termos de uso; não revender dados |
| Newzoo e relatórios pagos | MANUAL | anual | Só números públicos, com link e data; nunca redistribuir o relatório |
| Abragames / pesquisas setoriais | CSV | anual | **Licença a confirmar** antes de publicar |
| Cooperativa de Dados | COOPERATIVA | trimestral | Só agregados com 5+ participantes (view `coop_aggregates`) |

**Pipeline:**

1. Supabase Cron chama a Edge Function `sync-sources`. CSV e MANUAL entram por upload no bucket privado `imports`.
2. As linhas vão para `import_rows`, com validação.
3. Um editor aprova ou rejeita linha a linha em `/admin/observatorio/importar`.
4. `publish_import()` grava em `series_points`. A função recusa publicar se a licença da fonte não estiver como `ok` ou se houver linha pendente.
5. `revalidateTag('series')` atualiza o Hub, e tudo fica registrado em `audit_log`.

Antes de codar cada conector, confira na documentação oficial de cada API o endpoint, os parâmetros e os limites de uso. Séries de demonstração ficam com `illustrative = true`, e a UI mostra o selo "DADO ILUSTRATIVO".

## 8. LGPD

| Item | Como o produto atende |
|---|---|
| Bases legais (art. 7º) | Registro das operações em `/admin/privacidade` (ROPA). Conta e login: execução de contrato. Logs de acesso: obrigação legal. Perfil visível, Cooperativa, newsletter e medição: consentimento. Contato: pedido do titular. |
| Minimização | Sem CPF, sem data de nascimento e sem telefone. Na Cooperativa, o CNPJ é descartado na importação. |
| Consentimento granular | Caixas desmarcadas; histórico imutável em `consents`; revogar é tão fácil quanto consentir (Central de Privacidade). |
| Cookies | Antes da escolha, só cookies essenciais. Banner com "Aceitar" e "Recusar" de mesmo peso. Medição de audiência só após consentimento, de preferência com ferramenta sem cookies. |
| Direitos do titular (art. 18) | A Central de Privacidade permite baixar os dados (Edge Function `export-my-data`, JSON), corrigir, revogar e excluir a conta (`delete-account`, que cascateia). Os pedidos ficam em `privacy_requests`, com prazo de 15 dias (art. 19, II). |
| Encarregado | A Res. CD/ANPD 2/2022 permite que agentes de pequeno porte dispensem a indicação, mas é preciso manter um canal: privacidade@inbe.gg (**placeholder**). |
| Incidentes | Quando houver risco ou dano relevante, comunicar a ANPD e os titulares em 3 dias úteis (Res. CD/ANPD 15/2024). O registro fica em `security_incidents` por no mínimo 5 anos. |
| Logs de acesso | Marco Civil, art. 15: 6 meses, sob sigilo (`access_logs`, apagados por `run_retention()`). **Validar com advogado** se a obrigação se aplica a uma associação sem fins lucrativos. Na dúvida, manter. |
| Retenção | Contato: 12 meses. Pedidos de acessibilidade em eventos: 30 dias após o evento. Conta: até a exclusão. |
| Transferência internacional | Supabase em São Paulo e Vercel em `gru1`. Se algum fornecedor processar dados fora do Brasil (e-mail, analytics), seguir a Res. CD/ANPD 19/2024. |
| Menores (ECA Digital, Lei 15.211/2025) | O Hub é só para maiores de 18. Hoje isso é feito por autodeclaração no cadastro. **Validar com advogado** se a autodeclaração basta para este serviço. |

## 9. Acessibilidade

O alvo é WCAG 2.2 AA, ABNT NBR 17225:2025 e LBI (art. 63). O detalhe anotado está no Figma, página 05, quadro "Acessibilidade anotada".

- **Estrutura da página:**
  - Landmarks `header`, `nav` e `main`.
  - Link "Pular para o conteúdo".
  - Um `h1` por página.
  - `<html lang="pt-BR">`.
- **Foco:**
  - Foco visível de 2px em `var(--focus)`, que nunca some atrás da topbar.
  - A ordem do DOM segue a ordem visual.
- **Teclado:**
  - Tudo opera por teclado.
  - Modais prendem o foco, fecham com Esc e devolvem o foco ao gatilho.
- **Alvos de toque:** 44px no mínimo (a norma pede 24).
- **Contraste:** 4.5:1 para texto e 3:1 para componentes. Os tokens já foram auditados nos dois temas.
- **Gráficos e mapa:** sempre com tabela equivalente. A cor nunca é o único sinal.
- **Formulários:**
  - `label` visível.
  - Erro em texto e ícone, ligado por `aria-describedby`.
  - Resumo de erros com foco.
- **Movimento:** com `prefers-reduced-motion`, sem pin, scrub nem loops. Animação automática com mais de 5 segundos tem botão de pausa.
- **Zoom e reflow:** a página funciona com zoom de 200% e em 320px de largura.
- **Conteúdo:**
  - O editor de matérias bloqueia a publicação sem texto alternativo e sem o checklist (constraint `publish_requires_a11y`, testada).
  - Uma sala ao vivo só é publicada com legenda (constraint `publish_requires_captions`).
  - Os PDFs da Biblioteca precisam ter tags.
- **Como testar:**
  - axe no CI (zero violações sérias).
  - Navegação só por teclado em todas as rotas.
  - Leitor de tela (NVDA e VoiceOver) nos fluxos de cadastro, contato e Observatório.

## 10. Motion (GSAP)

As especificações estão no Figma, página 02:

- **Home:** M01 a M10.
- **Hub:** H01 e H02.
- **Instituto:** I01 a I06.
- **Contato:** C01 a C03.

Há snippets de referência para o hero e para o subnav fixo do Instituto.

Regras:

- Use `useGSAP` com escopo por seção e limpeza automática.
- Coloque toda timeline dentro de `gsap.matchMedia()` com dois ramos: `(prefers-reduced-motion: no-preference)` e o fallback reduzido.
- Anime só `transform` e `opacity`. Para valores contínuos, use `quickTo`.
- No Hub, não há scroll-jacking. Só microinterações de 150 a 350 ms.

## 11. Segurança

- RLS em todas as tabelas, testada.
- A `service_role` só é usada em Edge Functions e no servidor, nunca no cliente.
- CSP restritiva e cookies `HttpOnly`, `Secure` e `SameSite=Lax`.
- Rate limit em login, cadastro, contato e recuperação de senha.
- `audit_log` só aceita inserção. Um trigger bloqueia update e delete, inclusive pelo dono do banco.
- Dependências fixadas, com Dependabot ativo.

**Datas na interface:**

- Datas do ano corrente aparecem como dia e mês abreviado em maiúsculas: `13 SET`.
- Datas de outro ano aparecem só com o ano: `2028`.
- A regra é relativa à data de hoje. Use uma função única, `formatDate(date)`, com `Intl.DateTimeFormat('pt-BR')`, que remove o ponto do mês e passa para maiúsculas. Não use Q1–Q4 nem S1–S2.
- Exceções, onde a pessoa precisa da data exata:
  - reuniões, salas da Ágora e inscrições;
  - prazos (LGPD, incidentes, links de e-mail);
  - tabelas do back-office;
  - data de versão das páginas legais.
  Nesses casos, mostre dia, mês e, se for de outro ano, o ano (`18 FEV 2027`).
- Para leitores de tela, use sempre `<time dateTime="2027-02-18">`.

## 12. Ordem de construção

1. Tokens, fontes, layout base, header e footer, tema claro e escuro, link de pular.
2. Supabase: migração, Auth com os 3 provedores, cadastro em 3 passos, Central de Privacidade.
3. Site: Home, Instituto e Contato, com GSAP e reduced motion.
4. Hub: Observatório (com tabela equivalente), Biblioteca, Radar, Simpósios.
5. Admin: Matérias, Editor, Observatório (fontes e importação), Agenda.
6. Hub para membros: Conexões, Ágora, Calculadora; moderação.
7. Admin: Usuários, Privacidade, Auditoria; cron de retenção.
8. Auditoria final: axe, teclado, leitor de tela, Lighthouse e revisão jurídica dos textos.

**Definition of done de cada tela:**

- Bate com o Figma nos dois temas e em 390, 834 e 1440px.
- axe sem violações.
- Funciona só com teclado.
- Respeita reduced motion.
- A RLS cobre todos os dados que a tela lê ou grava.

## 13. Pendências do autor

- [ ] Validar com advogado os rascunhos de Política de Privacidade, Termos de Uso e Declaração de Acessibilidade (Figma, página 01), a autodeclaração 18+ (ECA Digital) e a aplicação do art. 15 do Marco Civil.
- [ ] Definir os e-mails reais (contato@, imprensa@, privacidade@). Os atuais são placeholders.
- [ ] Confirmar a licença dos dados da Abragames antes de publicar.
- [ ] Substituir os dados ilustrativos do protótipo por séries reais e tirar o selo.
- [ ] Anunciar os conselheiros só após o aceite formal.
- [ ] Resolver os comentários do Google Doc.
- [ ] No Figma, os popups (página 06) não abrem por clique no protótipo, porque o Figma só navega dentro da mesma página. O gatilho de cada um está na tabela da página 05.

## 14. Referências legais

- Lei 13.709/2018 (LGPD), arts. 6º, 7º, 11, 18, 19, 41 e 48.
- Res. CD/ANPD 2/2022 (agentes de pequeno porte).
- Res. CD/ANPD 15/2024 (comunicação de incidentes).
- Res. CD/ANPD 19/2024 (transferência internacional).
- Lei 12.965/2014 (Marco Civil da Internet), art. 15.
- Lei 15.211/2025 (ECA Digital).
- Lei 14.852/2024 (Marco Legal dos Games).
- Lei 13.146/2015 (LBI), art. 63.
- ABNT NBR 17225:2025.
- W3C WCAG 2.2.
