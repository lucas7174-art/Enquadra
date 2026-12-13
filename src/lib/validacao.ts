import { z } from "zod";
import { normalizarWhatsapp } from "@/lib/whatsapp";

const email = z
  .string({ error: "Informe seu e-mail." })
  .trim()
  .toLowerCase()
  .min(1, "Informe seu e-mail.")
  .max(254, "E-mail muito longo.")
  .pipe(z.email({ error: "Digite um e-mail válido." }));

const novaSenha = z
  .string({ error: "Crie uma senha." })
  .min(8, "A senha precisa ter pelo menos 8 caracteres.")
  .max(72, "A senha pode ter no máximo 72 caracteres.")
  .refine((s) => /[a-zA-Z]/.test(s) && /\d/.test(s), "Use letras e números na senha.");

const nome = z
  .string({ error: "Informe seu nome." })
  .trim()
  .min(2, "Informe seu nome (mínimo de 2 letras).")
  .max(80, "Nome muito longo (máximo de 80 caracteres).");

export const cadastroSchema = z.object({
  nome,
  email,
  senha: novaSenha,
  aceite: z.literal("on", { error: "Você precisa aceitar os termos e a política de privacidade." }),
});

export const entrarSchema = z.object({
  email,
  senha: z.string({ error: "Informe sua senha." }).min(1, "Informe sua senha.").max(72),
});

export const recuperarSchema = z.object({ email });

export const redefinirSchema = z
  .object({ senha: novaSenha, confirmacao: z.string() })
  .refine((d) => d.senha === d.confirmacao, {
    message: "As senhas não são iguais.",
    path: ["confirmacao"],
  });

export const perfilSchema = z.object({
  nome,
  whatsapp: z
    .string()
    .trim()
    .max(30)
    .transform((v, ctx) => {
      if (v === "") return null;
      const n = normalizarWhatsapp(v);
      if (!n) {
        ctx.addIssue({ code: "custom", message: "WhatsApp inválido. Use DDD + número, ex.: (11) 98765-4321." });
        return z.NEVER;
      }
      return n;
    }),
});

/** Converte o resultado do zod em { campo: "mensagem" }. */
export function errosPorCampo(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const campo = String(issue.path[0] ?? "geral");
    if (!out[campo]) out[campo] = issue.message;
  }
  return out;
}

export type EstadoForm = {
  erro?: string;
  codigo?: string;
  sucesso?: string;
  campos?: Record<string, string>;
  valores?: Record<string, string>;
};
