import Link from "next/link";
import { EtiquetaStatus } from "@/components/etiqueta-status";
import type { Ensaio } from "@/lib/dados";
import { formatarHora, formatarReais, partesData, nomeMes } from "@/lib/formato";

export function ItemEnsaio({ e, mostrarCliente = true }: { e: Ensaio; mostrarCliente?: boolean }) {
  const { dia, mes } = partesData(e.data);
  return (
    <li>
      <Link
        href={`/painel/ensaios/${e.id}`}
        className="flex items-center gap-4 rounded-2xl border border-borda bg-superficie p-3 pr-4 transition hover:border-terracota/40 hover:shadow-sm"
      >
        <div className="flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-xl bg-papel-escuro">
          <span className="font-display text-xl leading-none font-semibold">{dia}</span>
          <span className="text-[11px] font-medium uppercase text-tinta-suave">{nomeMes(mes).slice(0, 3)}</span>
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate font-semibold">{e.titulo}</p>
          <p className="truncate text-sm text-tinta-suave">
            {[mostrarCliente ? e.clientes?.nome : null, formatarHora(e.hora), e.local].filter(Boolean).join(" · ")}
          </p>
        </div>
        <div className="flex shrink-0 flex-col items-end gap-1">
          <EtiquetaStatus status={e.status} />
          {e.valor_centavos ? <span className="text-xs text-tinta-suave">{formatarReais(e.valor_centavos)}</span> : null}
        </div>
      </Link>
    </li>
  );
}
