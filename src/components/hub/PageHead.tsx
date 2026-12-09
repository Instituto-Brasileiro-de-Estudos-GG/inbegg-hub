/** Cabeçalho dos módulos do Hub: título display, linha de apoio e área à direita (filtros ou abas). */
export function PageHead({ title, lead, children }: { title: string; lead: string; children?: React.ReactNode }) {
  return (
    <div className="hobs__head">
      <div>
        <h1 className="display hub-page__title" tabIndex={-1}>
          {title}
        </h1>
        <p className="hobs__lead">{lead}</p>
      </div>
      {children}
    </div>
  );
}

/** Grupo de chips de seleção única (filtros do acervo). */
export function ChipGroup<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: { id: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <div className="chipgroup" role="group" aria-labelledby={`cg-${label}`}>
      <span id={`cg-${label}`} className="mono chipgroup__label">
        {label}
      </span>
      {options.map((o) => (
        <button key={o.id} type="button" className="chip mono" aria-pressed={value === o.id} onClick={() => onChange(o.id)}>
          <span className="chip__box" aria-hidden="true" />
          {o.label}
        </button>
      ))}
    </div>
  );
}
