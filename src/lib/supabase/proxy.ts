import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

const ROTAS_PROTEGIDAS = ["/painel", "/redefinir-senha"];
const ROTAS_SO_VISITANTE = ["/entrar", "/cadastro", "/recuperar-senha", "/reenviar-confirmacao"];

function comeca(path: string, rotas: string[]) {
  return rotas.some((r) => path === r || path.startsWith(`${r}/`));
}

/** Renova a sessão do Supabase a cada navegação e protege as rotas do painel. */
export async function updateSession(request: NextRequest) {
  // O Supabase devolve links vencidos/inválidos com ?error_code=... em qualquer página.
  const { pathname, searchParams } = request.nextUrl;
  if (searchParams.has("error_code") && !pathname.startsWith("/auth/")) {
    const u = request.nextUrl.clone();
    u.pathname = "/entrar";
    u.search = "?erro=link-invalido";
    return NextResponse.redirect(u);
  }

  const bruto = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  let url = bruto;
  try {
    url = bruto ? new URL(bruto).origin : bruto;
  } catch {}
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) {
    return NextResponse.next({ request });
  }

  let response = NextResponse.next({ request });

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options),
        );
        Object.entries(headers ?? {}).forEach(([k, v]) => response.headers.set(k, v));
      },
    },
  });

  // Não coloque código entre createServerClient e getClaims.
  const { data } = await supabase.auth.getClaims();
  const logado = Boolean(data?.claims?.sub);
  const path = request.nextUrl.pathname;

  const redirecionar = (destino: string, params?: Record<string, string>) => {
    const u = request.nextUrl.clone();
    u.pathname = destino;
    u.search = "";
    Object.entries(params ?? {}).forEach(([k, v]) => u.searchParams.set(k, v));
    const r = NextResponse.redirect(u);
    response.cookies.getAll().forEach((c) => r.cookies.set(c));
    return r;
  };

  if (!logado && comeca(path, ROTAS_PROTEGIDAS)) {
    return redirecionar("/entrar", { voltar: path });
  }
  if (logado && comeca(path, ROTAS_SO_VISITANTE)) {
    return redirecionar("/painel");
  }

  return response;
}
