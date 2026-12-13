"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { salvarCliente } from "@/actions/clientes";
import { Alerta } from "@/components/ui/alerta";
import { BotaoEnviar } from "@/components/ui/botao";
import { classesBotao } from "@/components/ui/estilos-botao";
import { Campo } from "@/components/ui/campo";
import { CampoArea } from "@/components/ui/campo-area";
import { mascararCpf } from "@/lib/formato";
import type { EstadoForm } from "@/lib/validacao";
import { mascararWhatsapp } from "@/lib/whatsapp";

type Inicial = { id?: string; nome: string; email: string; whatsapp: string; cpf: string; instagram: string; observacoes: string };

export function FormCliente({ inicial, voltar, cancelar }: { inicial: Inicial; voltar?: string; cancelar: string }) {
  const [estado, acao] = useActionState<EstadoForm, FormData>(salvarCliente, {});
  const v = estado.valores;
  const [tel, setTel] = useState(inicial.whatsapp);
  const [cpf, setCpf] = useState(inicial.cpf);

  return (
    <form action={acao} className="flex flex-col gap-4" noValidate>
      {estado.erro ? <Alerta tipo="erro">{estado.erro}</Alerta> : null}
      {inicial.id ? <input type="hidden" name="id" value={inicial.id} /> : null}
      {voltar ? <input type="hidden" name="voltar" value={voltar} /> : null}
      <Campo rotulo="Nome do cliente *" name="nome" required maxLength={120} autoComplete="off" defaultValue={v?.nome ?? inicial.nome} erro={estado.campos?.nome} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Campo
          rotulo="WhatsApp"
          name="whatsapp"
          type="tel"
          inputMode="numeric"
          placeholder="(11) 98765-4321"
          value={tel}
          onChange={(e) => setTel(mascararWhatsapp(e.target.value))}
          erro={estado.campos?.whatsapp}
        />
        <Campo rotulo="E-mail" name="email" type="email" inputMode="email" autoComplete="off" defaultValue={v?.email ?? inicial.email} erro={estado.campos?.email} />
        <Campo
          rotulo="CPF"
          name="cpf"
          inputMode="numeric"
          placeholder="000.000.000-00"
          value={cpf}
          onChange={(e) => setCpf(mascararCpf(e.target.value))}
          erro={estado.campos?.cpf}
          dica="Será usado nos contratos."
        />
        <Campo rotulo="Instagram" name="instagram" placeholder="@usuario" autoCapitalize="none" defaultValue={v?.instagram ?? inicial.instagram} erro={estado.campos?.instagram} />
      </div>
      <CampoArea rotulo="Observações" name="observacoes" maxLength={2000} defaultValue={v?.observacoes ?? inicial.observacoes} erro={estado.campos?.observacoes} />
      <div className="flex flex-col gap-2 sm:flex-row">
        <BotaoEnviar textoEnviando="Salvando…">{inicial.id ? "Salvar alterações" : "Cadastrar cliente"}</BotaoEnviar>
        <Link href={cancelar} className={classesBotao("fantasma")}>Cancelar</Link>
      </div>
    </form>
  );
}
