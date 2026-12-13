"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { protegido } from "@/lib/acao-segura";
import { exigirUsuario } from "@/lib/auth";
import { ensaioSchema, errosPorCampo, type EstadoForm } from "@/lib/validacao";

const CAMPOS = ["cliente_id", "titulo", "data", "hora", "local", "valor", "status", "observacoes"] as const;

export async function salvarEnsaio(_: EstadoForm, fd: FormData): Promise<EstadoForm> {
  const bruto = Object.fromEntries(CAMPOS.map((c) => [c, String(fd.get(c) ?? "")]));
  return protegido("salvarEnsaio", async () => {
    const r = ensaioSchema.safeParse(bruto);
    if (!r.success) return { campos: errosPorCampo(r.error), valores: bruto };

    const { valor, ...resto } = r.data;
    const linha = { ...resto, valor_centavos: valor };
    const id = String(fd.get("id") ?? "");
    const { supabase } = await exigirUsuario();

    // Confere que o cliente é deste fotógrafo (o banco também garante).
    const { data: cli } = await supabase.from("clientes").select("id").eq("id", linha.cliente_id).maybeSingle();
    if (!cli) return { campos: { cliente_id: "Cliente não encontrado." }, valores: bruto };

    if (id) {
      if (!z.uuid().safeParse(id).success) return { erro: "Ensaio inválido.", valores: bruto };
      const { data, error } = await supabase.from("ensaios").update(linha).eq("id", id).select("id");
      if (error) return { erro: "Não foi possível salvar o ensaio. Tente novamente.", valores: bruto };
      if (!data?.length) return { erro: "Ensaio não encontrado.", valores: bruto };
      revalidatePath("/painel", "layout");
      redirect(`/painel/ensaios/${id}?aviso=salvo`);
    }

    const { data, error } = await supabase.from("ensaios").insert(linha).select("id").single();
    if (error || !data) return { erro: "Não foi possível criar o ensaio. Tente novamente.", valores: bruto };
    revalidatePath("/painel", "layout");
    redirect(`/painel/ensaios/${data.id}?aviso=criado`);
  }, bruto);
}

export async function mudarStatus(_: EstadoForm, fd: FormData): Promise<EstadoForm> {
  return protegido("mudarStatus", async () => {
    const id = String(fd.get("id") ?? "");
    const status = z.enum(["agendado", "realizado", "entregue"]).safeParse(fd.get("status"));
    if (!z.uuid().safeParse(id).success || !status.success) return { erro: "Pedido inválido." };
    const { supabase } = await exigirUsuario();
    const { data, error } = await supabase.from("ensaios").update({ status: status.data }).eq("id", id).select("id");
    if (error || !data?.length) return { erro: "Não foi possível mudar o status." };
    revalidatePath("/painel", "layout");
    return { sucesso: "Status atualizado." };
  });
}

export async function excluirEnsaio(_: EstadoForm, fd: FormData): Promise<EstadoForm> {
  return protegido("excluirEnsaio", async () => {
    const id = String(fd.get("id") ?? "");
    if (!z.uuid().safeParse(id).success) return { erro: "Ensaio inválido." };
    const { supabase } = await exigirUsuario();
    const { data, error } = await supabase.from("ensaios").delete().eq("id", id).select("id");
    if (error || !data?.length) return { erro: "Não foi possível excluir o ensaio." };
    revalidatePath("/painel", "layout");
    redirect("/painel/agenda?aviso=ensaio-excluido");
  });
}
