"use client";

import { useEffect, useState } from "react";

type Theme = "light" | "dark";

function currentTheme(): Theme {
  const attr = document.documentElement.getAttribute("data-theme");
  if (attr === "light" || attr === "dark") return attr;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

/** Figma CMP · Theme Toggle 18:268. Botão com aria-pressed; escolha em localStorage. */
export function ThemeToggle() {
  const [theme, setTheme] = useState<Theme | null>(null);

  useEffect(() => setTheme(currentTheme()), []);

  const toggle = () => {
    const next: Theme = currentTheme() === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    try {
      localStorage.setItem("inbegg-theme", next);
    } catch {
      /* navegação privada: segue sem salvar */
    }
    setTheme(next);
  };

  return (
    <button
      type="button"
      className="theme-toggle"
      aria-pressed={theme === "dark"}
      onClick={toggle}
    >
      <span className="sr-only">Tema escuro: </span>
      <span className="theme-toggle__opt" data-on={theme !== "dark"}>
        <span aria-hidden="true">☀</span> Light
      </span>
      <span className="theme-toggle__opt" data-on={theme === "dark"}>
        <span aria-hidden="true">◐</span> Dark
      </span>
    </button>
  );
}
