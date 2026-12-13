"use client";

import type { ButtonHTMLAttributes } from "react";
import { useFormStatus } from "react-dom";

import { classesBotao, type Variante } from "./estilos-botao";

export { classesBotao };

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variante?: Variante;
  textoEnviando?: string;
};

/** Botão de formulário que mostra "carregando" enquanto o servidor responde. */
export function BotaoEnviar({ children, variante = "primario", textoEnviando, className = "", disabled, ...rest }: Props) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending || disabled}
      aria-busy={pending}
      className={classesBotao(variante, className)}
      {...rest}
    >
      {pending ? (
        <>
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden />
          {textoEnviando ?? "Aguarde…"}
        </>
      ) : (
        children
      )}
    </button>
  );
}
