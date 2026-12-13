"use client";

import { classesBotao } from "@/components/ui/botao";

export default function ErroPainel({ error, retry }: { error: unknown; retry: () => void }) {
  return (
    <div className="flex flex-col items-start gap-4 rounded-cartao border border-erro/30 bg-superficie p-6">
      <h1 className="font-display text-2xl font-semibold">Algo deu errado</h1>
      <p className="text-tinta-suave">
        Não conseguimos carregar esta página. Tente de novo em instantes.
        {error instanceof Error && "digest" in error && error.digest ? <span className="mt-2 block text-xs">Código do erro: {String(error.digest)}</span> : null}
      </p>
      <button type="button" onClick={() => retry()} className={classesBotao("primario")}>
        Tentar novamente
      </button>
    </div>
  );
}
