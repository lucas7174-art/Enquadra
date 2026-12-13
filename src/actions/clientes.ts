"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { protegido } from "@/lib/acao-segura";
import { exigirUsuario } from "@/lib/auth";
import { clienteSchema, errosPorCampo, type EstadoForm } from "@/lib/validacao";

const CAMPOS = ["nome", "email", "whatsapp", "cpf", "instagram", "observacoes"] as const;

function ler(fd: FormData) {
  return Object.fromEntries(CAMPOS.map((c) => [c, String(fd.get(c) ?? "")])) as Record<(typeof CAMPOS)[number], string>;
}

export async function salvarCliente(_: EstadoForm, fd: FormData): Promise<EstadoForm> {
  const bruto = ler(fd);
  return protegido("salvarCliente", async () => {
    const r = clienteSchema.safeParse(bruto);
    if (!r.success) return { campos: errosPorCampo(r.error), valores: bruto };

    const id = String(fd.get("id") ?? "");
    const { supabase } = await exigirUsuario();

    if (id) {
      if (!z.uuid().safeParse(id).success) return { erro: "Cliente inválido.", valores: bruto };
      const { data, error } = await supabase.from("clientes").update(r.data).eq("id", id).select("id");
      if (error) return { erro: "Não foi possível salvar o cliente. Tente novamente.", valores: bruto };
      if (!data?.length) return { erro: "Cliente não encontrado.", valores: bruto };
      revalidatePath("/painel", "layout");
      redirect(`/painel/clientes/${id}?aviso=salvo`);
    }

    const { data, error } = await supabase.from("clientes").insert(r.data).select("id").single();
    if (error || !data) return { erro: "Não foi possível cadastrar o cliente. Tente novamente.", valores: bruto };
    revalidatePath("/painel", "layout");
    const voltar = String(fd.get("voltar") ?? "");
    if (voltar === "novo-ensaio") redirect(`/painel/ensaios/novo?cliente=${data.id}`);
    redirect(`/painel/clientes/${data.id}?aviso=criado`);
  }, bruto);
}

/** LGPD: apaga o cliente e todos os ensaios dele. */
export async function excluirCliente(_: EstadoForm, fd: FormData): Promise<EstadoForm> {
  return protegido("excluirCliente", async () => {
    const id = String(fd.get("id") ?? "");
    if (!z.uuid().safeParse(id).success) return { erro: "Cliente inválido." };
    if (String(fd.get("confirmacao") ?? "").trim().toUpperCase() !== "EXCLUIR") {
      return { campos: { confirmacao: "Digite EXCLUIR para confirmar." } };
    }
    const { supabase } = await exigirUsuario();
    const { data, error } = await supabase.from("clientes").delete().eq("id", id).select("id");
    if (error) return { erro: "Não foi possível excluir. Tente novamente." };
    if (!data?.length) return { erro: "Cliente não encontrado." };
    revalidatePath("/painel", "layout");
    redirect("/painel/clientes?aviso=excluido");
  });
}
