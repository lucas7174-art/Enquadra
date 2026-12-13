/** Formatação em português do Brasil (dinheiro, datas, CPF). */

export function formatarReais(centavos: number): string {
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(centavos / 100);
}

/** "1.500,50" | "1500" | "R$ 1.500,5" -> 150050. null se inválido. */
export function reaisParaCentavos(entrada: string): number | null {
  const limpo = entrada.replace(/[R$\s]/g, "").trim();
  if (limpo === "") return 0;
  if (!/^[\d.,]+$/.test(limpo)) return null;
  let normalizado: string;
  if (limpo.includes(",")) {
    normalizado = limpo.replace(/\./g, "").replace(",", ".");
  } else if (/^\d{1,3}(\.\d{3})+$/.test(limpo)) {
    normalizado = limpo.replace(/\./g, "");
  } else {
    normalizado = limpo;
  }
  if (!/^\d+(\.\d{1,2})?$/.test(normalizado)) return null;
  return Math.round(Number(normalizado) * 100);
}

/** Máscara de dinheiro enquanto digita: "150050" -> "1.500,50". */
export function mascararReais(entrada: string): string {
  const d = entrada.replace(/\D/g, "").replace(/^0+(?=\d)/, "").slice(0, 9);
  if (!d) return "";
  const n = d.padStart(3, "0");
  const inteiro = n.slice(0, -2).replace(/^0+(?=\d)/, "");
  return `${inteiro.replace(/\B(?=(\d{3})+(?!\d))/g, ".")},${n.slice(-2)}`;
}

export function centavosParaCampo(centavos: number): string {
  if (!centavos) return "";
  return mascararReais(String(centavos));
}

const MESES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
const DIAS = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];

/** Datas no formato "AAAA-MM-DD", sem fuso (dia do calendário). */
export function partesData(iso: string) {
  const [a, m, d] = iso.split("-").map(Number);
  const dt = new Date(Date.UTC(a, m - 1, d));
  return { ano: a, mes: m, dia: d, semana: dt.getUTCDay() };
}

export function formatarData(iso: string, comSemana = false): string {
  const { ano, mes, dia, semana } = partesData(iso);
  const base = `${dia} de ${MESES[mes - 1]} de ${ano}`;
  return comSemana ? `${DIAS[semana]}, ${base}` : base;
}

export function formatarDataCurta(iso: string): string {
  const { mes, dia, semana } = partesData(iso);
  return `${DIAS[semana].slice(0, 3)}, ${dia} ${MESES[mes - 1].slice(0, 3)}`;
}

export function nomeMes(mes: number) {
  return MESES[mes - 1];
}

export function formatarHora(hora: string | null): string {
  return hora ? hora.slice(0, 5).replace(":", "h") : "";
}

/** Hoje no fuso de São Paulo, como "AAAA-MM-DD". */
export function hojeISO(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(new Date());
}

export function formatarCpf(cpf: string | null): string {
  if (!cpf) return "";
  return cpf.replace(/^(\d{3})(\d{3})(\d{3})(\d{2})$/, "$1.$2.$3-$4");
}

export function mascararCpf(entrada: string): string {
  const d = entrada.replace(/\D/g, "").slice(0, 11);
  return d
    .replace(/^(\d{3})(\d)/, "$1.$2")
    .replace(/^(\d{3})\.(\d{3})(\d)/, "$1.$2.$3")
    .replace(/\.(\d{3})(\d)/, ".$1-$2");
}

export function cpfValido(cpf: string): boolean {
  const d = cpf.replace(/\D/g, "");
  if (d.length !== 11 || /^(\d)\1+$/.test(d)) return false;
  const calc = (n: number) => {
    let soma = 0;
    for (let i = 0; i < n; i++) soma += Number(d[i]) * (n + 1 - i);
    const r = (soma * 10) % 11;
    return r === 10 ? 0 : r;
  };
  return calc(9) === Number(d[9]) && calc(10) === Number(d[10]);
}

export const STATUS = {
  agendado: { rotulo: "Agendado", classe: "bg-[#e7eef7] text-[#2c5282]" },
  realizado: { rotulo: "Realizado", classe: "bg-[#fbf0d9] text-[#8a5a12]" },
  entregue: { rotulo: "Entregue", classe: "bg-sucesso-claro text-sucesso" },
} as const;

export type Status = keyof typeof STATUS;
export const LISTA_STATUS = Object.keys(STATUS) as Status[];
