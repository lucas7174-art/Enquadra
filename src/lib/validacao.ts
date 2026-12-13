import { z } from "zod";
import { cpfValido, reaisParaCentavos } from "@/lib/formato";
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

// ---------------- Etapa 2: clientes e ensaios ----------------

const opcional = (max: number, msg: string) =>
  z
    .string()
    .trim()
    .max(max, msg)
    .transform((v) => (v === "" ? null : v));

export const clienteSchema = z.object({
  nome: z.string().trim().min(2, "Informe o nome do cliente.").max(120, "Nome muito longo."),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .max(254)
    .transform((v, ctx) => {
      if (v === "") return null;
      if (!z.email().safeParse(v).success) {
        ctx.addIssue({ code: "custom", message: "E-mail inválido." });
        return z.NEVER;
      }
      return v;
    }),
  whatsapp: perfilSchema.shape.whatsapp,
  cpf: z
    .string()
    .trim()
    .transform((v, ctx) => {
      const d = v.replace(/\D/g, "");
      if (d === "") return null;
      if (!cpfValido(d)) {
        ctx.addIssue({ code: "custom", message: "CPF inválido." });
        return z.NEVER;
      }
      return d;
    }),
  instagram: z
    .string()
    .trim()
    .transform((v, ctx) => {
      const u = v.replace(/^@/, "").replace(/^https?:\/\/(www\.)?instagram\.com\//i, "").replace(/\/.*$/, "");
      if (u === "") return null;
      if (!/^[A-Za-z0-9._]{1,30}$/.test(u)) {
        ctx.addIssue({ code: "custom", message: "Usuário do Instagram inválido." });
        return z.NEVER;
      }
      return u;
    }),
  observacoes: opcional(2000, "Máximo de 2.000 caracteres."),
});

export const ensaioSchema = z.object({
  cliente_id: z.uuid({ error: "Escolha um cliente." }),
  titulo: z.string().trim().min(2, "Dê um nome ao ensaio (ex.: Ensaio gestante).").max(120, "Nome muito longo."),
  data: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Escolha a data.")
    .refine((v) => {
      const [a, m, d] = v.split("-").map(Number);
      const dt = new Date(Date.UTC(a, m - 1, d));
      return dt.getUTCFullYear() === a && dt.getUTCMonth() === m - 1 && a >= 2000 && a <= 2100;
    }, "Data inválida."),
  hora: z
    .string()
    .transform((v, ctx) => {
      if (v === "") return null;
      if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(v)) {
        ctx.addIssue({ code: "custom", message: "Horário inválido." });
        return z.NEVER;
      }
      return v;
    }),
  local: opcional(200, "Máximo de 200 caracteres."),
  valor: z.string().transform((v, ctx) => {
    const c = reaisParaCentavos(v);
    if (c === null || c > 100000000) {
      ctx.addIssue({ code: "custom", message: "Valor inválido. Ex.: 1.500,00" });
      return z.NEVER;
    }
    return c;
  }),
  status: z.enum(["agendado", "realizado", "entregue"], { error: "Status inválido." }),
  observacoes: opcional(2000, "Máximo de 2.000 caracteres."),
});
