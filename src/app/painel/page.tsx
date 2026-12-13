import type { Metadata } from "next";
import Link from "next/link";
import { Alerta } from "@/components/ui/alerta";
import { classesBotao } from "@/components/ui/estilos-botao";
import { Vazio } from "@/components/cabecalho";
import { ItemEnsaio } from "@/components/item-ensaio";
import { obterPerfil } from "@/lib/auth";
import { contarPorStatus, listarEnsaios } from "@/lib/dados";
import { STATUS, LISTA_STATUS, hojeISO } from "@/lib/formato";

export const metadata: Metadata = { title: "Painel" };

const AVISOS: Record<string, string> = {
  "email-confirmado": "E-mail confirmado! Sua conta está ativa.",
  "senha-alterada": "Senha alterada com sucesso.",
};

function saudacao() {
  const hora = Number(
    new Intl.DateTimeFormat("pt-BR", { hour: "numeric", hourCycle: "h23", timeZone: "America/Sao_Paulo" }).format(new Date()),
  );
  if (hora < 12) return "Bom dia";
  if (hora < 18) return "Boa tarde";
  return "Boa noite";
}

export default async function PainelPage({ searchParams }: PageProps<"/painel">) {
  const sp = await searchParams;
  const aviso = typeof sp.aviso === "string" ? AVISOS[sp.aviso] : undefined;
  const [perfil, contagem, proximos] = await Promise.all([
    obterPerfil(),
    contarPorStatus(),
    listarEnsaios({ de: hojeISO(), ordem: "asc", limite: 5 }),
  ]);
  const primeiroNome = perfil.nome.split(" ")[0];

  const passos = [
    { feito: perfil.nome.trim().length >= 2, texto: "Informe seu nome profissional" },
    { feito: Boolean(perfil.whatsapp), texto: "Cadastre seu WhatsApp para os clientes falarem com você" },
    { feito: Boolean(perfil.logo_path), texto: "Envie sua logo para personalizar as entregas" },
  ];
  const concluidos = passos.filter((p) => p.feito).length;

  return (
    <div className="flex flex-col gap-6">
      {aviso ? <Alerta tipo="sucesso">{aviso}</Alerta> : null}
      <div>
        <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
          {saudacao()}{primeiroNome ? `, ${primeiroNome}` : ""}!
        </h1>
        <p className="mt-2 text-tinta-suave">Este é o seu painel no Enquadra.</p>
      </div>

      {concluidos < passos.length ? (
        <section className="rounded-cartao border border-borda bg-superficie p-5 sm:p-6">
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="font-display text-xl font-semibold">Complete seu perfil</h2>
            <span className="text-sm text-tinta-suave">
              {concluidos} de {passos.length}
            </span>
          </div>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-papel-escuro" aria-hidden>
            <div className="h-full rounded-full bg-terracota transition-all" style={{ width: `${(concluidos / passos.length) * 100}%` }} />
          </div>
          <ul className="mt-5 flex flex-col gap-3">
            {passos.map((p) => (
              <li key={p.texto} className="flex items-center gap-3 text-sm">
                <span
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                    p.feito ? "bg-sucesso text-white" : "border-2 border-borda"
                  }`}
                  aria-hidden
                >
                  {p.feito ? "✓" : ""}
                </span>
                <span className={p.feito ? "text-tinta-suave line-through" : ""}>
                  {p.texto}
                  <span className="sr-only">{p.feito ? " (concluído)" : " (pendente)"}</span>
                </span>
              </li>
            ))}
          </ul>
          <Link href="/painel/perfil" className={classesBotao("primario", "mt-6 w-full sm:w-auto")}>
            Completar perfil
          </Link>
        </section>
      ) : null}

      <section className="grid grid-cols-3 gap-2 sm:gap-4">
        {LISTA_STATUS.map((s) => (
          <Link
            key={s}
            href={`/painel/agenda?status=${s}&periodo=todos`}
            className="rounded-cartao border border-borda bg-superficie p-4 transition hover:border-terracota/40 sm:p-5"
          >
            <p className="font-display text-3xl font-semibold">{contagem[s]}</p>
            <p className="mt-1 text-sm text-tinta-suave">{STATUS[s].rotulo}{contagem[s] === 1 ? "" : "s"}</p>
          </Link>
        ))}
      </section>

      <section className="flex flex-col gap-3">
        <div className="flex items-end justify-between gap-3">
          <h2 className="font-display text-xl font-semibold">Próximos ensaios</h2>
          <Link href="/painel/agenda" className="text-sm font-semibold text-terracota hover:underline">Ver agenda</Link>
        </div>
        {proximos.length ? (
          <ul className="flex flex-col gap-2">
            {proximos.map((e) => <ItemEnsaio key={e.id} e={e} />)}
          </ul>
        ) : (
          <Vazio
            titulo="Nada agendado por enquanto"
            texto="Cadastre um cliente e agende o próximo ensaio."
            acao={<Link href="/painel/ensaios/novo" className={classesBotao("primario")}>Agendar ensaio</Link>}
          />
        )}
      </section>
    </div>
  );
}
