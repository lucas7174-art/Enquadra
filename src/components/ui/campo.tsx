import type { InputHTMLAttributes, ReactNode } from "react";

type Props = InputHTMLAttributes<HTMLInputElement> & {
  rotulo: string;
  name: string;
  erro?: string;
  dica?: ReactNode;
};

export function Campo({ rotulo, name, erro, dica, id, className = "", ...rest }: Props) {
  const campoId = id ?? `campo-${name}`;
  const dicaId = `${campoId}-dica`;
  const erroId = `${campoId}-erro`;
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={campoId} className="text-sm font-medium text-tinta">
        {rotulo}
      </label>
      <input
        id={campoId}
        name={name}
        aria-invalid={erro ? true : undefined}
        aria-describedby={[dica ? dicaId : null, erro ? erroId : null].filter(Boolean).join(" ") || undefined}
        className={`h-12 w-full rounded-xl border bg-superficie px-4 text-base text-tinta shadow-sm transition placeholder:text-tinta-suave/60 focus:border-terracota focus:outline-none focus:ring-4 focus:ring-terracota-claro ${
          erro ? "border-erro" : "border-borda"
        } ${className}`}
        {...rest}
      />
      {dica && !erro ? (
        <p id={dicaId} className="text-xs text-tinta-suave">
          {dica}
        </p>
      ) : null}
      {erro ? (
        <p id={erroId} className="text-sm text-erro">
          {erro}
        </p>
      ) : null}
    </div>
  );
}
