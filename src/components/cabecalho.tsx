import Link from "next/link";
import type { ReactNode } from "react";

export function Cabecalho({
  titulo,
  descricao,
  voltar,
  acoes,
}: {
  titulo: string;
  descricao?: ReactNode;
  voltar?: { href: string; rotulo: string };
  acoes?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {voltar ? (
          <Link href={voltar.href} className="mb-2 inline-flex items-center gap-1 text-sm font-medium text-tinta-suave hover:text-tinta">
            <span aria-hidden>←</span> {voltar.rotulo}
          </Link>
        ) : null}
        <h1 className="font-display text-3xl font-semibold tracking-tight break-words">{titulo}</h1>
        {descricao ? <div className="mt-2 text-tinta-suave">{descricao}</div> : null}
      </div>
      {acoes ? <div className="flex shrink-0 flex-wrap gap-2">{acoes}</div> : null}
    </div>
  );
}

export function Cartao({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <section className={`rounded-cartao border border-borda bg-superficie p-5 sm:p-6 ${className}`}>{children}</section>;
}

export function Vazio({ titulo, texto, acao }: { titulo: string; texto: string; acao?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-cartao border border-dashed border-borda bg-superficie/60 px-6 py-12 text-center">
      <p className="font-display text-xl font-semibold">{titulo}</p>
      <p className="max-w-sm text-sm text-tinta-suave">{texto}</p>
      {acao}
    </div>
  );
}
