import { NextResponse, type NextRequest } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import { caminhoSeguro } from "@/lib/site";

const TIPOS: EmailOtpType[] = ["email", "signup", "recovery", "email_change", "invite", "magiclink"];

/**
 * Recebe os links enviados por e-mail (confirmação de cadastro e recuperação
 * de senha), valida no Supabase e cria a sessão do fotógrafo.
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const tokenHash = searchParams.get("token_hash");
  const tipo = searchParams.get("type") as EmailOtpType | null;
  const code = searchParams.get("code");
  const next = caminhoSeguro(searchParams.get("next"));

  const supabase = await createClient();
  let ok = false;

  if (tokenHash && tipo && TIPOS.includes(tipo)) {
    const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type: tipo });
    ok = !error;
  } else if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    ok = !error;
  }

  if (!ok) {
    // Link aberto em outro navegador/aparelho: no cadastro, o e-mail já foi
    // confirmado pelo Supabase antes de chegar aqui; só falta entrar.
    const motivo = code && !searchParams.get("error_code") ? "outro-navegador" : "link-invalido";
    return NextResponse.redirect(new URL(`/entrar?erro=${motivo}`, origin));
  }

  const destino = tipo === "recovery" ? "/redefinir-senha" : next;
  const url = new URL(destino, origin);
  if (destino === "/painel") url.searchParams.set("aviso", "email-confirmado");
  return NextResponse.redirect(url);
}
