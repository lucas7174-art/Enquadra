"use client";

import { useActionState, useState } from "react";
import { excluirCliente } from "@/actions/clientes";
import { Alerta } from "@/components/ui/alerta";
import { BotaoEnviar } from "@/components/ui/botao";
import { classesBotao } from "@/components/ui/estilos-botao";
import { Campo } from "@/components/ui/campo";
import type { EstadoForm } from "@/lib/validacao";

export function ExcluirCliente({ id }: { id: string }) {
  const [aberto, setAberto] = useState(false);
  const [estado, acao] = useActionState<EstadoForm, FormData>(excluirCliente, {});
  if (!aberto) {
    return (
      <button type="button" onClick={() => setAberto(true)} className={classesBotao("secundario", "text-erro")}>
        Excluir este cliente
      </button>
    );
  }
  return (
    <form action={acao} className="flex flex-col gap-4" noValidate>
      {estado.erro ? <Alerta tipo="erro">{estado.erro}</Alerta> : null}
      <input type="hidden" name="id" value={id} />
      <Campo rotulo="Para confirmar, digite EXCLUIR" name="confirmacao" autoComplete="off" autoCapitalize="characters" erro={estado.campos?.confirmacao} />
      <div className="flex flex-col gap-2 sm:flex-row">
        <BotaoEnviar variante="perigo" textoEnviando="Excluindo…">Excluir definitivamente</BotaoEnviar>
        <button type="button" onClick={() => setAberto(false)} className={classesBotao("fantasma")}>Cancelar</button>
      </div>
    </form>
  );
}
