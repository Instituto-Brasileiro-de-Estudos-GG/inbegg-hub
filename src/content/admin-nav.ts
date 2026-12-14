// Barra lateral do back-office (Figma 04 · Admin). adminOnly: só o papel admin vê (SPEC §5).
export type AdminNavItem = { href: string; label: string; crumb: string[]; adminOnly?: boolean; stage3?: boolean };
export const adminNav: { group: string; items: AdminNavItem[] }[] = [
  { group: "Visão geral", items: [{ href: "/admin", label: "Painel", crumb: ["Painel"] }] },
  {
    group: "Conteúdo",
    items: [
      { href: "/admin/materias", label: "Matérias", crumb: ["Conteúdo", "Matérias"] },
      { href: "/admin/biblioteca", label: "Biblioteca", crumb: ["Conteúdo", "Biblioteca"] },
      { href: "/admin/agenda", label: "Agenda e salas", crumb: ["Conteúdo", "Agenda e salas"] },
    ],
  },
  {
    group: "Observatório",
    items: [
      { href: "/admin/observatorio/fontes", label: "Fontes e séries", crumb: ["Observatório", "Fontes e séries"] },
      { href: "/admin/observatorio/importar", label: "Importar e revisar", crumb: ["Observatório", "Importar"] },
      { href: "/admin/radar", label: "Radar Regulatório", crumb: ["Observatório", "Radar"] },
    ],
  },
  {
    group: "Comunidade",
    items: [
      { href: "/admin/usuarios", label: "Usuários e papéis", crumb: ["Comunidade", "Usuários"], adminOnly: true, stage3: true },
      { href: "/admin/moderacao", label: "Moderação", crumb: ["Comunidade", "Moderação"], stage3: true },
    ],
  },
  {
    group: "Conformidade",
    items: [
      { href: "/admin/privacidade", label: "Privacidade (LGPD)", crumb: ["Conformidade", "Privacidade"], adminOnly: true, stage3: true },
      { href: "/admin/auditoria", label: "Auditoria", crumb: ["Conformidade", "Auditoria"], adminOnly: true },
    ],
  },
];
export const allAdminItems = adminNav.flatMap((g) => g.items);
