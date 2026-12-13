"use client";

import { useActionState, useState } from "react";
import { excluirEnsaio, mudarStatus } from "@/actions/ensaios";
import { Alerta } from "@/components/ui/alerta";
import { BotaoEnviar } from "@/components/ui/botao";
import { classesBotao } from "@/components/ui/estilos-botao";
import { LISTA_STATUS, STATUS, type Status } from "@/lib/formato";
import type { EstadoForm } from "@/lib/validacao";

export function AcoesEnsaio({ id, status }: { id: string; status: Status }) {
  const [estado, acao] = useActionState<EstadoForm, FormData>(mudarStatus, {});
  const [estadoExcluir, acaoExcluir] = useActionState<EstadoForm, FormData>(excluirEnsaio, {});
  const [confirmar, setConfirmar] = useState(false);

  return (
    <>
      <section className="rounded-cartao border border-borda bg-superficie p-5 sm:p-6">
        <h2 className="font-display text-lg font-semibold">Mudar status</h2>
        <div className="mt-3">
          {estado.erro ? <Alerta tipo="erro">{estado.erro}</Alerta> : null}
        </div>
        <form action={acao} className="mt-1 grid grid-cols-3 gap-2">
          <input type="hidden" name="id" value={id} />
          {LISTA_STATUS.map((s) => (
            <button
              key={s}
              type="submit"
              name="status"
              value={s}
              disabled={s === status}
              aria-pressed={s === status}
              className={`h-12 rounded-xl border text-sm font-semibold transition ${
                s === status
                  ? "border-terracota bg-terracota-claro text-terracota-escuro"
                  : "border-borda bg-superficie text-tinta hover:bg-papel-escuro"
              }`}
            >
              {STATUS[s].rotulo}
            </button>
          ))}
        </form>
      </section>

      <section>
        {estadoExcluir.erro ? <div className="mb-3"><Alerta tipo="erro">{estadoExcluir.erro}</Alerta></div> : null}
        {confirmar ? (
          <form action={acaoExcluir} className="flex flex-col gap-2 rounded-cartao border border-erro/30 bg-superficie p-5 sm:flex-row sm:items-center">
            <input type="hidden" name="id" value={id} />
            <p className="flex-1 text-sm">Excluir este ensaio definitivamente?</p>
            <BotaoEnviar variante="perigo" className="h-10 text-sm" textoEnviando="Excluindo…">Sim, excluir</BotaoEnviar>
            <button type="button" onClick={() => setConfirmar(false)} className={classesBotao("fantasma", "h-10 text-sm")}>Cancelar</button>
          </form>
        ) : (
          <button type="button" onClick={() => setConfirmar(true)} className="text-sm font-medium text-erro hover:underline">
            Excluir ensaio
          </button>
        )}
      </section>
    </>
  );
}
