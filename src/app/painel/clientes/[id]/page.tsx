import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import { Cabecalho, Cartao, Vazio } from "@/components/cabecalho";
import { ItemEnsaio } from "@/components/item-ensaio";
import { Alerta } from "@/components/ui/alerta";
import { classesBotao } from "@/components/ui/estilos-botao";
import { listarEnsaios, obterCliente } from "@/lib/dados";
import { formatarCpf, formatarReais } from "@/lib/formato";
import { formatarWhatsapp } from "@/lib/whatsapp";
import { ExcluirCliente } from "./excluir";

export const metadata: Metadata = { title: "Cliente" };

const AVISOS: Record<string, string> = { criado: "Cliente cadastrado.", salvo: "Alterações salvas." };

export default async function ClientePage({ params, searchParams }: PageProps<"/painel/clientes/[id]">) {
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();
  const sp = await searchParams;
  const [c, ensaios] = await Promise.all([obterCliente(id), listarEnsaios({ clienteId: id, ordem: "desc" })]);
  if (!c) notFound();
  const aviso = typeof sp.aviso === "string" ? AVISOS[sp.aviso] : undefined;
  const total = ensaios.reduce((s, e) => s + e.valor_centavos, 0);
  const zap = c.whatsapp ? `https://wa.me/${c.whatsapp.replace(/\D/g, "")}` : null;

  const dados = [
    { rotulo: "WhatsApp", valor: formatarWhatsapp(c.whatsapp) },
    { rotulo: "E-mail", valor: c.email },
    { rotulo: "CPF", valor: formatarCpf(c.cpf) },
    { rotulo: "Instagram", valor: c.instagram ? `@${c.instagram}` : null },
  ];

  return (
    <div className="flex flex-col gap-6">
      {aviso ? <Alerta tipo="sucesso">{aviso}</Alerta> : null}
      <Cabecalho
        titulo={c.nome}
        voltar={{ href: "/painel/clientes", rotulo: "Clientes" }}
        acoes={
          <>
            {zap ? (
              <a href={zap} target="_blank" rel="noopener noreferrer" className={classesBotao("secundario")}>WhatsApp</a>
            ) : null}
            <Link href={`/painel/clientes/${id}/editar`} className={classesBotao("secundario")}>Editar</Link>
          </>
        }
      />

      <Cartao>
        <dl className="grid gap-4 sm:grid-cols-2">
          {dados.map((d) => (
            <div key={d.rotulo}>
              <dt className="text-xs font-medium uppercase tracking-wide text-tinta-suave">{d.rotulo}</dt>
              <dd className="mt-0.5 break-words">{d.valor || <span className="text-tinta-suave">—</span>}</dd>
            </div>
          ))}
          {c.observacoes ? (
            <div className="sm:col-span-2">
              <dt className="text-xs font-medium uppercase tracking-wide text-tinta-suave">Observações</dt>
              <dd className="mt-0.5 whitespace-pre-wrap">{c.observacoes}</dd>
            </div>
          ) : null}
        </dl>
      </Cartao>

      <section className="flex flex-col gap-3">
        <div className="flex items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-semibold">Ensaios</h2>
            {ensaios.length ? (
              <p className="text-sm text-tinta-suave">{ensaios.length} ensaio(s) · {formatarReais(total)} no total</p>
            ) : null}
          </div>
          <Link href={`/painel/ensaios/novo?cliente=${id}`} className={classesBotao("primario", "h-10 px-4 text-sm")}>+ Ensaio</Link>
        </div>
        {ensaios.length ? (
          <ul className="flex flex-col gap-2">
            {ensaios.map((e) => <ItemEnsaio key={e.id} e={e} mostrarCliente={false} />)}
          </ul>
        ) : (
          <Vazio titulo="Nenhum ensaio" texto="Agende o primeiro ensaio deste cliente." />
        )}
      </section>

      <section className="rounded-cartao border border-erro/30 bg-superficie p-5 sm:p-6">
        <h2 className="font-display text-lg font-semibold text-erro">Excluir cliente (LGPD)</h2>
        <p className="mt-1 text-sm text-tinta-suave">
          Apaga definitivamente este cliente e todos os ensaios dele. Use quando o cliente pedir a exclusão dos dados.
        </p>
        <div className="mt-4"><ExcluirCliente id={id} /></div>
      </section>
    </div>
  );
}
