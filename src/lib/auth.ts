import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type Perfil = {
  id: string;
  nome: string;
  whatsapp: string | null;
  logo_path: string | null;
  email: string;
};

/** Retorna o fotógrafo logado (ou manda para o login). Validado no servidor. */
export const exigirUsuario = cache(async () => {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) redirect("/entrar");
  return { supabase, user: data.user };
});

/** Perfil do fotógrafo logado. RLS garante que só o próprio perfil é lido. */
export const obterPerfil = cache(async (): Promise<Perfil> => {
  const { supabase, user } = await exigirUsuario();
  const { data, error } = await supabase
    .from("perfis")
    .select("id, nome, whatsapp, logo_path")
    .eq("id", user.id)
    .maybeSingle();

  if (error) {
    throw new Error(
      "Não foi possível carregar seu perfil. Verifique se o SQL da Etapa 1 foi aplicado no Supabase.",
    );
  }

  return {
    id: user.id,
    email: user.email ?? "",
    nome: data?.nome ?? (user.user_metadata?.nome as string | undefined) ?? "",
    whatsapp: data?.whatsapp ?? null,
    logo_path: data?.logo_path ?? null,
  };
});

export function urlPublicaLogo(path: string | null): string | null {
  if (!path) return null;
  let base = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ?? "";
  try {
    base = new URL(base).origin;
  } catch {}
  return `${base}/storage/v1/object/public/logos/${path}`;
}
