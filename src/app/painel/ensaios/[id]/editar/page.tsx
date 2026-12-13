import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { z } from "zod";
import { Cabecalho, Cartao } from "@/components/cabecalho";
import { listarClientes, obterEnsaio } from "@/lib/dados";
import { centavosParaCampo } from "@/lib/formato";
import { FormEnsaio } from "../../form-ensaio";

export const metadata: Metadata = { title: "Editar ensaio" };

export default async function EditarEnsaioPage({ params }: PageProps<"/painel/ensaios/[id]/editar">) {
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();
  const [e, clientes] = await Promise.all([obterEnsaio(id), listarClientes()]);
  if (!e) notFound();
  return (
    <div className="flex flex-col gap-6">
      <Cabecalho titulo="Editar ensaio" voltar={{ href: `/painel/ensaios/${id}`, rotulo: e.titulo }} />
      <Cartao>
        <FormEnsaio
          clientes={clientes.map((c) => ({ id: c.id, nome: c.nome }))}
          inicial={{
            id: e.id,
            cliente_id: e.cliente_id,
            titulo: e.titulo,
            data: e.data,
            hora: e.hora?.slice(0, 5) ?? "",
            local: e.local ?? "",
            valor: centavosParaCampo(e.valor_centavos),
            status: e.status,
            observacoes: e.observacoes ?? "",
          }}
          cancelar={`/painel/ensaios/${id}`}
        />
      </Cartao>
    </div>
  );
}
