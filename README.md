# Minha Lista

Gerenciador de tarefas simples (Vite + JavaScript + Supabase), criado pela AURA como teste prático.

- Tarefas salvas na tabela `tasks` do Supabase (`supabase/schema.sql`).
- Sem login: cada navegador usa um usuário anônimo do Supabase; a RLS isola as tarefas por usuário.
- Chave usada no navegador: apenas a *publishable key* (pública por design, protegida pela RLS). Nunca coloque a secret key no front-end.

## Rodar localmente
```
npm install
cp .env.example .env.local   # preencha os valores
npm run dev
```

## Publicação
GitHub Pages via Actions (`.github/workflows/deploy.yml`). As variáveis `VITE_SUPABASE_URL` e `VITE_SUPABASE_PUBLISHABLE_KEY` ficam em Settings > Secrets and variables > Actions > Variables.
