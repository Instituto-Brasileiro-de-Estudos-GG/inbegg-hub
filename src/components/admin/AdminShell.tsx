"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Logo } from "@/components/ui/Logo";
import { adminNav, allAdminItems } from "@/content/admin-nav";
import { isStaff, roleLabel, useSession } from "@/lib/demo/session";
import { AdminStoreProvider, useAdmin } from "@/lib/admin/store";

/**
 * Casca do /admin. Portão (SPEC §5 e §6): sem sessão → /entrar?next=; sem 2FA nesta sessão → /entrar/2fa;
 * sem papel de equipe → 403. Com o Supabase, o mesmo portão roda no servidor (forbidden()) e na RLS.
 */
export function AdminShell({ children }: { children: React.ReactNode }) {
  const { role, ready, mfa } = useSession();
  const router = useRouter();
  const pathname = usePathname();
  const needsLogin = ready && role === "visitante";
  const needsMfa = ready && isStaff(role) && !mfa;

  useEffect(() => {
    if (needsLogin) router.replace(`/entrar?next=${encodeURIComponent(pathname)}`);
    else if (needsMfa) router.replace(`/entrar/2fa?next=${encodeURIComponent(pathname)}`);
  }, [needsLogin, needsMfa, pathname, router]);

  if (!ready || needsLogin || needsMfa)
    return (
      <div className="adm-wait" aria-busy="true">
        <p className="mono">Verificando acesso…</p>
      </div>
    );
  if (!isStaff(role)) return <Forbidden />;
  const item = allAdminItems.find((i) => (i.href === "/admin" ? pathname === "/admin" : pathname.startsWith(i.href)));
  if (item?.adminOnly && role !== "admin") return <Forbidden area={item.label} />;

  return (
    <AdminStoreProvider>
      <div className="adm" data-theme="light">
        <AdminSidebar />
        <div className="adm__body">
          <AdminTopbar />
          <main id="conteudo" tabIndex={-1} className="adm__main">
            <StorageWarning />
            {children}
          </main>
        </div>
        <div className="adm-small" role="note">
          <p className="mono adm-small__eyebrow">Back-office</p>
          <p>O painel é feito para telas de 1024px ou mais. Abra num computador ou amplie a janela.</p>
          <Link href="/hub/observatorio" className="btn btn--outline">
            Voltar ao Hub
          </Link>
        </div>
      </div>
    </AdminStoreProvider>
  );
}

function AdminSidebar() {
  const pathname = usePathname();
  const { role, user, signOut } = useSession();
  const router = useRouter();
  return (
    <aside className="adm-side" data-theme="dark" aria-label="Back-office">
      <Link href="/admin" className="adm-side__logo" aria-label="Painel do back-office">
        <Logo />
      </Link>
      <p className="mono adm-side__env">Admin · demonstração</p>
      <nav aria-label="Seções do back-office" className="adm-side__nav">
        {adminNav.map((g) => {
          const items = g.items.filter((i) => !i.adminOnly || role === "admin");
          if (!items.length) return null;
          return (
            <div key={g.group}>
              <p className="mono adm-side__group" id={`nav-${g.group}`}>
                {g.group}
              </p>
              <ul aria-labelledby={`nav-${g.group}`}>
                {items.map((i) => {
                  const active = i.href === "/admin" ? pathname === "/admin" : pathname.startsWith(i.href);
                  return (
                    <li key={i.href}>
                      <Link href={i.href} className="adm-side__link" aria-current={active ? "page" : undefined}>
                        {i.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </nav>
      <div className="adm-side__who mono">
        <p>
          {user.name.split(" ")[0]} {user.name.split(" ")[1]?.[0] ? `${user.name.split(" ")[1]![0]}.` : ""} · {roleLabel[role]}
        </p>
        <button
          type="button"
          className="adm-side__out"
          onClick={() => {
            signOut();
            router.push("/");
          }}
        >
          Sair
        </button>
      </div>
    </aside>
  );
}

function AdminTopbar() {
  const pathname = usePathname();
  const { role } = useSession();
  const { db } = useAdmin();
  const item = allAdminItems.find((i) => (i.href === "/admin" ? pathname === "/admin" : pathname.startsWith(i.href)));
  const crumb = [...(item?.crumb ?? []), ...(pathname.endsWith("/editar") ? ["Editar"] : [])];
  const [q, setQ] = useState("");
  const results = useMemo(() => {
    const t = q.trim().toLowerCase();
    if (t.length < 2) return [];
    const pages = allAdminItems.filter((i) => (!i.adminOnly || role === "admin") && i.label.toLowerCase().includes(t)).map((i) => ({ href: i.href, label: i.label, kind: "Seção" }));
    const arts = db.articles.filter((a) => a.title.toLowerCase().includes(t)).map((a) => ({ href: `/admin/materias/editar?id=${a.id}`, label: a.title, kind: "Matéria" }));
    const srcs = db.sources.filter((s) => `${s.series} ${s.provider}`.toLowerCase().includes(t)).map((s) => ({ href: `/admin/observatorio/fontes?modal=fonte&id=${s.id}`, label: s.series, kind: "Fonte" }));
    return [...pages, ...arts, ...srcs].slice(0, 8);
  }, [q, db, role]);

  useEffect(() => setQ(""), [pathname]);

  return (
    <header className="adm-top">
      <nav aria-label="Você está em" className="breadcrumb mono adm-top__crumbs">
        <ol>
          <li>
            <Link href="/admin">/Admin</Link>
          </li>
          {crumb.map((c, i) => (
            <li key={c} aria-current={i === crumb.length - 1 ? "page" : undefined}>
              {c}
            </li>
          ))}
        </ol>
      </nav>
      <div className="adm-search" role="search">
        <label htmlFor="adm-q" className="sr-only">
          Buscar no admin
        </label>
        <span aria-hidden="true">⌕</span>
        <input id="adm-q" type="search" placeholder="Buscar no admin" value={q} onChange={(e) => setQ(e.target.value)} autoComplete="off" aria-describedby="adm-q-n" />
        <p id="adm-q-n" className="sr-only" aria-live="polite">
          {q.trim().length >= 2 ? `${results.length} resultados` : ""}
        </p>
        {results.length > 0 && (
          <ul className="adm-search__list">
            {results.map((r) => (
              <li key={r.href}>
                <Link href={r.href} className="adm-search__item">
                  <span className="mono adm-search__kind">{r.kind}</span> {r.label}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
      <Link href="/" className="mono adm-top__site" target="_blank" rel="noopener">
        Ver site <span aria-hidden="true">↗</span>
        <span className="sr-only"> (abre em nova aba)</span>
      </Link>
    </header>
  );
}

function Forbidden({ area }: { area?: string }) {
  const { role, user, signOut } = useSession();
  const router = useRouter();
  const pathname = usePathname();
  // troca de conta: sai da sessão atual e volta ao login com o destino guardado
  const switchAccount = () => {
    signOut();
    router.push(`/entrar?next=${encodeURIComponent(pathname)}`);
  };
  return (
    <main id="conteudo" tabIndex={-1} className="adm-403">
      <section className="s403" aria-labelledby="s403-t">
        <p className="mono s403__eyebrow">Erro 403 · área restrita</p>
        <h1 id="s403-t" className="display s403__title">
          Acesso negado
        </h1>
        <p className="s403__text">
          {area ? `${area} é só para admins.` : "Esta área é para editores e admins do InBEGG."} Sua conta é de {roleLabel[role].toLowerCase()}, por isso o painel não abre.
        </p>
        <dl className="drawer__meta">
          <div>
            <dt className="mono">Sua conta</dt>
            <dd>
              {user.name} · {roleLabel[role].toLowerCase()}
            </dd>
          </div>
          <div>
            <dt className="mono">Quem libera</dt>
            <dd>Um admin, em Usuários e papéis</dd>
          </div>
        </dl>
        <div className="pdlg__actions">
          <button type="button" className="btn btn--primary" onClick={switchAccount}>
            Entrar com outra conta
          </button>
          <Link href={area ? "/admin" : "/hub/observatorio"} className="btn btn--outline">
            {area ? "Voltar ao painel" : "Voltar ao Hub"}
          </Link>
          <Link href="/contato" className="btn btn--outline">
            Falar com a equipe
          </Link>
        </div>
        <p className="pdlg__note">Na demonstração, entre com admin@inbe.gg ou editor@inbe.gg para ver o painel.</p>
      </section>
    </main>
  );
}

function StorageWarning() {
  const { storageFull } = useAdmin();
  if (!storageFull) return null;
  return (
    <p className="adm-storage" role="alert">
      <span aria-hidden="true">⚠</span> O navegador ficou sem espaço para guardar a demonstração (imagens grandes ocupam muito). As últimas mudanças valem só até fechar a aba. Remova algumas imagens para voltar a salvar.
    </p>
  );
}
