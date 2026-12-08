# InBEGG Hub

Site institucional, Hub Multipolar e back-office do **Instituto Brasileiro de Estudos em Games (InBEGG)**: um observatório independente da economia dos games com foco no BRICS e no Sul Global.

> Projeto de TCC, pós-graduação em Negócios para Jogos Digitais (ESPM), 2026.

## Estado atual

- **Home** do site institucional, nos temas claro e escuro, com animações GSAP/ScrollTrigger.
- Demais páginas, Hub e back-office: especificados no Figma e em [`docs/SPEC.md`](docs/SPEC.md). Ainda não foram construídos.
- Banco: migração Supabase com RLS e testes em [`supabase/`](supabase/).

## Rodar localmente

```bash
npm install
npm run dev           # http://localhost:3000
```

Build e checagem de acessibilidade:

```bash
npm run build && npm run start      # terminal 1
npx playwright install chromium     # só na primeira vez
npm run test:a11y                   # terminal 2: axe (WCAG 2.2 AA) nos dois temas
```

## Stack

Next.js 15 (App Router, TypeScript) · GSAP 3 (ScrollTrigger, SplitText, ScrambleText) com `@gsap/react` · Lenis · Supabase · fontes Geist e Big Shoulders Display (pacotes npm, sem chamada ao Google Fonts).

## Onde está cada coisa

| Caminho | O quê |
|---|---|
| `src/app/(site)/page.tsx` | Home |
| `src/components/site/home/` | Seções da Home (Hero, Ticker, Eixos, Observatório, Publicações, Agenda, Sobre, Hub) |
| `src/content/home.ts` | Textos e números da Home, com fonte citada |
| `src/content/hero-voxels.ts` | Geometria do cubo de voxels, extraída do Figma |
| `src/lib/motion/` | Registro dos plugins GSAP e scroll suave (Lenis) |
| `src/styles/tokens.css` | Cores e medidas geradas das variáveis do Figma |
| `docs/SPEC.md` | Especificação completa (rotas, papéis, LGPD, acessibilidade, dados) |
| `CLAUDE.md` | Regras para desenvolvimento com o Claude Code |

## Movimento e acessibilidade

Toda animação respeita "reduzir movimento" do sistema: sem pin, sem scrub e sem loops. O ticker tem botão de pausa. O efeito de espalhar os cubos só roda com mouse e não aparece em telas de toque.
