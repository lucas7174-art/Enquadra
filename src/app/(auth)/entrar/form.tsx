"use client";

import Link from "next/link";
import { useActionState } from "react";
import { entrar } from "@/actions/auth";
import { Alerta } from "@/components/ui/alerta";
import { BotaoEnviar } from "@/components/ui/botao";
import { Campo } from "@/components/ui/campo";
import { CampoSenha } from "@/components/ui/campo-senha";
import type { EstadoForm } from "@/lib/validacao";

export function FormEntrar({
  voltar,
  aviso,
}: {
  voltar: string;
  aviso?: { tipo: "erro" | "info"; texto: string; reenviar?: boolean };
}) {
  const [estado, acao] = useActionState<EstadoForm, FormData>(entrar, {});
  return (
    <form action={acao} className="mt-6 flex flex-col gap-4" noValidate>
      {estado.erro ? <Alerta tipo="erro">{estado.erro}</Alerta> : aviso ? <Alerta tipo={aviso.tipo}>{aviso.texto}</Alerta> : null}
      {estado.codigo === "email_not_confirmed" || aviso?.reenviar ? (
        <Link href="/reenviar-confirmacao" className="-mt-1 text-sm font-semibold text-terracota hover:underline">
          Reenviar e-mail de confirmação
        </Link>
      ) : null}
      <input type="hidden" name="voltar" value={voltar} />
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
      <CampoSenha rotulo="Senha" name="senha" autoComplete="current-password" erro={estado.campos?.senha} />
      <div className="-mt-1 text-right">
        <Link href="/recuperar-senha" className="text-sm font-medium text-terracota hover:underline">
          Esqueci minha senha
        </Link>
      </div>
      <BotaoEnviar textoEnviando="Entrando…">Entrar</BotaoEnviar>
      <p className="text-center text-sm text-tinta-suave">
        Ainda não tem conta?{" "}
        <Link href="/cadastro" className="font-semibold text-terracota hover:underline">
          Criar conta grátis
        </Link>
      </p>
    </form>
  );
}
