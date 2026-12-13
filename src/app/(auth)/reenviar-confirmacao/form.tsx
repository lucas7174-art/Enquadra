"use client";

import Link from "next/link";
import { useActionState } from "react";
import { reenviarConfirmacao } from "@/actions/auth";
import { Alerta } from "@/components/ui/alerta";
import { BotaoEnviar } from "@/components/ui/botao";
import { Campo } from "@/components/ui/campo";
import type { EstadoForm } from "@/lib/validacao";

export function FormReenviar() {
  const [estado, acao] = useActionState<EstadoForm, FormData>(reenviarConfirmacao, {});
  return (
    <form action={acao} className="mt-6 flex flex-col gap-4" noValidate>
      {estado.erro ? <Alerta tipo="erro">{estado.erro}</Alerta> : null}
      {estado.sucesso ? <Alerta tipo="sucesso">{estado.sucesso}</Alerta> : null}
      <Campo
        rotulo="E-mail"
        name="email"
        type="email"
        autoComplete="email"
        inputMode="email"
        required
        defaultValue={estado.valores?.email}
        erro={estado.campos?.email}
      />
      <BotaoEnviar textoEnviando="Enviando…">Reenviar confirmação</BotaoEnviar>
      <p className="text-center text-sm text-tinta-suave">
        Lembrou?{" "}
        <Link href="/entrar" className="font-semibold text-terracota hover:underline">
          Voltar para o login
        </Link>
      </p>
    </form>
  );
}
