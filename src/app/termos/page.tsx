import type { Metadata } from "next";
import { PaginaTexto } from "@/components/pagina-texto";

export const metadata: Metadata = { title: "Termos de uso" };

export default function TermosPage() {
  return (
    <PaginaTexto titulo="Termos de uso">
      <p>Ao criar uma conta no Enquadra, você concorda com estes termos.</p>
      <h2>O serviço</h2>
      <p>
        O Enquadra é uma ferramenta online para fotógrafos e videomakers organizarem clientes,
        ensaios, contratos, entregas e cobranças.
      </p>
      <h2>Sua conta</h2>
      <ul>
        <li>Você é responsável por manter sua senha em segredo e pelas atividades da sua conta.</li>
        <li>As informações cadastradas devem ser verdadeiras.</li>
      </ul>
      <h2>Seu conteúdo</h2>
      <p>
        Fotos, vídeos e dados que você envia continuam sendo seus. Você declara ter o direito de
        usá-los e é responsável por tratar os dados dos seus clientes conforme a LGPD.
      </p>
      <h2>Uso proibido</h2>
      <p>Não é permitido usar o serviço para conteúdo ilegal, para violar direitos de terceiros ou para enviar spam.</p>
      <h2>Encerramento</h2>
      <p>
        Você pode excluir sua conta quando quiser pela página de perfil. Podemos suspender contas
        que violem estes termos.
      </p>
      <p className="text-sm">Texto-base sujeito a revisão jurídica antes do lançamento comercial.</p>
    </PaginaTexto>
  );
}
