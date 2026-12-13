import type { Metadata } from "next";
import { FormEntrar } from "./form";

export const metadata: Metadata = { title: "Entrar" };

const AVISOS: Record<string, { tipo: "erro" | "info"; texto: string; reenviar?: boolean }> = {
  "link-invalido": {
    tipo: "erro",
    texto:
      "Este link é inválido, já foi usado ou expirou. Se sua conta já foi confirmada, é só entrar. Se não, peça um novo e-mail de confirmação.",
    reenviar: true,
  },
  "outro-navegador": {
    tipo: "info",
    texto:
      "Se você estava confirmando o cadastro, seu e-mail já foi confirmado: é só entrar com sua senha. Se estava recuperando a senha, peça um novo link e abra-o no mesmo navegador em que fez o pedido.",
  },
};

export default async function EntrarPage({ searchParams }: PageProps<"/entrar">) {
  const sp = await searchParams;
  const erro = typeof sp.erro === "string" ? AVISOS[sp.erro] : undefined;
  const voltar = typeof sp.voltar === "string" ? sp.voltar : "";
  return (
    <>
      <h1 className="font-display text-3xl font-semibold tracking-tight">Bom te ver de novo</h1>
      <p className="mt-2 text-tinta-suave">Entre para cuidar dos seus ensaios e clientes.</p>
      <FormEntrar voltar={voltar} aviso={erro} />
    </>
  );
}
