import Link from "next/link";

/** Logotipo do Enquadra: cantos de visor de câmera enquadrando um ponto. */
export function Simbolo({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true" fill="none">
      <rect width="32" height="32" rx="9" className="fill-terracota" />
      <path
        d="M9 13V9h4M19 9h4v4M23 19v4h-4M13 23H9v-4"
        stroke="#faf6f0"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="16" cy="16" r="2.6" fill="#faf6f0" />
    </svg>
  );
}

export function Marca({ href = "/", tamanho = "md" }: { href?: string; tamanho?: "md" | "lg" }) {
  return (
    <Link href={href} className="inline-flex items-center gap-2.5" aria-label="Enquadra, página inicial">
      <Simbolo className={tamanho === "lg" ? "h-10 w-10" : "h-8 w-8"} />
      <span
        className={`font-display font-semibold tracking-tight text-tinta ${
          tamanho === "lg" ? "text-2xl" : "text-xl"
        }`}
      >
        Enquadra
      </span>
    </Link>
  );
}
