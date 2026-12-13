import type { Metadata } from "next";
import Link from "next/link";
import { Cabecalho, Cartao, Vazio } from "@/components/cabecalho";
import { classesBotao } from "@/components/ui/estilos-botao";
import { listarClientes } from "@/lib/dados";
import { hojeISO } from "@/lib/formato";
import { FormEnsaio } from "../form-ensaio";

export const metadata: Metadata = { title: "Novo ensaio" };

export default async function NovoEnsaioPage({ searchParams }: PageProps<"/painel/ensaios/novo">) {
  const sp = await searchParams;
  const clientes = await listarClientes();
  const clienteId = typeof sp.cliente === "string" && clientes.some((c) => c.id === sp.cliente) ? sp.cliente : "";
  const data = typeof sp.data === "string" && /^\d{4}-\d{2}-\d{2}$/.test(sp.data) ? sp.data : hojeISO();

  return (
    <div className="flex flex-col gap-6">
      <Cabecalho titulo="Novo ensaio" voltar={{ href: "/painel/agenda", rotulo: "Agenda" }} />
      {clientes.length === 0 ? (
        <Vazio
          titulo="Cadastre um cliente primeiro"
          texto="Todo ensaio pertence a um cliente. Cadastre o cliente e você volta direto para cá."
          acao={<Link href="/painel/clientes/novo?voltar=novo-ensaio" className={classesBotao("primario")}>Cadastrar cliente</Link>}
        />
      ) : (
        <Cartao>
          <FormEnsaio
            clientes={clientes.map((c) => ({ id: c.id, nome: c.nome }))}
            inicial={{ cliente_id: clienteId, titulo: "", data, hora: "", local: "", valor: "", status: "agendado", observacoes: "" }}
            cancelar="/painel/agenda"
          />
        </Cartao>
      )}
    </div>
  );
}
