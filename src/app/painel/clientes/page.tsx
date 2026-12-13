import type { Metadata } from "next";
import Link from "next/link";
import { Cabecalho, Vazio } from "@/components/cabecalho";
import { Alerta } from "@/components/ui/alerta";
import { classesBotao } from "@/components/ui/estilos-botao";
import { listarClientes } from "@/lib/dados";
import { formatarWhatsapp } from "@/lib/whatsapp";

export const metadata: Metadata = { title: "Clientes" };

export default async function ClientesPage({ searchParams }: PageProps<"/painel/clientes">) {
  const sp = await searchParams;
  const busca = typeof sp.q === "string" ? sp.q : "";
  const clientes = await listarClientes(busca);
  const excluido = sp.aviso === "excluido";

  return (
    <div className="flex flex-col gap-6">
      <Cabecalho
        titulo="Clientes"
        descricao={busca ? `${clientes.length} resultado(s) para “${busca}”` : `${clientes.length} cliente(s) cadastrado(s)`}
        acoes={<Link href="/painel/clientes/novo" className={classesBotao("primario")}>+ Novo cliente</Link>}
      />
      {excluido ? <Alerta tipo="sucesso">Cliente e todos os dados dele foram excluídos.</Alerta> : null}

      <form className="flex gap-2" role="search">
        <label htmlFor="busca" className="sr-only">Buscar cliente</label>
        <input
          id="busca"
          name="q"
          type="search"
          defaultValue={busca}
          placeholder="Buscar por nome, e-mail ou WhatsApp"
          className="h-12 min-w-0 flex-1 rounded-xl border border-borda bg-superficie px-4 text-base shadow-sm focus:border-terracota focus:outline-none focus:ring-4 focus:ring-terracota-claro"
        />
        <button type="submit" className={classesBotao("secundario")}>Buscar</button>
      </form>

      {clientes.length === 0 ? (
        busca ? (
          <Vazio titulo="Nenhum cliente encontrado" texto="Tente buscar por outro nome ou limpe a busca." acao={<Link href="/painel/clientes" className={classesBotao("secundario")}>Limpar busca</Link>} />
        ) : (
          <Vazio
            titulo="Nenhum cliente ainda"
            texto="Cadastre seu primeiro cliente para começar a agendar ensaios."
            acao={<Link href="/painel/clientes/novo" className={classesBotao("primario")}>Cadastrar cliente</Link>}
          />
        )
      ) : (
        <ul className="divide-y divide-borda overflow-hidden rounded-cartao border border-borda bg-superficie">
          {clientes.map((c) => (
            <li key={c.id}>
              <Link href={`/painel/clientes/${c.id}`} className="flex items-center gap-3 px-4 py-3.5 transition hover:bg-papel">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-terracota-claro font-semibold text-terracota">
                  {c.nome.trim().charAt(0).toUpperCase()}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium">{c.nome}</span>
                  <span className="block truncate text-sm text-tinta-suave">
                    {[formatarWhatsapp(c.whatsapp), c.email].filter(Boolean).join(" · ") || "Sem contato cadastrado"}
                  </span>
                </span>
                <span aria-hidden className="text-tinta-suave">›</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
