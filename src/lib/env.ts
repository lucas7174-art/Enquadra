import "server-only";
import { ConfiguracaoAusente } from "@/lib/acao-segura";

function required(name: string, value: string | undefined): string {
  if (!value) {
    throw new ConfiguracaoAusente(
      `Variável de ambiente ${name} não configurada. Veja o arquivo .env.example.`,
    );
  }
  return value;
}

export function supabaseUrl() {
  return required("NEXT_PUBLIC_SUPABASE_URL", process.env.NEXT_PUBLIC_SUPABASE_URL);
}

export function supabasePublishableKey() {
  return required(
    "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  );
}

export function supabaseSecretKey() {
  return required("SUPABASE_SECRET_KEY", process.env.SUPABASE_SECRET_KEY);
}
