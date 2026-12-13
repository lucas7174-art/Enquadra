import type { ReactNode } from "react";

const tipos = {
  erro: "border-erro/30 bg-erro-claro text-erro",
  sucesso: "border-sucesso/30 bg-sucesso-claro text-sucesso",
  info: "border-borda bg-papel-escuro text-tinta",
};

export function Alerta({ tipo, children }: { tipo: keyof typeof tipos; children: ReactNode }) {
  return (
    <div
      role={tipo === "erro" ? "alert" : "status"}
      className={`rounded-xl border px-4 py-3 text-sm leading-relaxed ${tipos[tipo]}`}
    >
      {children}
    </div>
  );
}
