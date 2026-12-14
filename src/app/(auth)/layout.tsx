import Link from "next/link";
import { HubProviders } from "@/components/hub/HubProviders";
import { Logo } from "@/components/ui/Logo";
import { HeroArt } from "@/components/site/home/HeroArt";
import "@/styles/site.css";
import "@/styles/hub.css";
import "@/styles/auth.css";

/** Casca das telas de conta (Figma 03 · Auth): painel escuro à esquerda, formulário à direita. */
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <HubProviders>
      <div className="auth">
        <div className="auth__panel" data-theme="dark">
          <Link href="/" className="auth__logo" aria-label="InBEGG, página inicial">
            <Logo />
          </Link>
          <div className="auth__art" aria-hidden="true">
            <HeroArt />
          </div>
          <div className="auth__claim">
            <p className="display auth__hub">
              Hub
              <br />
              Multipolar
            </p>
            <p className="auth__tagline">Dados, conexões e debate sobre a economia dos games no Sul Global.</p>
          </div>
          <p className="mono auth__secure">Conexão segura · TLS</p>
        </div>
        <div className="auth__side">
          <main id="conteudo" tabIndex={-1} className="auth__main">
            {children}
          </main>
          <footer className="auth__footer">
            <ul>
              <li>
                <Link href="/termos">Termos de Uso</Link>
              </li>
              <li>
                <Link href="/privacidade">Política de Privacidade</Link>
              </li>
              <li>
                <Link href="/acessibilidade">Declaração de Acessibilidade</Link>
              </li>
            </ul>
          </footer>
        </div>
      </div>
    </HubProviders>
  );
}
