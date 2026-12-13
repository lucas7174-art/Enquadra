"use client";

import { useActionState, useRef, useState } from "react";
import { enviarLogo, excluirConta, removerLogo, salvarPerfil } from "@/actions/perfil";
import { Alerta } from "@/components/ui/alerta";
import { BotaoEnviar, classesBotao } from "@/components/ui/botao";
import { Campo } from "@/components/ui/campo";
import type { EstadoForm } from "@/lib/validacao";
import { mascararWhatsapp } from "@/lib/whatsapp";

export function FormDados({ nome, whatsapp }: { nome: string; whatsapp: string }) {
  const [estado, acao] = useActionState<EstadoForm, FormData>(salvarPerfil, {});
  const [tel, setTel] = useState(whatsapp);
  return (
    <form action={acao} className="flex flex-col gap-4" noValidate>
      {estado.erro ? <Alerta tipo="erro">{estado.erro}</Alerta> : null}
      {estado.sucesso ? <Alerta tipo="sucesso">{estado.sucesso}</Alerta> : null}
      <Campo
        rotulo="Nome profissional"
        name="nome"
        autoComplete="name"
        required
        maxLength={80}
        defaultValue={estado.valores?.nome ?? nome}
        erro={estado.campos?.nome}
        dica="Ex.: Ana Souza Fotografia"
      />
      <Campo
        rotulo="WhatsApp"
        name="whatsapp"
        type="tel"
        inputMode="numeric"
        autoComplete="tel-national"
        placeholder="(11) 98765-4321"
        value={tel}
        onChange={(e) => setTel(mascararWhatsapp(e.target.value))}
        erro={estado.campos?.whatsapp}
        dica="Com DDD. Deixe em branco se não quiser exibir."
      />
      <BotaoEnviar className="sm:self-start" textoEnviando="Salvando…">
        Salvar dados
      </BotaoEnviar>
    </form>
  );
}

export function FormLogo({ logoUrl }: { logoUrl: string | null }) {
  const [estado, acao] = useActionState<EstadoForm, FormData>(enviarLogo, {});
  const [estadoRemover, acaoRemover] = useActionState<EstadoForm, FormData>(removerLogo, {});
  const [previa, setPrevia] = useState<string | null>(null);
  const [erroLocal, setErroLocal] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Quando o servidor responde, a prévia local some e vale a imagem salva.
  const [ultimo, setUltimo] = useState(estado);
  if (estado !== ultimo) {
    setUltimo(estado);
    setPrevia(null);
  }

  const mostrada = previa ?? logoUrl;
  const msgErro = erroLocal ?? estado.erro ?? estadoRemover.erro;
  const msgSucesso = !previa ? (estado.sucesso ?? estadoRemover.sucesso) : undefined;

  return (
    <div className="flex flex-col gap-4">
      {msgErro ? <Alerta tipo="erro">{msgErro}</Alerta> : null}
      {msgSucesso ? <Alerta tipo="sucesso">{msgSucesso}</Alerta> : null}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <div className="flex h-28 w-28 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-dashed border-borda bg-papel">
          {mostrada ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={mostrada} alt="Sua logo" className="h-full w-full object-contain p-2" />
          ) : (
            <span className="px-2 text-center text-xs text-tinta-suave">Sem logo</span>
          )}
        </div>
        <form
          action={acao}
          className="flex flex-1 flex-col gap-3"
        >
          <label className={classesBotao("secundario", "cursor-pointer sm:self-start")}>
            Escolher imagem
            <input
              ref={inputRef}
              type="file"
              name="logo"
              accept="image/jpeg,image/png,image/webp"
              className="sr-only"
              onChange={(e) => {
                const f = e.target.files?.[0];
                setErroLocal(null);
                if (!f) return setPrevia(null);
                if (f.size > 4 * 1024 * 1024) {
                  setErroLocal("A imagem é grande demais. O limite é 4 MB.");
                  e.target.value = "";
                  return setPrevia(null);
                }
                setPrevia(URL.createObjectURL(f));
              }}
            />
          </label>
          {previa ? (
            <BotaoEnviar className="sm:self-start" textoEnviando="Enviando…">
              Salvar esta logo
            </BotaoEnviar>
          ) : null}
        </form>
      </div>
      {logoUrl && !previa ? (
        <form action={acaoRemover}>
          <BotaoEnviar variante="fantasma" className="h-10 px-3 text-sm" textoEnviando="Removendo…">
            Remover logo
          </BotaoEnviar>
        </form>
      ) : null}
    </div>
  );
}

export function FormExcluirConta() {
  const [aberto, setAberto] = useState(false);
  const [estado, acao] = useActionState<EstadoForm, FormData>(excluirConta, {});
  if (!aberto) {
    return (
      <button type="button" onClick={() => setAberto(true)} className={classesBotao("secundario", "text-erro")}>
        Quero excluir minha conta
      </button>
    );
  }
  return (
    <form action={acao} className="flex flex-col gap-4" noValidate>
      {estado.erro ? <Alerta tipo="erro">{estado.erro}</Alerta> : null}
      <Campo
        rotulo='Para confirmar, digite EXCLUIR'
        name="confirmacao"
        autoComplete="off"
        autoCapitalize="characters"
        erro={estado.campos?.confirmacao}
      />
      <div className="flex flex-col gap-2 sm:flex-row">
        <BotaoEnviar variante="perigo" textoEnviando="Excluindo…">
          Excluir definitivamente
        </BotaoEnviar>
        <button type="button" onClick={() => setAberto(false)} className={classesBotao("fantasma")}>
          Cancelar
        </button>
      </div>
    </form>
  );
}
