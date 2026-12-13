"use client";

import { useState } from "react";

type Props = {
  rotulo: string;
  name: string;
  erro?: string;
  dica?: string;
  autoComplete: "current-password" | "new-password";
};

export function CampoSenha({ rotulo, name, erro, dica, autoComplete }: Props) {
  const [visivel, setVisivel] = useState(false);
  const id = `campo-${name}`;
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium text-tinta">
        {rotulo}
      </label>
      <div className="relative">
        <input
          id={id}
          name={name}
          type={visivel ? "text" : "password"}
          autoComplete={autoComplete}
          required
          maxLength={72}
          aria-invalid={erro ? true : undefined}
          aria-describedby={erro ? `${id}-erro` : dica ? `${id}-dica` : undefined}
          className={`h-12 w-full rounded-xl border bg-superficie pl-4 pr-20 text-base text-tinta shadow-sm transition focus:border-terracota focus:outline-none focus:ring-4 focus:ring-terracota-claro ${
            erro ? "border-erro" : "border-borda"
          }`}
        />
        <button
          type="button"
          onClick={() => setVisivel((v) => !v)}
          className="absolute inset-y-1.5 right-1.5 rounded-lg px-3 text-sm font-medium text-tinta-suave hover:bg-papel-escuro hover:text-tinta"
          aria-controls={id}
          aria-pressed={visivel}
        >
          {visivel ? "Ocultar" : "Mostrar"}
        </button>
      </div>
      {dica && !erro ? (
        <p id={`${id}-dica`} className="text-xs text-tinta-suave">
          {dica}
        </p>
      ) : null}
      {erro ? (
        <p id={`${id}-erro`} className="text-sm text-erro">
          {erro}
        </p>
      ) : null}
    </div>
  );
}
