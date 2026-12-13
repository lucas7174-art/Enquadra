"use client";

import { useActionState } from "react";
import { redefinirSenha } from "@/actions/auth";
import { Alerta } from "@/components/ui/alerta";
import { BotaoEnviar } from "@/components/ui/botao";
import { CampoSenha } from "@/components/ui/campo-senha";
import type { EstadoForm } from "@/lib/validacao";

export function FormRedefinir() {
  const [estado, acao] = useActionState<EstadoForm, FormData>(redefinirSenha, {});
  return (
    <form action={acao} className="mt-6 flex flex-col gap-4" noValidate>
      {estado.erro ? <Alerta tipo="erro">{estado.erro}</Alerta> : null}
      <CampoSenha
        rotulo="Nova senha"
        name="senha"
        autoComplete="new-password"
        dica="Mínimo de 8 caracteres, com letras e números."
        erro={estado.campos?.senha}
      />
      <CampoSenha
        rotulo="Repita a nova senha"
        name="confirmacao"
        autoComplete="new-password"
        erro={estado.campos?.confirmacao}
      />
      <BotaoEnviar textoEnviando="Salvando…">Salvar nova senha</BotaoEnviar>
    </form>
  );
}
