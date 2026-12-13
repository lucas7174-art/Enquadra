"use client";

export default function GlobalError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="pt-BR">
      <body style={{ fontFamily: "system-ui, sans-serif", background: "#faf6f0", color: "#2a2320", display: "grid", placeItems: "center", minHeight: "100vh", margin: 0, padding: 20 }}>
        <title>Erro · Enquadra</title>
        <div style={{ maxWidth: 420, textAlign: "center" }}>
          <h1 style={{ fontSize: 26 }}>Algo deu errado</h1>
          <p style={{ color: "#6f635a" }}>Não conseguimos carregar esta página. Tente de novo em instantes.</p>
          <button onClick={() => retry()} style={{ background: "#b4532f", color: "#faf6f0", border: 0, borderRadius: 12, padding: "12px 20px", fontSize: 16, fontWeight: 600, cursor: "pointer" }}>
            Tentar novamente
          </button>
        </div>
      </body>
    </html>
  );
}
