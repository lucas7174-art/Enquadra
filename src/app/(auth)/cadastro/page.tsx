import type { Metadata } from "next";
import { FormCadastro } from "./form";

export const metadata: Metadata = { title: "Criar conta" };

export default function CadastroPage() {
  return (
    <>
      <h1 className="font-display text-3xl font-semibold tracking-tight">Crie sua conta</h1>
      <p className="mt-2 text-tinta-suave">
        Organize clientes, ensaios e entregas num só lugar. Comece grátis.
      </p>
      <FormCadastro />
    </>
  );
}
