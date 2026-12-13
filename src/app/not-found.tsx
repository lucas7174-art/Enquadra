import Link from "next/link";
import { Marca } from "@/components/marca";
import { classesBotao } from "@/components/ui/estilos-botao";

export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-6 px-5 text-center">
      <Marca />
      <h1 className="font-display text-3xl font-semibold">Página não encontrada</h1>
      <p className="text-tinta-suave">O endereço pode estar errado ou a página foi removida.</p>
      <Link href="/" className={classesBotao("primario")}>Ir para o início</Link>
    </div>
  );
}
