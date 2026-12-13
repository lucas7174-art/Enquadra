import type { SelectHTMLAttributes } from "react";

type Props = SelectHTMLAttributes<HTMLSelectElement> & {
  rotulo: string;
  name: string;
  erro?: string;
  opcoes: { valor: string; rotulo: string }[];
  vazio?: string;
};

export function CampoSelect({ rotulo, name, erro, opcoes, vazio, ...rest }: Props) {
  const id = `campo-${name}`;
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium text-tinta">{rotulo}</label>
      <select
        id={id}
        name={name}
        aria-invalid={erro ? true : undefined}
        aria-describedby={erro ? `${id}-erro` : undefined}
        className={`h-12 w-full appearance-none rounded-xl border bg-superficie bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 20 20%22 fill=%22%236f635a%22><path d=%22M5.3 7.3a1 1 0 0 1 1.4 0L10 10.6l3.3-3.3a1 1 0 1 1 1.4 1.4l-4 4a1 1 0 0 1-1.4 0l-4-4a1 1 0 0 1 0-1.4z%22/></svg>')] bg-[length:20px] bg-[right_12px_center] bg-no-repeat px-4 pr-10 text-base text-tinta shadow-sm focus:border-terracota focus:outline-none focus:ring-4 focus:ring-terracota-claro ${erro ? "border-erro" : "border-borda"}`}
        {...rest}
      >
        {vazio !== undefined ? <option value="">{vazio}</option> : null}
        {opcoes.map((o) => (
          <option key={o.valor} value={o.valor}>{o.rotulo}</option>
        ))}
      </select>
      {erro ? <p id={`${id}-erro`} className="text-sm text-erro">{erro}</p> : null}
    </div>
  );
}
