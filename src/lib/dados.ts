import "server-only";
import { exigirUsuario } from "@/lib/auth";
import type { Status } from "@/lib/formato";

export type Cliente = {
  id: string;
  nome: string;
  email: string | null;
  whatsapp: string | null;
  cpf: string | null;
  instagram: string | null;
  observacoes: string | null;
  criado_em: string;
};

export type Ensaio = {
  id: string;
  cliente_id: string;
  titulo: string;
  data: string;
  hora: string | null;
  local: string | null;
  valor_centavos: number;
  status: Status;
  observacoes: string | null;
  clientes: { nome: string } | null;
};

const CAMPOS_ENSAIO = "id, cliente_id, titulo, data, hora, local, valor_centavos, status, observacoes, clientes(nome)";

function falha(oque: string): never {
  throw new Error(`Não foi possível carregar ${oque}. Verifique se o SQL da Etapa 2 foi aplicado no Supabase.`);
}

export async function listarClientes(busca?: string): Promise<Cliente[]> {
  const { supabase } = await exigirUsuario();
  let q = supabase.from("clientes").select("*").order("nome").limit(500);
  const termo = busca?.trim().replace(/[%_,()]/g, " ").slice(0, 60);
  if (termo) q = q.or(`nome.ilike.%${termo}%,email.ilike.%${termo}%,whatsapp.ilike.%${termo.replace(/\D/g, "") || termo}%`);
  const { data, error } = await q;
  if (error) falha("os clientes");
  return data as Cliente[];
}

export async function obterCliente(id: string): Promise<Cliente | null> {
  const { supabase } = await exigirUsuario();
  const { data, error } = await supabase.from("clientes").select("*").eq("id", id).maybeSingle();
  if (error) falha("o cliente");
  return data as Cliente | null;
}

export async function listarEnsaios(filtro: {
  de?: string;
  ate?: string;
  status?: Status;
  clienteId?: string;
  ordem?: "asc" | "desc";
  limite?: number;
}): Promise<Ensaio[]> {
  const { supabase } = await exigirUsuario();
  let q = supabase
    .from("ensaios")
    .select(CAMPOS_ENSAIO)
    .order("data", { ascending: filtro.ordem !== "desc" })
    .order("hora", { ascending: filtro.ordem !== "desc", nullsFirst: true })
    .limit(filtro.limite ?? 500);
  if (filtro.de) q = q.gte("data", filtro.de);
  if (filtro.ate) q = q.lte("data", filtro.ate);
  if (filtro.status) q = q.eq("status", filtro.status);
  if (filtro.clienteId) q = q.eq("cliente_id", filtro.clienteId);
  const { data, error } = await q;
  if (error) falha("os ensaios");
  return data as unknown as Ensaio[];
}

export async function obterEnsaio(id: string): Promise<Ensaio | null> {
  const { supabase } = await exigirUsuario();
  const { data, error } = await supabase.from("ensaios").select(CAMPOS_ENSAIO).eq("id", id).maybeSingle();
  if (error) falha("o ensaio");
  return data as unknown as Ensaio | null;
}

export async function contarPorStatus(): Promise<Record<Status, number>> {
  const { supabase } = await exigirUsuario();
  const r = await Promise.all(
    (["agendado", "realizado", "entregue"] as Status[]).map((s) =>
      supabase.from("ensaios").select("id", { count: "exact", head: true }).eq("status", s),
    ),
  );
  if (r.some((x) => x.error)) falha("os números do painel");
  return { agendado: r[0].count ?? 0, realizado: r[1].count ?? 0, entregue: r[2].count ?? 0 };
}
