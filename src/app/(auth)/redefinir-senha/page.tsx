import type { Metadata } from "next";
import { FormRedefinir } from "./form";

export const metadata: Metadata = { title: "Nova senha" };

export default function RedefinirPage() {
  return (
    <>
      <h1 className="font-display text-3xl font-semibold tracking-tight">Crie uma nova senha</h1>
      <p className="mt-2 text-tinta-suave">Escolha uma senha que você não usa em outros sites.</p>
      <FormRedefinir />
    </>
  );
}
