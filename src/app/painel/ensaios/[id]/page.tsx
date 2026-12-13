import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import { Cabecalho, Cartao } from "@/components/cabecalho";
import { EtiquetaStatus } from "@/components/etiqueta-status";
import { Alerta } from "@/components/ui/alerta";
import { classesBotao } from "@/components/ui/estilos-botao";
import { obterEnsaio } from "@/lib/dados";
import { formatarData, formatarHora, formatarReais } from "@/lib/formato";
import { AcoesEnsaio } from "./acoes";

export const metadata: Metadata = { title: "Ensaio" };

const AVISOS: Record<string, string> = { criado: "Ensaio agendado.", salvo: "Alterações salvas." };

export default async function EnsaioPage({ params, searchParams }: PageProps<"/painel/ensaios/[id]">) {
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();
  const sp = await searchParams;
  const e = await obterEnsaio(id);
  if (!e) notFound();
  const aviso = typeof sp.aviso === "string" ? AVISOS[sp.aviso] : undefined;
  const mapa = e.local ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(e.local)}` : null;

  return (
    <div className="flex flex-col gap-6">
      {aviso ? <Alerta tipo="sucesso">{aviso}</Alerta> : null}
      <Cabecalho
        titulo={e.titulo}
        voltar={{ href: "/painel/agenda", rotulo: "Agenda" }}
        descricao={<EtiquetaStatus status={e.status} />}
        acoes={<Link href={`/painel/ensaios/${id}/editar`} className={classesBotao("secundario")}>Editar</Link>}
      />
      <Cartao>
        <dl className="grid gap-4 sm:grid-cols-2">
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-tinta-suave">Cliente</dt>
            <dd className="mt-0.5">
              <Link href={`/painel/clientes/${e.cliente_id}`} className="font-semibold text-terracota hover:underline">
                {e.clientes?.nome ?? "Cliente"}
              </Link>
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-tinta-suave">Quando</dt>
            <dd className="mt-0.5 first-letter:uppercase">
              {formatarData(e.data, true)}
              {e.hora ? `, às ${formatarHora(e.hora)}` : ""}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-tinta-suave">Local</dt>
            <dd className="mt-0.5 break-words">
              {e.local ? (
                <a href={mapa!} target="_blank" rel="noopener noreferrer" className="hover:underline">{e.local} ↗</a>
              ) : (
                <span className="text-tinta-suave">—</span>
              )}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-tinta-suave">Valor</dt>
            <dd className="mt-0.5">{formatarReais(e.valor_centavos)}</dd>
          </div>
          {e.observacoes ? (
            <div className="sm:col-span-2">
              <dt className="text-xs font-medium uppercase tracking-wide text-tinta-suave">Observações</dt>
              <dd className="mt-0.5 whitespace-pre-wrap">{e.observacoes}</dd>
            </div>
          ) : null}
        </dl>
      </Cartao>
      <AcoesEnsaio id={e.id} status={e.status} />
    </div>
  );
}
