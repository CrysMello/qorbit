# QA agêntico do Qorbit

## Executar localmente

Pré-requisitos: Java 17, Maven e Node.js 22.

```bash
bash qa/scripts/subir-app.sh
cd qa
npm install
npx playwright install chromium
npx playwright test
cd ..
bash qa/scripts/parar-app.sh
```

O banco QA é isolado em `qa/.tmp/qa.db`; a aplicação usa `http://localhost:18080` e nunca o domínio público. Logs ficam em `qa/app.log`; traces, screenshots e relatórios ficam em `qa/test-results`, `qa/playwright-report` e `qa/relatorios`.

## Usuários QA

- Comum: `user@qorbit.local` / `Qorbit@2025`
- Admin: `admin@qorbit.local` / `Qorbit@Admin#2025!`

Se o primeiro login do admin exigir troca de senha, o fixture tenta preencher os campos de senha atual, nova senha e confirmação.

## Gemini CLI no GitHub Actions

No repositório do GitHub, crie o secret:

1. Abra **Settings > Secrets and variables > Actions**.
2. Crie `GEMINI_API_KEY` com uma chave do Google AI Studio.

Em **Settings > Actions > General**, habilite **Allow GitHub Actions to create and approve pull requests**. Sem essa opção o workflow não consegue abrir o PR com os testes gerados.

O workflow `.github/workflows/qa-agentico.yml` roda em PRs que alteram `src/**` ou `pom.xml`, e pode ser iniciado manualmente pelo campo `modulo` (padrão `casos`).
