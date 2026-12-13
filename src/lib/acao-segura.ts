import "server-only";
import { unstable_rethrow } from "next/navigation";
import type { EstadoForm } from "@/lib/validacao";

export class ConfiguracaoAusente extends Error {}

/**
 * Executa uma ação de formulário e, se algo inesperado acontecer, devolve uma
 * mensagem clara em vez de derrubar a página. O detalhe vai para os logs.
 */
export async function protegido(
  nome: string,
  fn: () => Promise<EstadoForm>,
  valores?: Record<string, string>,
): Promise<EstadoForm> {
  try {
    return await fn();
  } catch (e) {
    unstable_rethrow(e); // deixa redirecionamentos do Next funcionarem
    console.error(`[acao:${nome}]`, e);
    if (e instanceof ConfiguracaoAusente) {
      return {
        erro: "O site ainda não está configurado corretamente (chaves do Supabase). Abra /diagnostico para ver o que falta.",
        valores,
      };
    }
    return {
      erro: "Não conseguimos falar com o servidor agora. Tente novamente em instantes.",
      valores,
    };
  }
}
