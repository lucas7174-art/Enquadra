import type { Metadata } from "next";
import { headers } from "next/headers";
import { createClient } from "@supabase/supabase-js";
import { Marca } from "@/components/marca";

export const metadata: Metadata = { title: "Diagnóstico", robots: { index: false } };
export const dynamic = "force-dynamic";

type Item = { ok: boolean | "aviso"; titulo: string; detalhe: string };

const URL_ = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
const PUB = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();
const SEC = process.env.SUPABASE_SECRET_KEY?.trim();
const SITE = process.env.NEXT_PUBLIC_SITE_URL?.trim();

async function verificar(): Promise<Item[]> {
  const itens: Item[] = [];

  // 1. Variáveis cadastradas na Vercel
  const urlOk = Boolean(URL_ && /^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/.test(URL_));
  itens.push({
    ok: urlOk,
    titulo: "NEXT_PUBLIC_SUPABASE_URL",
    detalhe: !URL_
      ? "Não cadastrada (ou cadastrada depois da publicação, sem fazer Redeploy)."
      : urlOk
        ? "Cadastrada e no formato certo."
        : "Formato errado. Deve ser algo como https://abcdefgh.supabase.co (sem nada depois).",
  });

  const pubSecreta = PUB?.startsWith("sb_secret_");
  const pubOk = Boolean(PUB && (PUB.startsWith("sb_publishable_") || PUB.startsWith("eyJ")) && !pubSecreta);
  itens.push({
    ok: pubOk,
    titulo: "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
    detalhe: !PUB
      ? "Não cadastrada (ou cadastrada depois da publicação, sem fazer Redeploy)."
      : pubSecreta
        ? "ATENÇÃO: aqui foi colada a chave SECRETA. Troque pela Publishable key e, no Supabase, gere uma nova Secret key."
        : pubOk
          ? "Cadastrada e no formato certo."
          : "Formato inesperado. Deve começar com sb_publishable_",
  });

  const secOk = Boolean(SEC && (SEC.startsWith("sb_secret_") || SEC.startsWith("eyJ")) && SEC !== PUB);
  itens.push({
    ok: secOk,
    titulo: "SUPABASE_SECRET_KEY",
    detalhe: !SEC
      ? "Não cadastrada (ou cadastrada depois da publicação, sem fazer Redeploy)."
      : SEC === PUB
        ? "Está igual à chave pública. Cole aqui a Secret key."
        : secOk
          ? "Cadastrada e no formato certo."
          : "Formato inesperado. Deve começar com sb_secret_",
  });

  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "";
  const siteOk = Boolean(SITE && SITE.replace(/\/$/, "") === `https://${host}`);
  itens.push({
    ok: SITE ? (siteOk ? true : "aviso") : "aviso",
    titulo: "NEXT_PUBLIC_SITE_URL",
    detalhe: !SITE
      ? `Não cadastrada. Cadastre com o valor https://${host} e faça Redeploy.`
      : siteOk
        ? "Cadastrada e igual ao endereço deste site."
        : `Cadastrada como ${SITE}, mas este site está em https://${host}.`,
  });

  if (!urlOk || !pubOk) return itens;

  // 2. Conexão com o Supabase usando a chave pública
  try {
    const r = await fetch(`${URL_!.replace(/\/$/, "")}/auth/v1/settings`, {
      headers: { apikey: PUB! },
      cache: "no-store",
    });
    itens.push({
      ok: r.ok,
      titulo: "Conexão com o Supabase",
      detalhe: r.ok
        ? "O site consegue falar com o seu projeto."
        : `O Supabase recusou a chave pública (código ${r.status}). Confira se copiou a Publishable key do mesmo projeto.`,
    });
    if (!r.ok) return itens;
  } catch {
    itens.push({ ok: false, titulo: "Conexão com o Supabase", detalhe: "Não foi possível alcançar o endereço do Supabase." });
    return itens;
  }

  if (!secOk) return itens;

  // 3. Banco de dados e armazenamento (com a chave secreta)
  const admin = createClient(URL_!, SEC!, { auth: { persistSession: false, autoRefreshToken: false } });

  const u = await admin.auth.admin.listUsers({ page: 1, perPage: 1 });
  itens.push({
    ok: !u.error,
    titulo: "Chave secreta",
    detalhe: u.error ? "O Supabase recusou a Secret key. Copie-a de novo em Project Settings > API Keys." : "Válida.",
  });
  if (u.error) return itens;

  const t = await admin.from("perfis").select("id", { head: true, count: "exact" });
  itens.push({
    ok: !t.error,
    titulo: "Tabela de perfis (SQL da Etapa 1)",
    detalhe: t.error
      ? "Não encontrada. Rode o SQL da Etapa 1 no SQL Editor do Supabase."
      : `Encontrada (${t.count ?? 0} perfil(is) cadastrado(s)).`,
  });

  for (const [tabela, nome] of [["clientes", "Tabela de clientes"], ["ensaios", "Tabela de ensaios"]] as const) {
    const r = await admin.from(tabela).select("id", { head: true, count: "exact" });
    itens.push({
      ok: !r.error,
      titulo: `${nome} (SQL da Etapa 2)`,
      detalhe: r.error ? "Não encontrada. Rode o SQL da Etapa 2 no SQL Editor do Supabase." : "Encontrada.",
    });
  }

  const b = await admin.storage.getBucket("logos");
  itens.push({
    ok: !b.error,
    titulo: "Pasta de logos",
    detalhe: b.error ? "Não encontrada. Rode o SQL da Etapa 1 no SQL Editor do Supabase." : "Encontrada.",
  });

  return itens;
}

export default async function DiagnosticoPage() {
  const itens = await verificar();
  const tudoOk = itens.every((i) => i.ok === true);
  return (
    <div className="mx-auto w-full max-w-2xl px-5 py-6 sm:px-8">
      <Marca />
      <h1 className="mt-10 font-display text-3xl font-semibold tracking-tight">Diagnóstico da configuração</h1>
      <p className="mt-2 text-tinta-suave">
        {tudoOk ? "Tudo certo! O site está pronto para uso." : "Corrija os itens marcados com ✗ e recarregue esta página."}
      </p>
      <ul className="mt-6 flex flex-col gap-3">
        {itens.map((i) => (
          <li key={i.titulo} className="flex gap-3 rounded-xl border border-borda bg-superficie p-4">
            <span
              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white ${
                i.ok === true ? "bg-sucesso" : i.ok === "aviso" ? "bg-[#b7862b]" : "bg-erro"
              }`}
              aria-label={i.ok === true ? "ok" : i.ok === "aviso" ? "atenção" : "erro"}
            >
              {i.ok === true ? "✓" : i.ok === "aviso" ? "!" : "✗"}
            </span>
            <div className="min-w-0">
              <p className="font-mono text-sm font-semibold break-all">{i.titulo}</p>
              <p className="mt-1 text-sm text-tinta-suave">{i.detalhe}</p>
            </div>
          </li>
        ))}
      </ul>
      <p className="mt-6 text-xs text-tinta-suave">
        Lembrete: depois de criar ou mudar variáveis na Vercel, é preciso fazer Redeploy para valerem.
      </p>
    </div>
  );
}
