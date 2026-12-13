import type { Metadata } from "next";
import { FormReenviar } from "./form";

export const metadata: Metadata = { title: "Reenviar confirmação" };

export default function ReenviarPage() {
  return (
    <>
      <h1 className="font-display text-3xl font-semibold tracking-tight">Reenviar confirmação</h1>
      <p className="mt-2 text-tinta-suave">
        Informe o e-mail que você cadastrou e enviaremos um novo link para ativar sua conta.
      </p>
      <FormReenviar />
    </>
  );
}
