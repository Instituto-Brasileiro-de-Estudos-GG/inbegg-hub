// Checagem de acessibilidade com axe (WCAG 2.2 AA) nas páginas do site.
// Uso: npm run build && npm run start  (em outro terminal)  →  npm run test:a11y
// Primeira vez: npx playwright install chromium
import { chromium } from "playwright";
import AxeBuilder from "@axe-core/playwright";

const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const PAGES = ["/", "/instituto", "/contato", "/hub/observatorio", "/hub/observatorio?modal=tabela", "/hub/observatorio?modal=busca", "/hub/conexoes"];
const THEMES = ["light", "dark"];

const browser = await chromium.launch(
  process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH, args: ["--no-sandbox", "--no-proxy-server"] } : {},
);
let failures = 0;
for (const path of PAGES) {
  for (const scheme of THEMES) {
    // reduced motion: o axe avalia o estado final, sem textos no meio da animação
    const ctx = await browser.newContext({ colorScheme: scheme, reducedMotion: "reduce" });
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
