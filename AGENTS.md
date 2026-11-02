# AGENTS.md

## Sobre o projeto

O **App Clima** é uma aplicação web frontend para consultar as condições climáticas atuais de uma cidade. O usuário informa o nome da cidade; o app resolve latitude, longitude e timezone via Open-Meteo Geocoding e, em seguida, busca o clima atual via Open-Meteo Forecast.

Stack: **Vite + Vanilla TypeScript**, sem framework de UI e sem backend próprio.

## Escopo (v1)

- Busca de cidade por nome (Enter ou botão).
- Exibição de temperatura, sensação térmica, umidade, vento, probabilidade de precipitação, condição do céu, dia/noite e data local.
- Estados de empty state, loading único, sucesso, cidade não encontrada e erro.
- Layout responsivo, com sidebar e área principal.
- Interface e descrições de clima em português (pt-BR).

Fora do escopo: previsão horária/diária, geolocalização, autocomplete, favoritos, persistência, backend/autenticação, temas e i18n.

## Referência do projeto

O documento **`docs/prd.md`** é a fonte de verdade para escopo, requisitos funcionais, requisitos de sistema, integração com a API, arquitetura, regras de formatação, instruções visuais, acessibilidade e critérios de aceite.

O documento **`docs/tasks.md`** define o plano de implementação em tarefas pequenas, progressivas e com critérios de aprovação. As tarefas são executadas por agentes de IA uma por vez; consulte-o para identificar a próxima tarefa desmarcada (`- [ ]`). O PRD continua sendo a fonte de verdade.

Consulte o PRD antes de implementar qualquer funcionalidade. Caso alguma decisão não esteja coberta por ele, pergunte antes de assumir.

## Restrições de implementação

- **Código em inglês:** nomes de arquivos, variáveis, funções, tipos, interfaces, comentários e mensagens de erro internas devem ser escritos em inglês. Os textos exibidos ao usuário permanecem em pt-BR, conforme o PRD.
- **Conventional Commits:** todos os commits devem seguir o padrão Conventional Commits (ex.: `feat: add city search`, `fix: handle empty weather response`).
- **Commits em inglês:** assunto e descrição dos commits devem ser escritos em inglês.
- **Revisão antes do commit:** nunca criar um commit sem revisão e aprovação explícita. Apresente um resumo das alterações e/ou o diff e aguarde o "ok" do usuário.
- **Dúvidas e ambiguidades:** pergunte antes de tomar decisões que não estejam claras no PRD ou neste documento.

## Fluxo de trabalho esperado

1. Ler o PRD, este documento e `docs/tasks.md`, e identificar a próxima tarefa desmarcada.
2. Implementar somente a tarefa atual, seguindo a arquitetura e os padrões definidos no PRD.
3. Executar `npm run build` e validar os critérios de aprovação da tarefa.
4. Apresentar o resumo das alterações e solicitar aprovação.
5. Somente após aprovação, marcar a tarefa como concluída (`- [x]`) em `docs/tasks.md` e criar o commit com mensagem em inglês no padrão Conventional Commits.
6. Avançar para a próxima tarefa desmarcada.

## Comandos

```bash
npm install
npm run dev
npm run build
npm run preview
```
