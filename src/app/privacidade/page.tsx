import type { Metadata } from "next";
import { PaginaTexto } from "@/components/pagina-texto";

export const metadata: Metadata = { title: "Política de privacidade" };

export default function PrivacidadePage() {
  return (
    <PaginaTexto titulo="Política de privacidade">
      <p>
        Esta política explica como o Enquadra trata dados pessoais, conforme a Lei Geral de Proteção
        de Dados (Lei 13.709/2018).
      </p>
      <h2>Quem somos e quais papéis temos</h2>
      <p>
        Em relação aos dados da conta do fotógrafo, o Enquadra é o controlador. Em relação aos dados
        dos clientes finais (nomes, contatos, fotos), o fotógrafo é o controlador e o Enquadra atua
        como operador, tratando os dados somente para prestar o serviço.
      </p>
      <h2>Dados que coletamos</h2>
      <ul>
        <li>Conta do fotógrafo: nome, e-mail, senha (guardada de forma criptografada), WhatsApp e logo.</li>
        <li>Registros técnicos de acesso, como data, hora e endereço IP, para segurança.</li>
      </ul>
      <h2>Para que usamos</h2>
      <ul>
        <li>Criar e manter sua conta, autenticar seu acesso e enviar e-mails do serviço.</li>
        <li>Exibir seu nome, WhatsApp e logo para os seus clientes.</li>
        <li>Prevenir fraudes e cumprir obrigações legais.</li>
      </ul>
      <h2>Compartilhamento</h2>
      <p>
        Usamos fornecedores para hospedar o sistema e os arquivos (Supabase e Vercel). Não vendemos
        dados pessoais.
      </p>
      <h2>Seus direitos</h2>
      <p>
        Você pode acessar e corrigir seus dados na página de perfil e excluir sua conta a qualquer
        momento, o que apaga seus dados e arquivos de forma definitiva. Clientes finais podem pedir a
        exclusão das próprias fotos e dados ao fotógrafo responsável ou pelo próprio link recebido.
      </p>
      <h2>Segurança</h2>
      <p>
        Os dados trafegam com criptografia (HTTPS), e cada fotógrafo só tem acesso aos próprios
        dados por regras aplicadas diretamente no banco.
      </p>
      <p className="text-sm">
        Texto-base sujeito a revisão jurídica antes do lançamento comercial.
      </p>
    </PaginaTexto>
  );
}
