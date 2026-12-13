import { Marca } from "@/components/marca";

export function PaginaTexto({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <div className="mx-auto w-full max-w-2xl px-5 py-6 sm:px-8">
      <Marca />
      <article className="mt-10 mb-16 flex flex-col gap-4 leading-relaxed text-tinta [&_h2]:mt-6 [&_h2]:font-display [&_h2]:text-xl [&_h2]:font-semibold [&_li]:ml-5 [&_li]:list-disc [&_p]:text-tinta-suave [&_li]:text-tinta-suave">
        <h1 className="font-display text-3xl font-semibold tracking-tight">{titulo}</h1>
        {children}
      </article>
    </div>
  );
}
