"use client";

import Link from "next/link";
import { useActionState } from "react";
import { cadastrar } from "@/actions/auth";
import { Alerta } from "@/components/ui/alerta";
import { BotaoEnviar } from "@/components/ui/botao";
import { Campo } from "@/components/ui/campo";
import { CampoSenha } from "@/components/ui/campo-senha";
import type { EstadoForm } from "@/lib/validacao";

export function FormCadastro() {
  const [estado, acao] = useActionState<EstadoForm, FormData>(cadastrar, {});

  if (estado.sucesso) {
    return (
      <div className="mt-6 flex flex-col gap-4">
        <Alerta tipo="sucesso">{estado.sucesso}</Alerta>
        <p className="text-sm text-tinta-suave">
          Não chegou em 5 minutos? Confira a caixa de spam ou{" "}
          {/* recarrega a página para mostrar o formulário de novo */}
          <a href="/cadastro" className="font-semibold text-terracota hover:underline">
            tente novamente
          </a>
          .
        </p>
      </div>
    );
  }

  return (
    <form action={acao} className="mt-6 flex flex-col gap-4" noValidate>
      {estado.erro ? (
        <>
          <Alerta tipo="erro">{estado.erro}</Alerta>
          <p className="-mt-1 text-sm text-tinta-suave">
            Não confirmou o e-mail ainda?{" "}
            <Link href="/reenviar-confirmacao" className="font-semibold text-terracota hover:underline">
              Reenviar confirmação
            </Link>
          </p>
        </>
      ) : null}
      <Campo
        rotulo="Seu nome"
        name="nome"
        autoComplete="name"
        required
        maxLength={80}
        defaultValue={estado.valores?.nome}
        erro={estado.campos?.nome}
      />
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
      <CampoSenha
        rotulo="Senha"
        name="senha"
        autoComplete="new-password"
        dica="Mínimo de 8 caracteres, com letras e números."
        erro={estado.campos?.senha}
      />
      <div className="flex flex-col gap-1.5">
        <label className="flex items-start gap-3 text-sm text-tinta-suave">
          <input
            type="checkbox"
            name="aceite"
            required
            className="mt-0.5 h-5 w-5 shrink-0 rounded border-borda accent-terracota"
          />
          <span>
            Li e aceito os{" "}
            <Link href="/termos" target="_blank" className="font-medium text-terracota hover:underline">
              Termos de uso
            </Link>{" "}
            e a{" "}
            <Link href="/privacidade" target="_blank" className="font-medium text-terracota hover:underline">
              Política de privacidade
            </Link>
            .
          </span>
        </label>
        {estado.campos?.aceite ? <p className="text-sm text-erro">{estado.campos.aceite}</p> : null}
      </div>
      <BotaoEnviar textoEnviando="Criando conta…">Criar conta grátis</BotaoEnviar>
      <p className="text-center text-sm text-tinta-suave">
        Já tem conta?{" "}
        <Link href="/entrar" className="font-semibold text-terracota hover:underline">
          Entrar
        </Link>
      </p>
    </form>
  );
}
