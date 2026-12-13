"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

// Novas seções entram aqui conforme forem construídas (clientes, ensaios…).
const ITENS: { href: string; rotulo: string; tambem?: string }[] = [
  { href: "/painel", rotulo: "Início" },
  { href: "/painel/agenda", rotulo: "Agenda", tambem: "/painel/ensaios" },
  { href: "/painel/clientes", rotulo: "Clientes" },
  { href: "/painel/perfil", rotulo: "Perfil" },
];

export function NavPainel() {
  const path = usePathname();
  return (
    <nav className="mx-auto max-w-5xl overflow-x-auto px-2 sm:px-4" aria-label="Seções do painel">
      <ul className="flex gap-1">
        {ITENS.map((item) => {
          const ativo =
            item.href === "/painel"
              ? path === "/painel"
              : path.startsWith(item.href) || (item.tambem ? path.startsWith(item.tambem) : false);
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={ativo ? "page" : undefined}
                className={`inline-block border-b-2 px-3 py-3 text-sm font-medium whitespace-nowrap transition ${
                  ativo
                    ? "border-terracota text-tinta"
                    : "border-transparent text-tinta-suave hover:text-tinta"
                }`}
              >
                {item.rotulo}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
