"use client";

/** S02 · Carregando: skeleton com aria-busy (o conteúdo anuncia quando chega). */
export function Skeleton({ lines = 4, label = "Carregando" }: { lines?: number; label?: string }) {
  return (
    <div className="skel" aria-busy="true" role="status">
      <span className="sr-only">{label}…</span>
      {Array.from({ length: lines }, (_, i) => (
        <span key={i} className="skel__line" style={{ width: `${90 - ((i * 17) % 40)}%` }} aria-hidden="true" />
      ))}
    </div>
  );
}

/** S03 · Erro ao carregar com tentar de novo (Figma 75:40506). */
export function ErrorState({
  title,
  text,
  onRetry,
  secondary,
}: {
  title: string;
  text: string;
  onRetry: () => void;
  secondary?: React.ReactNode;
}) {
  return (
    <div className="err-state" role="alert">
      <p className="mono err-state__title">
        <span aria-hidden="true">⚠</span> {title}
      </p>
      <p className="err-state__text">{text}</p>
      <div className="err-state__actions">
        <button type="button" className="btn btn--primary" onClick={onRetry}>
          Tentar de novo
        </button>
        {secondary}
      </div>
    </div>
  );
}

/** S01 · Vazio. */
export function EmptyState({ title, text, action }: { title: string; text: string; action?: React.ReactNode }) {
  return (
    <div className="hub-state hub-state--inline" role="status">
      <p className="mono hub-state__label">{title}</p>
      <p className="hub-state__text">{text}</p>
      {action}
    </div>
  );
}
