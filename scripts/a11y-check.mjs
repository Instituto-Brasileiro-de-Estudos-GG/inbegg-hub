// Checagem de acessibilidade com axe (WCAG 2.2 AA) nas páginas do site.
// Uso: npm run build && npm run start  (em outro terminal)  →  npm run test:a11y
// Primeira vez: npx playwright install chromium
import { chromium } from "playwright";
import AxeBuilder from "@axe-core/playwright";

const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const PAGES = ["/", "/entrar", "/entrar/2fa", "/cadastro", "/recuperar-senha", "/verificar-email?email=ana@estudio.com.br", "/boas-vindas", "/privacidade", "/termos", "/acessibilidade", "/?modal=cookies", "/?modal=manifesto", "/instituto", "/contato", "/publicacoes", "/publicacoes/gargalos-da-dolarizacao", "/publicacoes/eca-digital-loot-boxes", "/hub/radar?modal=norma&id=in-proga", "/hub/observatorio", "/hub/observatorio?modal=tabela", "/hub/observatorio?modal=busca", "/hub/observatorio?modal=entrar", "/hub/biblioteca", "/hub/biblioteca?modal=documento&id=nieborg-poell", "/hub/biblioteca?modal=sugerir", "/hub/radar", "/hub/radar?modal=norma&id=eca-digital", "/hub/radar?modal=alertas", "/hub/simposios", "/hub/simposios?modal=inscricao&id=forum-1", "/hub/simposios?modal=gravacao", "/hub/conexoes", "/hub/conexoes?modal=perfil&id=mandacaru", "/hub/conexoes?modal=conectar&id=savana", "/hub/conexoes?modal=reuniao&id=savana", "/hub/conexoes?modal=responder&id=m2", "/hub/conexoes?modal=remover&id=kopi", "/hub/conexoes?modal=denunciar", "/hub/agora", "/hub/agora?modal=sala", "/hub/agora?modal=debate&id=ip-vs-pagamentos", "/hub/agora?modal=novo-debate", "/hub/calculadora", "/hub/calculadora?modal=cooperativa", "/hub/conta", "/hub/privacidade", "/hub/observatorio?modal=verificacao", "/hub/observatorio?modal=sessao-expirada"];
// back-office: roda logado como admin com 2FA feito (sessão de demonstração)
const ADMIN_PAGES = ["/admin", "/admin/materias", "/admin/materias?modal=nova-materia", "/admin/materias?modal=excluir&id=gargalos-da-dolarizacao", "/admin/materias/editar?id=gargalos-da-dolarizacao", "/admin/materias/editar?id=gargalos-da-dolarizacao&modal=publicar", "/admin/materias/editar?id=gargalos-da-dolarizacao&modal=versoes", "/admin/observatorio/fontes", "/admin/observatorio/fontes?modal=nova-fonte", "/admin/observatorio/fontes?modal=fonte&id=worldbank", "/admin/observatorio/importar", "/admin/observatorio/importar?modal=importar", "/admin/agenda", "/admin/agenda?modal=nova-sala", "/admin/biblioteca", "/admin/biblioteca?modal=novo-item", "/admin/biblioteca?modal=sugestao&id=sug-ufrgs", "/admin/radar", "/admin/auditoria", "/admin/auditoria?modal=auditoria&id=x", "/admin/usuarios", "/admin/usuarios?modal=convidar", "/admin/usuarios?modal=pesquisador&id=rafael", "/admin/usuarios?modal=acesso&id=priya", "/admin/moderacao", "/admin/moderacao?modal=suspender&id=128", "/admin/privacidade", "/admin/privacidade?modal=pedido&id=041", "/admin/privacidade?modal=incidente", "/admin/materias/editar?id=gargalos-da-dolarizacao&modal=previa"];
const ALL = [...PAGES.map((p) => [p, false]), ...ADMIN_PAGES.map((p) => [p, true])];
const THEMES = ["light", "dark"];

const browser = await chromium.launch(
  process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH, args: ["--no-sandbox", "--no-proxy-server"] } : {},
);
let failures = 0;
for (const [path, asAdmin] of ALL) {
  for (const scheme of THEMES) {
    // reduced motion: o axe avalia o estado final, sem textos no meio da animação
    const ctx = await browser.newContext({ colorScheme: scheme, reducedMotion: "reduce" });
    if (asAdmin)
      await ctx.addInitScript(() => {
        localStorage.setItem("inbegg-demo-role", "admin");
        sessionStorage.setItem("inbegg-demo-mfa", "1");
      });
    const page = await ctx.newPage();
    await page.goto(BASE + path, { waitUntil: "load" });
    await page.waitForTimeout(800); // deixa terminar o fade de entrada (H01, 0,2 s em reduced motion)
    const res = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
    const serious = res.violations.filter((v) => ["serious", "critical"].includes(v.impact ?? ""));
    console.log(`${path} [${scheme}] — ${res.violations.length} violações (${serious.length} sérias/críticas)`);
    for (const v of res.violations) {
      console.log(`  • ${v.impact} · ${v.id}: ${v.help}`);
      for (const n of v.nodes.slice(0, 3)) console.log(`      ${n.target.join(" ")}`);
    }
    failures += serious.length;
    await ctx.close();
  }
}
await browser.close();
process.exit(failures ? 1 : 0);
