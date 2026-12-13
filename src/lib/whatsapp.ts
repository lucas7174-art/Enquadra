/**
 * Normaliza um WhatsApp brasileiro para o formato +55DDNNNNNNNNN.
 * Retorna null se o número for inválido.
 */
export function normalizarWhatsapp(entrada: string): string | null {
  let digitos = entrada.replace(/\D/g, "");
  if ((digitos.length === 12 || digitos.length === 13) && digitos.startsWith("55")) {
    digitos = digitos.slice(2);
  }
  if (digitos.length !== 10 && digitos.length !== 11) return null;
  const ddd = Number(digitos.slice(0, 2));
  if (ddd < 11 || ddd > 99 || digitos[1] === "0") return null;
  if (digitos.length === 11 && digitos[2] !== "9") return null;
  return `+55${digitos}`;
}

/** +5511987654321 -> (11) 98765-4321 */
export function formatarWhatsapp(valor: string | null | undefined): string {
  if (!valor) return "";
  const d = valor.replace(/\D/g, "").replace(/^55/, "");
  if (d.length === 11) return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
  if (d.length === 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return valor;
}

/** Máscara progressiva para o campo enquanto a pessoa digita. */
export function mascararWhatsapp(entrada: string): string {
  const d = entrada.replace(/\D/g, "").slice(0, 11);
  if (d.length <= 2) return d.length ? `(${d}` : "";
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}
