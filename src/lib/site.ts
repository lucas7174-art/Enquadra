import "server-only";
import { headers } from "next/headers";

/** Endereço base do site, usado nos links enviados por e-mail. */
export async function urlDoSite(): Promise<string> {
  const fixo = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "");
  if (fixo) return fixo;
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}

/** Aceita apenas caminhos internos (evita redirecionar para sites externos). */
export function caminhoSeguro(valor: string | null | undefined, padrao = "/painel"): string {
  if (!valor || !valor.startsWith("/") || valor.startsWith("//") || valor.includes("\\")) {
    return padrao;
  }
  return valor;
}
