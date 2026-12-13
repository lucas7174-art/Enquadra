# Enquadra

SaaS para fotógrafos e videomakers: clientes, ensaios, contratos, galerias e cobranças.

**Stack:** Next.js 16 + TypeScript + Tailwind 4, Supabase (Auth, Postgres com RLS, Storage) e Vercel.

## Estrutura

| Pasta | O que tem |
|---|---|
| `src/app` | Páginas (`(auth)` = login/cadastro, `painel` = área logada) |
| `src/actions` | Ações no servidor (com validação) |
| `src/lib` | Supabase, validação, mensagens de erro |
| `src/proxy.ts` | Renova a sessão e protege o `/painel` |
| `supabase/migrations` | SQL de cada etapa: rode na ordem, no SQL Editor |
| `docs/` | Modelos de e-mail e guias |

## Variáveis de ambiente

Veja `.env.example`. Na Vercel: *Settings > Environment Variables*.

## Rodar localmente (opcional)

```bash
cp .env.example .env.local   # preencha os valores
npm install
npm run dev
```
