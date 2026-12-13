"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { salvarEnsaio } from "@/actions/ensaios";
import { Alerta } from "@/components/ui/alerta";
import { BotaoEnviar } from "@/components/ui/botao";
import { classesBotao } from "@/components/ui/estilos-botao";
import { Campo } from "@/components/ui/campo";
import { CampoArea } from "@/components/ui/campo-area";
import { CampoSelect } from "@/components/ui/campo-select";
import { LISTA_STATUS, STATUS, mascararReais } from "@/lib/formato";
import type { EstadoForm } from "@/lib/validacao";

type Inicial = {
  id?: string;
  cliente_id: string;
  titulo: string;
  data: string;
  hora: string;
  local: string;
  valor: string;
  status: string;
  observacoes: string;
};

export function FormEnsaio({
  inicial,
  clientes,
  cancelar,
}: {
  inicial: Inicial;
  clientes: { id: string; nome: string }[];
  cancelar: string;
}) {
  const [estado, acao] = useActionState<EstadoForm, FormData>(salvarEnsaio, {});
  const v = estado.valores;
  const [valor, setValor] = useState(inicial.valor);

  return (
    <form action={acao} className="flex flex-col gap-4" noValidate>
      {estado.erro ? <Alerta tipo="erro">{estado.erro}</Alerta> : null}
      {inicial.id ? <input type="hidden" name="id" value={inicial.id} /> : null}

      <div className="flex flex-col gap-1.5">
        <CampoSelect
          rotulo="Cliente *"
          name="cliente_id"
          vazio="Escolha o cliente"
          opcoes={clientes.map((c) => ({ valor: c.id, rotulo: c.nome }))}
          defaultValue={v?.cliente_id ?? inicial.cliente_id}
          erro={estado.campos?.cliente_id}
          required
        />
        {!inicial.id ? (
          <Link href="/painel/clientes/novo?voltar=novo-ensaio" className="text-sm font-semibold text-terracota hover:underline">
            + Cadastrar novo cliente
          </Link>
        ) : null}
      </div>

      <Campo
        rotulo="Nome do ensaio *"
        name="titulo"
        required
        maxLength={120}
        placeholder="Ex.: Ensaio gestante, Casamento, Aniversário 15 anos"
        defaultValue={v?.titulo ?? inicial.titulo}
        erro={estado.campos?.titulo}
      />
      <div className="grid grid-cols-2 gap-4">
        <Campo rotulo="Data *" name="data" type="date" required defaultValue={v?.data ?? inicial.data} erro={estado.campos?.data} />
        <Campo rotulo="Horário" name="hora" type="time" defaultValue={v?.hora ?? inicial.hora} erro={estado.campos?.hora} />
      </div>
      <Campo rotulo="Local" name="local" maxLength={200} placeholder="Ex.: Parque Ibirapuera, portão 3" defaultValue={v?.local ?? inicial.local} erro={estado.campos?.local} />
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <Campo
            rotulo="Valor (R$)"
            name="valor"
            inputMode="numeric"
            placeholder="0,00"
            value={valor}
            onChange={(e) => setValor(mascararReais(e.target.value))}
            erro={estado.campos?.valor}
          />
        </div>
        <CampoSelect
          rotulo="Status"
          name="status"
          opcoes={LISTA_STATUS.map((s) => ({ valor: s, rotulo: STATUS[s].rotulo }))}
          defaultValue={v?.status ?? inicial.status}
          erro={estado.campos?.status}
        />
      </div>
      <CampoArea rotulo="Observações" name="observacoes" maxLength={2000} placeholder="Roteiro, figurino, combinados com o cliente…" defaultValue={v?.observacoes ?? inicial.observacoes} erro={estado.campos?.observacoes} />
      <div className="flex flex-col gap-2 sm:flex-row">
        <BotaoEnviar textoEnviando="Salvando…">{inicial.id ? "Salvar alterações" : "Agendar ensaio"}</BotaoEnviar>
        <Link href={cancelar} className={classesBotao("fantasma")}>Cancelar</Link>
      </div>
    </form>
  );
}
