"use server";

import { protegido } from "@/lib/acao-segura";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { traduzirErroAuth } from "@/lib/erros";
import { caminhoSeguro, urlDoSite } from "@/lib/site";
import {
  cadastroSchema,
  entrarSchema,
  errosPorCampo,
  recuperarSchema,
  redefinirSchema,
  type EstadoForm,
} from "@/lib/validacao";

function texto(fd: FormData, campo: string) {
  const v = fd.get(campo);
  return typeof v === "string" ? v : "";
}

export async function cadastrar(_: EstadoForm, fd: FormData): Promise<EstadoForm> {
  return protegido("cadastrar", () => _cadastrar(_, fd), fd.get("email") ? { email: String(fd.get("email")) } : undefined);
}

async function _cadastrar(_: EstadoForm, fd: FormData): Promise<EstadoForm> {
  const bruto = {
    nome: texto(fd, "nome"),
    email: texto(fd, "email"),
    senha: texto(fd, "senha"),
    aceite: texto(fd, "aceite"),
  };
  const valores = { nome: bruto.nome, email: bruto.email };
  const r = cadastroSchema.safeParse(bruto);
  if (!r.success) return { campos: errosPorCampo(r.error), valores };

  const supabase = await createClient();
  const site = await urlDoSite();
  const { data, error } = await supabase.auth.signUp({
    email: r.data.email,
    password: r.data.senha,
    options: {
      data: { nome: r.data.nome },
      emailRedirectTo: `${site}/auth/confirmar?next=/painel`,
    },
  });

  if (error) return { erro: traduzirErroAuth(error), valores };

  // Quando o e-mail já existe, o Supabase devolve um usuário sem identidades.
  if (data.user && data.user.identities?.length === 0) {
    return {
      erro: "Já existe uma conta com este e-mail. Entre ou recupere sua senha.",
      valores,
    };
  }

  // Se a confirmação por e-mail estiver desligada, a pessoa já entra direto.
  if (data.session) redirect("/painel");

  return {
    sucesso: `Quase lá! Enviamos um link de confirmação para ${r.data.email}. Abra o e-mail (veja também o spam) para ativar sua conta.`,
  };
}

export async function entrar(_: EstadoForm, fd: FormData): Promise<EstadoForm> {
  return protegido("entrar", () => _entrar(_, fd), fd.get("email") ? { email: String(fd.get("email")) } : undefined);
}

async function _entrar(_: EstadoForm, fd: FormData): Promise<EstadoForm> {
  const bruto = { email: texto(fd, "email"), senha: texto(fd, "senha") };
  const valores = { email: bruto.email };
  const r = entrarSchema.safeParse(bruto);
  if (!r.success) return { campos: errosPorCampo(r.error), valores };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: r.data.email,
    password: r.data.senha,
  });
  if (error) {
    return { erro: traduzirErroAuth(error), valores, codigo: error.code ?? undefined };
  }

  redirect(caminhoSeguro(texto(fd, "voltar")));
}

export async function recuperarSenha(_: EstadoForm, fd: FormData): Promise<EstadoForm> {
  return protegido("recuperarSenha", () => _recuperarSenha(_, fd), fd.get("email") ? { email: String(fd.get("email")) } : undefined);
}

async function _recuperarSenha(_: EstadoForm, fd: FormData): Promise<EstadoForm> {
  const bruto = { email: texto(fd, "email") };
  const r = recuperarSchema.safeParse(bruto);
  if (!r.success) return { campos: errosPorCampo(r.error), valores: bruto };

  const supabase = await createClient();
  const site = await urlDoSite();
  const { error } = await supabase.auth.resetPasswordForEmail(r.data.email, {
    redirectTo: `${site}/auth/confirmar?next=/redefinir-senha`,
  });

  // Só mostramos erro de limite de envio; nos demais casos a mensagem é a mesma,
  // para não revelar quais e-mails têm conta.
  if (error && (error.status === 429 || error.code?.includes("rate_limit"))) {
    return { erro: traduzirErroAuth(error), valores: bruto };
  }
  return {
    sucesso: `Se existir uma conta para ${r.data.email}, você vai receber um link para criar uma nova senha em alguns minutos.`,
  };
}

export async function redefinirSenha(_: EstadoForm, fd: FormData): Promise<EstadoForm> {
  return protegido("redefinirSenha", () => _redefinirSenha(_, fd), fd.get("email") ? { email: String(fd.get("email")) } : undefined);
}

async function _redefinirSenha(_: EstadoForm, fd: FormData): Promise<EstadoForm> {
  const r = redefinirSchema.safeParse({
    senha: texto(fd, "senha"),
    confirmacao: texto(fd, "confirmacao"),
  });
  if (!r.success) return { campos: errosPorCampo(r.error) };

  const supabase = await createClient();
  const { data: u } = await supabase.auth.getUser();
  if (!u.user) {
    return { erro: "Sua sessão expirou. Peça um novo link de recuperação." };
  }

  const { error } = await supabase.auth.updateUser({ password: r.data.senha });
  if (error) return { erro: traduzirErroAuth(error) };

  redirect("/painel?aviso=senha-alterada");
}

export async function sair() {
  try {
    const supabase = await createClient();
    await supabase.auth.signOut();
  } catch (e) {
    console.error("[acao:sair]", e);
  }
  redirect("/entrar");
}

export async function reenviarConfirmacao(_: EstadoForm, fd: FormData): Promise<EstadoForm> {
  return protegido("reenviarConfirmacao", () => _reenviarConfirmacao(_, fd), fd.get("email") ? { email: String(fd.get("email")) } : undefined);
}

async function _reenviarConfirmacao(_: EstadoForm, fd: FormData): Promise<EstadoForm> {
  const bruto = { email: texto(fd, "email") };
  const r = recuperarSchema.safeParse(bruto);
  if (!r.success) return { campos: errosPorCampo(r.error), valores: bruto };

  const supabase = await createClient();
  const site = await urlDoSite();
  const { error } = await supabase.auth.resend({
    type: "signup",
    email: r.data.email,
    options: { emailRedirectTo: `${site}/auth/confirmar?next=/painel` },
  });

  if (error && (error.status === 429 || error.code?.includes("rate_limit"))) {
    return { erro: traduzirErroAuth(error), valores: bruto };
  }
  return {
    sucesso: `Se ${r.data.email} tiver um cadastro aguardando confirmação, um novo link chegará em alguns minutos. Use sempre o e-mail mais recente.`,
  };
}
