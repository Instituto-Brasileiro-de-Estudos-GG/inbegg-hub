import type { Metadata, Viewport } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import "@fontsource/big-shoulders-display/latin-900";
import "@/styles/globals.css";
import { Suspense } from "react";
import { themeScript } from "@/lib/theme-script";
import { CookieConsent } from "@/components/ui/CookieConsent";

export const metadata: Metadata = {
  title: {
    default: "InBEGG · Instituto Brasileiro de Estudos em Games",
    template: "%s · InBEGG",
  },
  description:
    "Observatório independente que conecta o Brasil aos mercados do Sul Global na economia dos jogos: dados abertos, pesquisa aplicada e rotas de cooperação.",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f3f2ee" },
    { media: "(prefers-color-scheme: dark)", color: "#08090b" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={`${GeistSans.variable} ${GeistMono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <a className="skip-link" href="#conteudo">
          Pular para o conteúdo
        </a>
        {children}
        <Suspense>
          <CookieConsent />
        </Suspense>
      </body>
    </html>
  );
}
