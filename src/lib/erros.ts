/** Traduz erros do Supabase Auth para mensagens claras em português. */
export function traduzirErroAuth(error: { code?: string; message?: string; status?: number }): string {
  switch (error.code) {
    case "invalid_credentials":
      return "E-mail ou senha incorretos.";
    case "email_not_confirmed":
      return "Você ainda não confirmou seu e-mail. Procure a mensagem que enviamos (veja também o spam).";
    case "user_already_exists":
    case "email_exists":
      return "Já existe uma conta com este e-mail. Entre ou recupere sua senha.";
    case "weak_password":
      return "Senha fraca. Use pelo menos 8 caracteres, misturando letras e números.";
    case "same_password":
      return "A nova senha precisa ser diferente da senha atual.";
    case "over_email_send_rate_limit":
    case "over_request_rate_limit":
      return "Muitas tentativas em pouco tempo. Aguarde alguns minutos e tente de novo.";
    case "email_address_invalid":
      return "Este endereço de e-mail não é válido.";
    case "signup_disabled":
      return "Novos cadastros estão temporariamente desativados.";
    case "otp_expired":
    case "flow_state_expired":
      return "Este link expirou. Peça um novo.";
    case "session_not_found":
    case "refresh_token_not_found":
      return "Sua sessão expirou. Entre novamente.";
  }
  if (error.status === 429) {
    return "Muitas tentativas em pouco tempo. Aguarde alguns minutos e tente de novo.";
  }
  return "Não foi possível concluir agora. Tente novamente em instantes.";
}
