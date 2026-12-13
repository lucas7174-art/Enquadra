import type { Metadata } from "next";
import Link from "next/link";
import { Cabecalho, Vazio } from "@/components/cabecalho";
import { ItemEnsaio } from "@/components/item-ensaio";
import { Alerta } from "@/components/ui/alerta";
import { classesBotao } from "@/components/ui/estilos-botao";
import { listarEnsaios, type Ensaio } from "@/lib/dados";
import { LISTA_STATUS, STATUS, formatarData, hojeISO, nomeMes, type Status } from "@/lib/formato";

export const metadata: Metadata = { title: "Agenda" };

type SP = Record<string, string | string[] | undefined>;

function qs(base: SP, mudar: Record<string, string | undefined>) {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries({ ...base, ...mudar })) {
    if (typeof v === "string" && v !== "" && k !== "aviso") p.set(k, v);
  }
  const s = p.toString();
  return `/painel/agenda${s ? `?${s}` : ""}`;
}

function Abas({ sp, modo }: { sp: SP; modo: string }) {
  const abas = [
    { id: "lista", rotulo: "Lista" },
    { id: "calendario", rotulo: "Calendário" },
  ];
  return (
    <div className="inline-flex rounded-xl border border-borda bg-superficie p-1" role="tablist">
      {abas.map((a) => (
        <Link
          key={a.id}
          href={qs(sp, { modo: a.id === "lista" ? undefined : a.id, dia: undefined })}
          role="tab"
          aria-selected={modo === a.id}
          className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
            modo === a.id ? "bg-terracota text-papel" : "text-tinta-suave hover:text-tinta"
          }`}
        >
          {a.rotulo}
        </Link>
      ))}
    </div>
  );
}

export default async function AgendaPage({ searchParams }: PageProps<"/painel/agenda">) {
  const sp = (await searchParams) as SP;
  const modo = sp.modo === "calendario" ? "calendario" : "lista";
  const status = LISTA_STATUS.includes(sp.status as Status) ? (sp.status as Status) : undefined;
  const hoje = hojeISO();

  return (
    <div className="flex flex-col gap-6">
      {sp.aviso === "ensaio-excluido" ? <Alerta tipo="sucesso">Ensaio excluído.</Alerta> : null}
      <Cabecalho
        titulo="Agenda"
        acoes={<Link href="/painel/ensaios/novo" className={classesBotao("primario")}>+ Novo ensaio</Link>}
      />
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Abas sp={sp} modo={modo} />
        <nav className="-mx-1 flex gap-1 overflow-x-auto px-1" aria-label="Filtrar por status">
          {[undefined, ...LISTA_STATUS].map((s) => (
            <Link
              key={s ?? "todos"}
              href={qs(sp, { status: s })}
              aria-current={status === s ? "true" : undefined}
              className={`rounded-full border px-3 py-1.5 text-sm font-medium whitespace-nowrap transition ${
                status === s ? "border-tinta bg-tinta text-papel" : "border-borda bg-superficie text-tinta-suave hover:text-tinta"
              }`}
            >
              {s ? STATUS[s].rotulo : "Todos"}
            </Link>
          ))}
        </nav>
      </div>
      {modo === "lista" ? <Lista sp={sp} status={status} hoje={hoje} /> : <Calendario sp={sp} status={status} hoje={hoje} />}
    </div>
  );
}

async function Lista({ sp, status, hoje }: { sp: SP; status?: Status; hoje: string }) {
  const periodo = sp.periodo === "anteriores" || sp.periodo === "todos" ? sp.periodo : "proximos";
  const anteriores = periodo === "anteriores";
  const ensaios = await listarEnsaios(
    periodo === "todos"
      ? { status, ordem: "desc" }
      : anteriores
        ? { ate: hoje, status, ordem: "desc" }
        : { de: hoje, status, ordem: "asc" },
  );
  const lista = anteriores ? ensaios.filter((e) => e.data < hoje) : ensaios;

  // Agrupa por mês para facilitar a leitura.
  const grupos = new Map<string, Ensaio[]>();
  for (const e of lista) {
    const chave = e.data.slice(0, 7);
    grupos.set(chave, [...(grupos.get(chave) ?? []), e]);
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex gap-4 border-b border-borda text-sm font-medium">
        {[
          { id: undefined, chave: "proximos", rotulo: "Próximos" },
          { id: "anteriores", chave: "anteriores", rotulo: "Anteriores" },
          { id: "todos", chave: "todos", rotulo: "Todos" },
        ].map((p) => {
          const ativo = p.chave === periodo;
          return (
            <Link
              key={p.rotulo}
              href={qs(sp, { periodo: p.id })}
              className={`-mb-px border-b-2 pb-2 ${ativo ? "border-terracota text-tinta" : "border-transparent text-tinta-suave hover:text-tinta"}`}
            >
              {p.rotulo}
            </Link>
          );
        })}
      </div>
      {lista.length === 0 ? (
        <Vazio
          titulo={anteriores ? "Nenhum ensaio anterior" : periodo === "todos" ? "Nenhum ensaio encontrado" : "Nenhum ensaio agendado"}
          texto={anteriores ? "Os ensaios que já passaram aparecem aqui." : "Quando você agendar um ensaio, ele aparece aqui."}
          acao={periodo === "proximos" ? <Link href="/painel/ensaios/novo" className={classesBotao("primario")}>Agendar ensaio</Link> : undefined}
        />
      ) : (
        [...grupos.entries()].map(([mes, itens]) => {
          const [a, m] = mes.split("-").map(Number);
          return (
            <section key={mes} className="flex flex-col gap-2">
              <h2 className="text-sm font-semibold uppercase tracking-wide text-tinta-suave">
                {nomeMes(m)} {a}
              </h2>
              <ul className="flex flex-col gap-2">
                {itens.map((e) => <ItemEnsaio key={e.id} e={e} />)}
              </ul>
            </section>
          );
        })
      )}
    </div>
  );
}

const SEMANA = ["D", "S", "T", "Q", "Q", "S", "S"];

async function Calendario({ sp, status, hoje }: { sp: SP; status?: Status; hoje: string }) {
  const mesParam = typeof sp.mes === "string" && /^\d{4}-(0[1-9]|1[0-2])$/.test(sp.mes) ? sp.mes : hoje.slice(0, 7);
  const [ano, mes] = mesParam.split("-").map(Number);
  const diasNoMes = new Date(Date.UTC(ano, mes, 0)).getUTCDate();
  const primeiroDiaSemana = new Date(Date.UTC(ano, mes - 1, 1)).getUTCDay();
  const pad = (n: number) => String(n).padStart(2, "0");
  const inicio = `${ano}-${pad(mes)}-01`;
  const fim = `${ano}-${pad(mes)}-${pad(diasNoMes)}`;
  const anterior = mes === 1 ? `${ano - 1}-12` : `${ano}-${pad(mes - 1)}`;
  const proximo = mes === 12 ? `${ano + 1}-01` : `${ano}-${pad(mes + 1)}`;

  const ensaios = await listarEnsaios({ de: inicio, ate: fim, status });
  const porDia = new Map<string, Ensaio[]>();
  for (const e of ensaios) porDia.set(e.data, [...(porDia.get(e.data) ?? []), e]);

  const diaSel = typeof sp.dia === "string" && sp.dia.startsWith(mesParam) && /^\d{4}-\d{2}-\d{2}$/.test(sp.dia) ? sp.dia : null;
  const celulas: (number | null)[] = [
    ...Array<null>(primeiroDiaSemana).fill(null),
    ...Array.from({ length: diasNoMes }, (_, i) => i + 1),
  ];
  while (celulas.length % 7) celulas.push(null);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <Link href={qs(sp, { mes: anterior, dia: undefined })} className={classesBotao("secundario", "h-10 w-10 px-0")} aria-label="Mês anterior">‹</Link>
        <h2 className="font-display text-xl font-semibold first-letter:uppercase">{nomeMes(mes)} {ano}</h2>
        <Link href={qs(sp, { mes: proximo, dia: undefined })} className={classesBotao("secundario", "h-10 w-10 px-0")} aria-label="Próximo mês">›</Link>
      </div>

      <div className="overflow-hidden rounded-cartao border border-borda bg-superficie">
        <div className="grid grid-cols-7 border-b border-borda bg-papel text-center text-xs font-semibold text-tinta-suave">
          {SEMANA.map((d, i) => <div key={i} className="py-2">{d}</div>)}
        </div>
        <div className="grid grid-cols-7">
          {celulas.map((dia, i) => {
            if (!dia) return <div key={i} className="min-h-14 border-b border-r border-borda/60 bg-papel/40 sm:min-h-24" />;
            const iso = `${ano}-${pad(mes)}-${pad(dia)}`;
            const doDia = porDia.get(iso) ?? [];
            const ehHoje = iso === hoje;
            const sel = iso === diaSel;
            return (
              <Link
                key={i}
                href={qs(sp, { mes: mesParam, dia: iso })}
                aria-label={`${formatarData(iso)}: ${doDia.length} ensaio(s)`}
                className={`flex min-h-14 flex-col gap-1 border-b border-r border-borda/60 p-1.5 transition hover:bg-papel sm:min-h-24 ${sel ? "bg-terracota-claro/60" : ""}`}
              >
                <span
                  className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold ${
                    ehHoje ? "bg-terracota text-papel" : "text-tinta"
                  }`}
                >
                  {dia}
                </span>
                {/* celular: bolinhas; telas maiores: títulos */}
                <span className="flex flex-wrap gap-0.5 sm:hidden">
                  {doDia.slice(0, 3).map((e) => <span key={e.id} className="h-1.5 w-1.5 rounded-full bg-terracota" />)}
                </span>
                <span className="hidden flex-col gap-0.5 sm:flex">
                  {doDia.slice(0, 2).map((e) => (
                    <span key={e.id} className="truncate rounded bg-terracota-claro px-1 text-[11px] font-medium text-terracota-escuro">
                      {e.hora ? `${e.hora.slice(0, 5)} ` : ""}{e.titulo}
                    </span>
                  ))}
                  {doDia.length > 2 ? <span className="text-[11px] text-tinta-suave">+{doDia.length - 2}</span> : null}
                </span>
              </Link>
            );
          })}
        </div>
      </div>

      {diaSel ? (
        <section className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-3">
            <h3 className="font-semibold first-letter:uppercase">{formatarData(diaSel, true)}</h3>
            <Link href={`/painel/ensaios/novo?data=${diaSel}`} className={classesBotao("primario", "h-10 px-4 text-sm")}>+ Agendar</Link>
          </div>
          {(porDia.get(diaSel) ?? []).length ? (
            <ul className="flex flex-col gap-2">
              {(porDia.get(diaSel) ?? []).map((e) => <ItemEnsaio key={e.id} e={e} />)}
            </ul>
          ) : (
            <p className="text-sm text-tinta-suave">Nenhum ensaio neste dia.</p>
          )}
        </section>
      ) : (
        <p className="text-center text-sm text-tinta-suave">
          {ensaios.length ? `${ensaios.length} ensaio(s) neste mês. ` : "Nenhum ensaio neste mês. "}
          Toque em um dia para ver os detalhes ou agendar.
        </p>
      )}
    </div>
  );
}
