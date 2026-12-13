import type { Metadata } from "next";
import Link from "next/link";
import { obterPerfil, urlPublicaLogo } from "@/lib/auth";
import { formatarWhatsapp } from "@/lib/whatsapp";
import { FormDados, FormExcluirConta, FormLogo } from "./forms";

export const metadata: Metadata = { title: "Meu perfil" };

function Secao({ titulo, descricao, children }: { titulo: string; descricao: string; children: React.ReactNode }) {
  return (
    <section className="rounded-cartao border border-borda bg-superficie p-5 sm:p-6">
      <h2 className="font-display text-xl font-semibold">{titulo}</h2>
      <p className="mt-1 text-sm text-tinta-suave">{descricao}</p>
      <div className="mt-5">{children}</div>
    </section>
  );
}

export default async function PerfilPage() {
  const perfil = await obterPerfil();
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-3xl font-semibold tracking-tight">Meu perfil</h1>
        <p className="mt-2 text-tinta-suave">Essas informações aparecem para os seus clientes.</p>
      </div>

      <Secao titulo="Seus dados" descricao="Nome profissional e WhatsApp de contato.">
        <FormDados nome={perfil.nome} whatsapp={formatarWhatsapp(perfil.whatsapp)} />
      </Secao>

      <Secao titulo="Logo" descricao="JPG, PNG ou WEBP de até 4 MB. Ajustamos o tamanho automaticamente.">
        <FormLogo logoUrl={urlPublicaLogo(perfil.logo_path)} />
      </Secao>

      <Secao titulo="Acesso" descricao={`Você entra com o e-mail ${perfil.email}.`}>
        <Link href="/redefinir-senha" className="text-sm font-semibold text-terracota hover:underline">
          Alterar minha senha
        </Link>
      </Secao>

      <section className="rounded-cartao border border-erro/30 bg-superficie p-5 sm:p-6">
        <h2 className="font-display text-xl font-semibold text-erro">Excluir conta</h2>
        <p className="mt-1 text-sm text-tinta-suave">
          Apaga definitivamente sua conta, seu perfil e todos os arquivos enviados. Não é possível desfazer.
        </p>
        <div className="mt-5">
          <FormExcluirConta />
        </div>
      </section>
    </div>
  );
}
