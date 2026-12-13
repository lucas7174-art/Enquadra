import type { TextareaHTMLAttributes } from "react";

type Props = TextareaHTMLAttributes<HTMLTextAreaElement> & { rotulo: string; name: string; erro?: string; dica?: string };

export function CampoArea({ rotulo, name, erro, dica, ...rest }: Props) {
  const id = `campo-${name}`;
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium text-tinta">{rotulo}</label>
      <textarea
        id={id}
        name={name}
        rows={4}
        aria-invalid={erro ? true : undefined}
        aria-describedby={erro ? `${id}-erro` : undefined}
        className={`w-full rounded-xl border bg-superficie px-4 py-3 text-base text-tinta shadow-sm transition focus:border-terracota focus:outline-none focus:ring-4 focus:ring-terracota-claro ${erro ? "border-erro" : "border-borda"}`}
        {...rest}
      />
      {dica && !erro ? <p className="text-xs text-tinta-suave">{dica}</p> : null}
      {erro ? <p id={`${id}-erro`} className="text-sm text-erro">{erro}</p> : null}
    </div>
  );
}
