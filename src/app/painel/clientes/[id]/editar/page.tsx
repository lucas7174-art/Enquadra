import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { z } from "zod";
import { Cabecalho, Cartao } from "@/components/cabecalho";
import { obterCliente } from "@/lib/dados";
import { formatarCpf } from "@/lib/formato";
import { formatarWhatsapp } from "@/lib/whatsapp";
import { FormCliente } from "../../form-cliente";

export const metadata: Metadata = { title: "Editar cliente" };

export default async function EditarClientePage({ params }: PageProps<"/painel/clientes/[id]/editar">) {
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();
  const c = await obterCliente(id);
  if (!c) notFound();
  return (
    <div className="flex flex-col gap-6">
      <Cabecalho titulo="Editar cliente" voltar={{ href: `/painel/clientes/${id}`, rotulo: c.nome }} />
      <Cartao>
        <FormCliente
          inicial={{
            id: c.id,
            nome: c.nome,
            email: c.email ?? "",
            whatsapp: formatarWhatsapp(c.whatsapp),
            cpf: formatarCpf(c.cpf),
            instagram: c.instagram ? `@${c.instagram}` : "",
            observacoes: c.observacoes ?? "",
          }}
          cancelar={`/painel/clientes/${id}`}
        />
      </Cartao>
    </div>
  );
}
