import Link from "next/link";
import { sair } from "@/actions/auth";
import { Marca } from "@/components/marca";
import { NavPainel } from "@/components/nav-painel";
import { obterPerfil, urlPublicaLogo } from "@/lib/auth";

export default async function PainelLayout({ children }: LayoutProps<"/painel">) {
  const perfil = await obterPerfil();
  const logo = urlPublicaLogo(perfil.logo_path);
  const inicial = (perfil.nome || perfil.email).trim().charAt(0).toUpperCase();

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-20 border-b border-borda bg-papel/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-3 px-4 sm:px-6">
          <Marca href="/painel" />
          <div className="flex items-center gap-1">
            <Link
              href="/painel/perfil"
              className="flex items-center gap-2 rounded-full p-1 pr-3 hover:bg-papel-escuro"
              aria-label="Meu perfil"
            >
              {logo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={logo} alt="" className="h-9 w-9 rounded-full border border-borda bg-superficie object-contain" />
              ) : (
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-terracota-claro font-semibold text-terracota">
                  {inicial}
                </span>
              )}
              <span className="hidden max-w-40 truncate text-sm font-medium sm:block">{perfil.nome || "Meu perfil"}</span>
            </Link>
            <form action={sair}>
              <button type="submit" className="rounded-lg px-3 py-2 text-sm font-medium text-tinta-suave hover:bg-papel-escuro hover:text-tinta">
                Sair
              </button>
            </form>
          </div>
        </div>
        <NavPainel />
      </header>
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 sm:px-6 sm:py-10">{children}</main>
    </div>
  );
}
