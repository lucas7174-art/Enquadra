import type { Metadata } from "next";
import { Cabecalho, Cartao } from "@/components/cabecalho";
import { FormCliente } from "../form-cliente";

export const metadata: Metadata = { title: "Novo cliente" };

export default async function NovoClientePage({ searchParams }: PageProps<"/painel/clientes/novo">) {
  const sp = await searchParams;
  const paraEnsaio = sp.voltar === "novo-ensaio";
  return (
    <div className="flex flex-col gap-6">
      <Cabecalho
        titulo="Novo cliente"
        voltar={paraEnsaio ? { href: "/painel/ensaios/novo", rotulo: "Novo ensaio" } : { href: "/painel/clientes", rotulo: "Clientes" }}
        descricao={paraEnsaio ? "Depois de salvar, você volta para o agendamento do ensaio." : undefined}
      />
      <Cartao>
        <FormCliente
          inicial={{ nome: "", email: "", whatsapp: "", cpf: "", instagram: "", observacoes: "" }}
          voltar={paraEnsaio ? "novo-ensaio" : undefined}
          cancelar={paraEnsaio ? "/painel/ensaios/novo" : "/painel/clientes"}
        />
      </Cartao>
    </div>
  );
}
