const estilos = {
  primario:
    "bg-terracota text-papel hover:bg-terracota-escuro shadow-sm disabled:bg-terracota/60",
  secundario:
    "border border-borda bg-superficie text-tinta hover:bg-papel-escuro disabled:opacity-60",
  perigo: "bg-erro text-white hover:bg-erro/90 disabled:opacity-60",
  fantasma: "text-tinta-suave hover:bg-papel-escuro hover:text-tinta",
};

export type Variante = keyof typeof estilos;

export function classesBotao(variante: Variante = "primario", extra = "") {
  return `inline-flex h-12 items-center justify-center gap-2 rounded-xl px-5 text-base font-semibold transition disabled:cursor-not-allowed ${estilos[variante]} ${extra}`;
}
