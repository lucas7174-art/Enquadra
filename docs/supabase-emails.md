# Modelos de e-mail do Supabase (em português)

Supabase > **Authentication** > **Emails** (ou "Email Templates").

## Confirm signup (Confirmar cadastro)

Assunto: `Confirme seu cadastro no Enquadra`

```html
<h2>Bem-vindo(a) ao Enquadra!</h2>
<p>Clique no botão abaixo para confirmar seu e-mail e ativar sua conta:</p>
<p><a href="{{ .SiteURL }}/auth/confirmar?token_hash={{ .TokenHash }}&type=email&next=/painel">Confirmar meu e-mail</a></p>
<p>Se você não criou uma conta no Enquadra, ignore esta mensagem.</p>
```

## Reset password (Redefinir senha)

Assunto: `Crie uma nova senha no Enquadra`

```html
<h2>Recuperação de senha</h2>
<p>Recebemos um pedido para criar uma nova senha para sua conta no Enquadra.</p>
<p><a href="{{ .SiteURL }}/auth/confirmar?token_hash={{ .TokenHash }}&type=recovery&next=/redefinir-senha">Criar nova senha</a></p>
<p>O link vale por 1 hora. Se não foi você, ignore esta mensagem: sua senha continua a mesma.</p>
```
