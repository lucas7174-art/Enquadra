import Link from "next/link";
import { Marca } from "@/components/marca";

export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="px-5 pt-6 sm:px-8">
        <Marca />
      </header>
      <main className="flex flex-1 items-start justify-center px-5 py-8 sm:items-center sm:py-12">
        <div className="w-full max-w-md rounded-cartao border border-borda bg-superficie p-6 shadow-[0_1px_0_rgba(42,35,32,0.04),0_12px_32px_-12px_rgba(42,35,32,0.12)] sm:p-8">
          {children}
        </div>
      </main>
      <footer className="flex flex-wrap justify-center gap-x-5 gap-y-1 px-5 pb-6 text-xs text-tinta-suave">
        <Link href="/termos" className="hover:text-tinta">Termos de uso</Link>
        <Link href="/privacidade" className="hover:text-tinta">Política de privacidade</Link>
      </footer>
    </div>
  );
}
