import type { Metadata } from "next";
import { FormRecuperar } from "./form";

export const metadata: Metadata = { title: "Recuperar senha" };

export default function RecuperarPage() {
  return (
    <>
      <h1 className="font-display text-3xl font-semibold tracking-tight">Esqueceu a senha?</h1>
      <p className="mt-2 text-tinta-suave">
        Informe o e-mail da sua conta e enviaremos um link para você criar uma nova senha.
      </p>
      <FormRecuperar />
    </>
  );
}
