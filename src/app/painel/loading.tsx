export default function Carregando() {
  return (
    <div className="flex flex-col gap-4" aria-busy="true" aria-label="Carregando">
      <div className="h-9 w-56 animate-pulse rounded-lg bg-papel-escuro" />
      <div className="h-40 animate-pulse rounded-cartao bg-papel-escuro" />
    </div>
  );
}
