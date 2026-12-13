import Link from "next/link";
import { Marca } from "@/components/marca";
import { Alerta } from "@/components/ui/alerta";
import { classesBotao } from "@/components/ui/estilos-botao";

const RECURSOS = [
  { titulo: "Clientes e ensaios", texto: "Cadastro de clientes, agenda e status de cada trabalho." },
  { titulo: "Galerias de entrega", texto: "Link privado para o cliente ver, favoritar e baixar as fotos." },
  { titulo: "Contratos", texto: "Modelos editáveis e assinatura digital pelo celular." },
  { titulo: "Cobranças", texto: "Parcelas, Pix e cartão com baixa automática." },
];

export default async function Home({ searchParams }: PageProps<"/">) {
  const sp = await searchParams;
  const contaExcluida = sp.aviso === "conta-excluida";
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="mx-auto flex w-full max-w-5xl items-center justify-between px-5 py-5 sm:px-8">
        <Marca />
        <Link href="/entrar" className="rounded-lg px-3 py-2 text-sm font-semibold text-tinta hover:bg-papel-escuro">
          Entrar
        </Link>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-5 pb-16 sm:px-8">
        {contaExcluida ? (
          <div className="mb-6">
            <Alerta tipo="info">Sua conta e todos os seus dados foram excluídos.</Alerta>
          </div>
        ) : null}

        <section className="pt-8 sm:pt-16">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-terracota">Para fotógrafos e videomakers</p>
          <h1 className="mt-4 max-w-3xl font-display text-4xl leading-[1.05] font-semibold tracking-tight sm:text-6xl">
            Seu trabalho inteiro, bem enquadrado.
          </h1>
          <p className="mt-5 max-w-xl text-lg text-tinta-suave">
            Clientes, ensaios, contratos, galerias de entrega e cobranças num só lugar. Seu cliente
            recebe um link e pronto, sem precisar criar conta.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href="/cadastro" className={classesBotao("primario")}>
              Criar conta grátis
            </Link>
            <Link href="/entrar" className={classesBotao("secundario")}>
              Já tenho conta
            </Link>
          </div>
        </section>

        <section className="mt-16 grid gap-4 sm:mt-24 sm:grid-cols-2">
          {RECURSOS.map((r) => (
            <div key={r.titulo} className="rounded-cartao border border-borda bg-superficie p-6">
              <h2 className="font-display text-xl font-semibold">{r.titulo}</h2>
              <p className="mt-2 text-tinta-suave">{r.texto}</p>
            </div>
          ))}
        </section>
      </main>

      <footer className="border-t border-borda">
        <div className="mx-auto flex max-w-5xl flex-wrap gap-x-6 gap-y-2 px-5 py-6 text-sm text-tinta-suave sm:px-8">
          <span>© {new Date().getFullYear()} Enquadra</span>
          <Link href="/termos" className="hover:text-tinta">Termos de uso</Link>
          <Link href="/privacidade" className="hover:text-tinta">Política de privacidade</Link>
        </div>
      </footer>
    </div>
  );
}
