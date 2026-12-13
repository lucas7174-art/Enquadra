"use server";

import { protegido } from "@/lib/acao-segura";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import sharp from "sharp";
import { exigirUsuario } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { errosPorCampo, perfilSchema, type EstadoForm } from "@/lib/validacao";

const TAMANHO_MAX_LOGO = 4 * 1024 * 1024; // 4 MB
const FORMATOS_LOGO = ["jpeg", "png", "webp"];

export async function salvarPerfil(_: EstadoForm, fd: FormData): Promise<EstadoForm> {
  return protegido("salvarPerfil", () => _salvarPerfil(_, fd), fd.get("email") ? { email: String(fd.get("email")) } : undefined);
}

async function _salvarPerfil(_: EstadoForm, fd: FormData): Promise<EstadoForm> {
  const bruto = {
    nome: String(fd.get("nome") ?? ""),
    whatsapp: String(fd.get("whatsapp") ?? ""),
  };
  const r = perfilSchema.safeParse(bruto);
  if (!r.success) return { campos: errosPorCampo(r.error), valores: bruto };

  const { supabase, user } = await exigirUsuario();
  const { error } = await supabase
    .from("perfis")
    .update({ nome: r.data.nome, whatsapp: r.data.whatsapp })
    .eq("id", user.id);

  if (error) return { erro: "Não foi possível salvar. Tente novamente.", valores: bruto };

  revalidatePath("/painel", "layout");
  return { sucesso: "Perfil atualizado." };
}

export async function enviarLogo(_: EstadoForm, fd: FormData): Promise<EstadoForm> {
  return protegido("enviarLogo", () => _enviarLogo(_, fd), fd.get("email") ? { email: String(fd.get("email")) } : undefined);
}

async function _enviarLogo(_: EstadoForm, fd: FormData): Promise<EstadoForm> {
  const arquivo = fd.get("logo");
  if (!(arquivo instanceof File) || arquivo.size === 0) {
    return { erro: "Escolha uma imagem para enviar." };
  }
  if (arquivo.size > TAMANHO_MAX_LOGO) {
    return { erro: "A imagem é grande demais. O limite é 4 MB." };
  }

  // Confere o conteúdo real do arquivo (não confia na extensão) e otimiza.
  let webp: Buffer;
  try {
    const entrada = Buffer.from(await arquivo.arrayBuffer());
    const meta = await sharp(entrada).metadata();
    if (!meta.format || !FORMATOS_LOGO.includes(meta.format)) {
      return { erro: "Formato não aceito. Envie JPG, PNG ou WEBP." };
    }
    webp = await sharp(entrada)
      .rotate()
      .resize(600, 600, { fit: "inside", withoutEnlargement: true })
      .webp({ quality: 90 })
      .toBuffer();
  } catch {
    return { erro: "Não conseguimos ler esta imagem. Tente outro arquivo." };
  }

  const { supabase, user } = await exigirUsuario();
  const { data: atual } = await supabase.from("perfis").select("logo_path").eq("id", user.id).single();

  const caminho = `${user.id}/logo-${Date.now()}.webp`;
  const { error: upErr } = await supabase.storage
    .from("logos")
    .upload(caminho, webp, { contentType: "image/webp", cacheControl: "31536000", upsert: false });
  if (upErr) return { erro: "Falha ao enviar a imagem. Tente novamente." };

  const { error } = await supabase.from("perfis").update({ logo_path: caminho }).eq("id", user.id);
  if (error) {
    await supabase.storage.from("logos").remove([caminho]);
    return { erro: "Não foi possível salvar a logo. Tente novamente." };
  }

  if (atual?.logo_path) await supabase.storage.from("logos").remove([atual.logo_path]);

  revalidatePath("/painel", "layout");
  return { sucesso: "Logo atualizada." };
}

export async function removerLogo(): Promise<EstadoForm> {
  return protegido("removerLogo", () => _removerLogo(), undefined);
}

async function _removerLogo(): Promise<EstadoForm> {
  const { supabase, user } = await exigirUsuario();
  const { data: atual } = await supabase.from("perfis").select("logo_path").eq("id", user.id).single();
  if (!atual?.logo_path) return {};

  const { error } = await supabase.from("perfis").update({ logo_path: null }).eq("id", user.id);
  if (error) return { erro: "Não foi possível remover a logo." };
  await supabase.storage.from("logos").remove([atual.logo_path]);

  revalidatePath("/painel", "layout");
  return { sucesso: "Logo removida." };
}

/** LGPD: o fotógrafo pode apagar a própria conta e todos os dados dela. */
export async function excluirConta(_: EstadoForm, fd: FormData): Promise<EstadoForm> {
  return protegido("excluirConta", () => _excluirConta(_, fd), fd.get("email") ? { email: String(fd.get("email")) } : undefined);
}

async function _excluirConta(_: EstadoForm, fd: FormData): Promise<EstadoForm> {
  if (String(fd.get("confirmacao") ?? "").trim().toUpperCase() !== "EXCLUIR") {
    return { campos: { confirmacao: 'Digite EXCLUIR para confirmar.' } };
  }

  const { supabase, user } = await exigirUsuario();
  const admin = createAdminClient();

  // Apaga todos os arquivos da pasta do fotógrafo no armazenamento.
  const { data: arquivos } = await admin.storage.from("logos").list(user.id, { limit: 1000 });
  if (arquivos?.length) {
    await admin.storage.from("logos").remove(arquivos.map((a) => `${user.id}/${a.name}`));
  }

  // Apagar o usuário apaga em cascata todas as linhas ligadas a ele no banco.
  const { error } = await admin.auth.admin.deleteUser(user.id);
  if (error) {
    return { erro: "Não foi possível excluir a conta agora. Tente novamente ou fale com o suporte." };
  }

  await supabase.auth.signOut({ scope: "local" });
  redirect("/?aviso=conta-excluida");
}
