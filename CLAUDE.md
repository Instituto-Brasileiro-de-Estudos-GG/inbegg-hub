# CLAUDE.md · InBEGG Hub

Projeto de TCC: site institucional, Hub Multipolar e back-office do Instituto Brasileiro de Estudos em Games. Leia `docs/SPEC.md` antes de qualquer tarefa; ele é a fonte de verdade.

## Stack
Next.js 15 (App Router, TypeScript estrito) · Supabase (Postgres + RLS, Auth, Storage, Edge Functions, Cron) · GSAP 3 com `@gsap/react` · CSS com `src/styles/tokens.css` · Vitest, Playwright e axe.

## Figma
- Arquivo "HUBrics InBEGG", fileKey `NWLcW5988T5xfbKH0C2CUG`.
- Páginas:
  - 00: Design System.
  - 01: Site e Hub (light e dark).
  - 02: Motion Spec.
  - 03: Auth, LGPD e Responsivo.
  - 04: Admin.
  - 05: Handoff (rotas, componentes, tokens, acessibilidade, dados, popups).
  - 06: Popups e estados do Hub.
- Antes de construir uma tela, abra o nó indicado em SPEC.md §4 e siga medidas, textos e estados. Se o Figma e o SPEC divergirem, pergunte.

## Comandos
```bash
npm run dev            # Next.js em http://localhost:3000
npm run build          # build de produção
npm run typecheck      # TypeScript
npm run test:a11y      # axe nas páginas (precisa de `npm run start` rodando)
supabase start         # stack local
supabase db reset      # aplica migrations
# testes de RLS em Postgres puro (sem Supabase):
psql -d teste -f supabase/tests/00_supabase_stub.sql -f supabase/migrations/20261207000000_init.sql -f supabase/tests/01_rls_tests.sql
```

## Regras que não se negociam
1. **RLS é a segurança.** Nunca use `service_role` no cliente. Toda tabela nova entra com RLS e com um teste em `supabase/tests`.
2. **Sem dado inventado.** Série sem fonte não vai ao ar. Dado de demonstração usa `illustrative = true` e mostra o selo "DADO ILUSTRATIVO". Fonte com licença `a_confirmar` não publica.
3. **Acessibilidade WCAG 2.2 AA** em toda tela:
   - Landmarks e link "Pular para o conteúdo".
   - Foco visível; tudo opera por teclado.
   - Tabela equivalente para gráficos e mapas.
   - Labels visíveis; erro em texto e ícone.
   - Alvos de 44px; respeitar reduced motion.
   - Rodar axe antes de dar a tarefa por pronta.
4. **LGPD:**
   - Consentimentos desmarcados, gravados em `consents`.
   - Nada de cookie não essencial antes da escolha.
   - Coletar o mínimo de dados.
   - Os direitos do art. 18 funcionam pela Central de Privacidade.
   - Nunca logar dados pessoais em console ou analytics.
5. **Motion:**
   - GSAP só com `useGSAP` e escopo por seção.
   - Toda timeline dentro de `gsap.matchMedia()` com um ramo para reduced motion.
   - Animar só `transform` e `opacity`.
   - Sem scroll-jacking no Hub.
6. **Popups:**
   - Um componente `Dialog` com as variantes modal, drawer, sheet e palette.
   - Estado na URL.
   - Foco preso; Esc fecha; o foco volta ao gatilho.
7. **Tokens:** cores só por variável CSS. Nada de hex solto em componente.
8. **Textos em pt-BR**, sentence case no corpo e caixa alta só em rótulos mono e títulos display, como no Figma.

## Convenções
- Componentes em `src/components/{ui,site,hub,admin}`. Use nomes em inglês no código e textos em português na UI.
- Server Components por padrão; `"use client"` só onde há interação ou GSAP.
- Mutações via Server Actions com validação Zod. Erros de RLS viram mensagem amigável.
- Toda ação administrativa chama `log_action()`, ou passa por uma função que já chama.

## Pendências do autor (não resolver sozinho)
- Revisão jurídica: Termos, Privacidade, ECA Digital (18+) e Marco Civil art. 15.
- E-mails reais (os atuais são placeholders).
- Licença dos dados Abragames.
- Nomes de conselheiros: só depois do aceite.
