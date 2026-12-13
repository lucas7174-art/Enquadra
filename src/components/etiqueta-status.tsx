import { STATUS, type Status } from "@/lib/formato";

export function EtiquetaStatus({ status }: { status: Status }) {
  const s = STATUS[status];
  return <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${s.classe}`}>{s.rotulo}</span>;
}
