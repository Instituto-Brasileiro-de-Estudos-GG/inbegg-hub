"use client";

import { useState } from "react";

/** Compartilhar (Figma 75:37663 · aside): LinkedIn, copiar link e e-mail. Sem rastreamento. */
export function ShareLinks({ path, title }: { path: string; title: string }) {
  const [copied, setCopied] = useState(false);
  const url = `https://inbe.gg${path}`;
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    } catch {
      setCopied(false);
    }
  };
  return (
    <ul className="pshare mono">
      <li>
        <a href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`} target="_blank" rel="noopener noreferrer">
          LinkedIn<span className="sr-only"> (abre em nova aba)</span>
        </a>
      </li>
      <li>
        <button type="button" onClick={copy}>
          {copied ? "Link copiado ✓" : "Copiar link"}
        </button>
        <span className="sr-only" role="status">
          {copied ? "Link copiado" : ""}
        </span>
      </li>
      <li>
        <a href={`mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(url)}`}>E-mail</a>
      </li>
    </ul>
  );
}
