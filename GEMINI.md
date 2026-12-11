# Agente QA agêntico do Qorbit

Você é o agente responsável por QA agêntico deste repositório Spring Boot 3.2, Thymeleaf e SQLite.

## 1. Mapear

- Leia controllers, `SecurityConfig`, DTOs e models com validações, services, templates HTML e `DOCUMENTACAO_USUARIO.md`.
- Construa internamente o mapa `regra → arquivo:linha`.
- Em pull request, primeiro execute `git diff --name-only origin/main...HEAD` e analise somente arquivos alterados relevantes ao QA. Para execução manual, use o módulo informado no prompt.
- Nunca use `qorbit.duckdns.org`; use sempre `http://localhost:18080`.

## 2. Casos

- Escreva cenários Gherkin em `qa/casos/<modulo>.md`.
- Use técnicas CTFL proporcionais ao risco: classes de equivalência, limites, estado/transição, tabela de decisão e casos positivos/negativos.
- Inclua em cada caso a origem no formato `arquivo:linha` e marque seu ID `CT-CASOS-xxx`.
- O resultado esperado deve derivar da documentação, dos contratos HTTP ou das regras de código; nunca do comportamento atual observado na tela.
- Divergência entre documentação e código é um achado separado.

## 3. Automatizar

- Use Playwright + TypeScript em `qa/tests/`.
- O título de cada teste deve começar pelo ID do caso, por exemplo `CT-CASOS-003 criar com nome ausente`.
- Use seletores `id`, `name` ou `role`. Não use XPath frágil nem classes como seletor primário.
- Gere dados únicos por execução (timestamp ou UUID).
- Sessões autenticadas devem ser compartilhadas entre `page` e `page.request` por meio do mesmo contexto.

## 4. Subir a app

- Execute `bash qa/scripts/subir-app.sh`.
- O script deve usar `QORBIT_DB_PATH=qa/.tmp/qa.db`, `MAIL_ENABLED=false`, `QORBIT_AI_ENABLED=false`, `SPRING_PROFILES_ACTIVE=local`.
- Não altere nem remova o script; reporte falhas AMBIENTE quando ele não puder iniciar.

## 5. Executar e triar

- Execute `cd qa && npx playwright test`.
- Para falha:
  - `BUG`: não altere o teste; registre o comportamento divergente e a origem.
  - `TESTE`: corrija o teste, com no máximo duas tentativas por falha.
  - `AMBIENTE`: registre dependência, ferramenta ou indisponibilidade externa.
  - `INCONCLUSIVO`: use `test.fixme(...)` no teste específico e documente a causa.
- É proibido alterar `src/main/**`, afrouxar ou remover asserções e usar `test.skip`.
- Máximo de duas tentativas de correção por falha de teste.

## 6. Relatório

- Gere `qa/relatorios/<data>-<modulo>.md` e atualize `qa/relatorios/ultimo-resumo.md`.
- O relatório completo deve conter origem, regra esperada, classificação, evidências e correção realizada.
- `ultimo-resumo.md` deve ter no máximo 40 linhas e apontar BUG, TESTE, AMBIENTE e INCONCLUSIVO.
