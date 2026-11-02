# Tasks — App Clima

Plano de implementação incremental da v1.

Este arquivo **não substitui o PRD** e não deve duplicar suas regras. A fonte de verdade continua sendo [`docs/prd.md`](./prd.md): consulte as seções indicadas em cada tarefa antes de implementar. As tarefas abaixo apenas ordenam a execução e definem critérios objetivos de aprovação.

As tarefas foram dimensionadas para serem executadas **progressivamente por agentes de IA**, uma por vez.

## Como executar

1. Leia [`AGENTS.md`](../AGENTS.md) e o [`docs/prd.md`](./prd.md) antes de começar.
2. Localize a **primeira tarefa desmarcada** (`- [ ]`) e implemente somente ela.
3. Execute `npm run build` e valide todos os critérios de aprovação da tarefa.
4. Apresente o resumo das alterações e aguarde aprovação explícita.
5. Após a aprovação, marque a tarefa como concluída (`- [x]`) e crie o commit no padrão Conventional Commits, em inglês.
6. Só então avance para a próxima tarefa.

Regras gerais:

- Não antecipe tarefas futuras nem altere comportamento já aprovado sem justificar.
- Cada tarefa deve deixar o projeto compilando (`npm run build` sem erros).
- Se uma tarefa revelar uma decisão não coberta pelo PRD, pare e pergunte antes de assumir.
- Código em inglês; textos exibidos ao usuário em pt-BR, conforme [`AGENTS.md`](../AGENTS.md).

---

## Fase 1 — Fundação

- [x] **T-01 — Remover o template de exemplo do Vite e preparar o shell HTML**

  **Referências:** [PRD](./prd.md) §8.1, §8.2, §8.7, §9.1, §13.2.

  **Entregáveis:** remover o conteúdo demonstrativo do Vite (`counter.ts`, textos/imagens do template e estilos não utilizados); ajustar `index.html` com `lang="pt-BR"`, título do app, meta description e `#app`; deixar `src/main.ts` como entrada mínima importando o CSS.

  **Critérios de aprovação:**

  - Não restam referências a `counter`, `hero`, logos do Vite, “Get started” ou textos do template em `index.html`/`src`.
  - `index.html` contém `<html lang="pt-BR">`, viewport e título “App Clima”.
  - A página abre em `npm run dev` sem erros no console e **sem requisições** para a Open-Meteo.
  - `package.json` mantém apenas as dependências já existentes.
  - `npm run build` conclui sem erros.

- [x] **T-02 — Definir tipos de domínio e estado da UI**

  **Referências:** [PRD](./prd.md) §7.3, §7.4, §9.3.

  **Entregáveis:** criar `src/types.ts` com `ApiResult`, `CityLocation`, `WeatherUnits`, `CurrentWeather`, `SearchResult` e `AppState`, usando exatamente os campos e formatos definidos no PRD.

  **Critérios de aprovação:**

  - Os tipos são exportados e reutilizáveis pelos módulos de serviço e de UI.
  - `AppState` cobre `empty`, `loading`, `success`, `not_found` e `error`, com `query` preservada nos estados aplicáveis.
  - `ApiResult` aceita apenas `not_found` ou `network` como motivos de falha.
  - Não há uso de `any` nem código de runtime no arquivo de tipos.
  - `npm run build` conclui sem erros.

- [x] **T-03 — Implementar o mapa de weather codes**

  **Referências:** [PRD](./prd.md) §10.4, §10.5, §11.

  **Entregáveis:** criar `src/services/weatherCode.ts` com uma função tipada que converte `weather_code` + `is_day` em `{ description, emoji }`, cobrindo toda a tabela do PRD e o fallback.

  **Critérios de aprovação:**

  - Código `3` retorna descrição “Encoberto” e emoji `☁️`.
  - Código `0` retorna “Céu limpo” com `☀️` de dia e `🌙` à noite; código `1` segue a mesma regra.
  - Todos os códigos da tabela do PRD têm descrição e emoji correspondentes.
  - Código desconhecido retorna “Condição desconhecida” e `🌡️`.
  - A função não acessa o DOM e não lança exceções para entradas desconhecidas.
  - `npm run build` conclui sem erros.

- [x] **T-04 — Implementar os formatadores de exibição**

  **Referências:** [PRD](./prd.md) §10.1, §10.2, §10.3, §10.4.

  **Entregáveis:** criar `src/services/formatters.ts` com funções para temperatura, percentual, velocidade do vento, direção cardinal, data local e período do dia.

  **Critérios de aprovação:**

  - Temperatura: `18.4` + `°C` → `18,4 °C`; `20` + `°C` → `20 °C`.
  - Percentual: `86` + `%` → `86%`; `54` + `%` → `54%`.
  - Vento: `8.8` + `km/h` → `8,8 km/h`.
  - Direção: `152` → `152° SE`; os oito pontos cardeais do PRD são respeitados, incluindo os limites de 22,5°.
  - Data: `2026-10-28T17:45` → `quarta-feira, 28 de outubro de 2026`, sem deslocamento pelo fuso do navegador.
  - Data ausente ou inválida usa a data atual do navegador como fallback visual, sem lançar exceção.
  - `is_day === 1` → `Dia` com `☀️`; `0` ou qualquer outro valor → `Noite` com `🌙`.
  - Unidades vazias usam os fallbacks `°C`, `%`, `km/h` e `°`.
  - `npm run build` conclui sem erros.

- [x] **T-05 — Implementar o serviço de geocoding**

  **Referências:** [PRD](./prd.md) §7.1, §7.3.

  **Entregáveis:** criar `src/services/openMeteo.ts` com `geocodeCity(name?, signal?)`, único ponto de acesso ao endpoint de geocoding.

  **Critérios de aprovação:**

  - Nome ausente, vazio ou apenas com espaços retorna `{ ok: false, reason: "not_found" }` **sem chamar `fetch`**.
  - A URL usa `URLSearchParams` com `name` normalizado por `trim()`, `count=1`, `language=pt` e `format=json`.
  - Uma resposta válida é normalizada para `CityLocation` com `name`, `latitude`, `longitude`, `timezone` e `countryCode`.
  - `results` ausente/vazio ou primeiro resultado com campo obrigatório ausente/inválido retorna `not_found`.
  - Falha de rede, HTTP não-2xx, timeout de 10 s ou JSON inválido retorna `network`.
  - A função aceita `AbortSignal` opcional e não lança exceções para erros esperados.
  - Nenhum outro arquivo chama o endpoint de geocoding diretamente.
  - `npm run build` conclui sem erros.

- [x] **T-06 — Implementar o serviço de clima atual**

  **Referências:** [PRD](./prd.md) §7.2, §7.3, §10.1, §10.4.

  **Entregáveis:** adicionar `fetchCurrentWeather(latitude?, longitude?, timezone?, signal?)` em `src/services/openMeteo.ts`.

  **Critérios de aprovação:**

  - Latitude/longitude ausentes, não finitas ou timezone vazio retornam `not_found` **sem chamar `fetch`**.
  - A URL usa `URLSearchParams` e envia latitude, longitude, timezone e exatamente os campos `current` listados no PRD.
  - Todos os campos obrigatórios são mapeados para `CurrentWeather`; `current` ausente ou incompleto retorna `not_found`.
  - `is_day === 1` vira `true`; `0` ou outro valor vira `false`.
  - `current_units` ausente ou com unidade faltante usa os fallbacks `°C`, `%`, `km/h` e `°`, sem invalidar a resposta.
  - `current.time` ausente ou inválido não invalida o resultado e resulta em `time: ""` para o fallback visual do formatador.
  - Falha de rede, HTTP não-2xx, timeout de 10 s ou JSON inválido retorna `network`.
  - A função aceita `AbortSignal` opcional e não lança exceções para erros esperados.
  - Nenhum outro arquivo chama o endpoint de forecast diretamente.
  - `npm run build` conclui sem erros.

- [x] **T-07 — Implementar a orquestração da busca**

  **Referências:** [PRD](./prd.md) §5.1, §7.4, §9.2.

  **Entregáveis:** implementar `searchWeather(query, signal?)` na camada de controle (`src/main.ts`), encadeando geocoding e forecast.

  **Critérios de aprovação:**

  - A query é normalizada com `trim()`; query vazia retorna `not_found` sem requisições.
  - O forecast só é chamado após o geocoding retornar sucesso, usando latitude, longitude e timezone da cidade.
  - Falhas de qualquer etapa preservam o motivo `not_found` ou `network`.
  - Sucesso retorna `{ ok: true, city, weather }` no formato de `SearchResult`.
  - O `AbortSignal` é repassado para as duas requisições.
  - A função não manipula o DOM e não lança exceções para erros esperados.
  - `npm run build` conclui sem erros.

---

## Fase 2 — Estrutura e estados da interface

- [x] **T-08 — Criar o shell da aplicação e o empty state**

  **Referências:** [PRD](./prd.md) §4 (RF-01, RF-02, RF-13, RF-19), §8.7, §12 (Empty), §13.2, §13.6.

  **Entregáveis:** criar `src/ui/render.ts` com a estrutura base da página, o formulário de busca, a região de status e o empty state; conectar o bootstrap em `src/main.ts`.

  **Critérios de aprovação:**

  - Ao abrir o app, o empty state é exibido com emoji, título “Consulte o clima de qualquer cidade” e texto de apoio.
  - O header contém o formulário de busca com `<label>` acessível, input com `autocomplete="off"` e botão com nome acessível “Buscar cidade”.
  - Existe uma região de status com `aria-live="polite"`.
  - O rodapé exibe “Dados: Open-Meteo” com link para `https://open-meteo.com/`, `target="_blank"` e `rel="noopener noreferrer"`.
  - Submeter o formulário vazio não recarrega a página e não dispara requisição.
  - Nenhuma requisição à Open-Meteo é feita ao carregar a página.
  - `npm run build` conclui sem erros.

- [x] **T-09 — Implementar o estado de loading**

  **Referências:** [PRD](./prd.md) §4 (RF-05), §8.7, §12 (Loading), §13.6.

  **Entregáveis:** adicionar a renderização do estado `loading` em `src/ui/render.ts`.

  **Critérios de aprovação:**

  - O estado exibe spinner e o texto “Buscando clima...”.
  - O container do card usa `aria-busy="true"` e a região `aria-live` anuncia o loading.
  - Input e botão ficam desabilitados durante o estado.
  - O texto da query permanece no input.
  - Nenhum resultado anterior permanece visível.
  - Existe apenas um loading para o usuário entre geocoding e forecast.
  - O card mantém altura mínima para não saltar entre estados.
  - `npm run build` conclui sem erros.

- [x] **T-10 — Implementar os estados de não encontrado e erro**

  **Referências:** [PRD](./prd.md) §4 (RF-09, RF-10, RF-11), §12 (Not found/Error), §13.6.

  **Entregáveis:** adicionar a renderização dos estados `not_found` e `error` em `src/ui/render.ts`, incluindo o botão “Tentar novamente” no erro.

  **Critérios de aprovação:**

  - `not_found` exibe “Cidade não encontrada” e texto orientando revisar o nome e tentar novamente.
  - `error` exibe “Não foi possível consultar o clima”, texto de apoio e botão “Tentar novamente”.
  - Nenhum detalhe técnico (status HTTP, stack, mensagem crua) é exibido ao usuário.
  - A região `aria-live` anuncia o estado correspondente.
  - O botão de retry é acessível por teclado e executa o callback recebido.
  - O input preserva a última query.
  - Nenhum dado antigo é exibido nesses estados.
  - `npm run build` conclui sem erros.

- [x] **T-11 — Implementar o estado de sucesso**

  **Referências:** [PRD](./prd.md) §4 (RF-08, RF-14 a RF-18), §6, §8.5, §8.7, §10, §13.2.

  **Entregáveis:** adicionar a renderização do estado `success` em `src/ui/render.ts`, com sidebar e área principal.

  **Critérios de aprovação:**

  - A sidebar exibe temperatura, cidade/país, data local, dia/noite e condição do céu com descrição em pt-BR.
  - A área principal exibe umidade relativa, temperatura aparente, probabilidade de precipitação e vento com velocidade e direção.
  - Todos os valores usam os formatadores e as unidades de `weather.units`.
  - Emojis são decorativos (`aria-hidden="true"`) e a informação também existe em texto.
  - Dados vindos da API são renderizados com `textContent` ou interpolação segura, nunca com `innerHTML` contendo dados externos.
  - Cidade e país aparecem no formato `Nome / BR`.
  - `npm run build` conclui sem erros.

- [x] **T-12 — Conectar o formulário e as transições de estado**

  **Referências:** [PRD](./prd.md) §4 (RF-02, RF-03, RF-05, RF-12), §5.1, §9.3, §12.1.

  **Entregáveis:** conectar submit do formulário, Enter, botão de busca e retry ao `searchWeather`, atualizando `AppState` e chamando o render correspondente.

  **Critérios de aprovação:**

  - Enter e clique no botão executam o mesmo fluxo de busca.
  - Query vazia ou só com espaços permanece no empty state, não dispara requisição e exibe mensagem acessível “Digite o nome de uma cidade”.
  - Uma busca válida transita imediatamente para `loading`, executa geocoding e forecast e termina em `success`, `not_found` ou `error` conforme o resultado.
  - O loading permanece único durante as duas requisições.
  - O texto do input é preservado após sucesso, não encontrado e erro.
  - “Tentar novamente” repete a última query.
  - O foco não é movido de forma inesperada; após o retorno, o input permanece acessível.
  - Uma nova busca remove imediatamente o resultado anterior da tela.
  - Abrir a página não dispara nenhuma busca.
  - `npm run build` conclui sem erros.

- [x] **T-13 — Cancelar buscas concorrentes e ignorar respostas antigas**

  **Referências:** [PRD](./prd.md) §4 (RF-12), §5.1, §7.4, §9.2.

  **Entregáveis:** controlar `AbortController` por busca e ignorar resultados de requisições canceladas ou obsoletas.

  **Critérios de aprovação:**

  - Cada nova busca aborta a anterior e cria um novo `AbortController`.
  - O signal é repassado para geocoding e forecast.
  - Resultados de requisições abortadas ou de buscas antigas não alteram a UI.
  - Um abort causado por nova busca não exibe estado de erro.
  - Disparar duas buscas rápidas faz apenas o resultado da última aparecer.
  - O retry usa o mesmo mecanismo de cancelamento.
  - Não há unhandled promise rejection no console.
  - `npm run build` conclui sem erros.

---

## Fase 3 — Visual, responsividade e qualidade

- [x] **T-14 — Aplicar a fundação visual e o header**

  **Referências:** [PRD](./prd.md) §13.1, §13.4, §13.6, §13.7.

  **Entregáveis:** reescrever `src/style.css` com tokens, fundo, tipografia base, header, formulário de busca, foco, estados de hover/disabled e rodapé.

  **Critérios de aprovação:**

  - Os tokens de `:root` correspondem exatamente aos valores do PRD §13.4.
  - O fundo da página é `#23272f` e o header não possui background.
  - O formulário tem aparência pill branca, input com `font-size: 16px` e botão circular de acento.
  - Foco visível em input, botão, links e retry; hover do botão escurece o acento.
  - Input/botão desabilitados têm opacidade reduzida e `cursor: not-allowed`.
  - O rodapé tem contraste adequado sobre o fundo escuro.
  - Transições ficam entre 150–200 ms e são desativadas em `prefers-reduced-motion: reduce`.
  - Não há scroll horizontal em 1280 px.
  - `npm run build` conclui sem erros.

- [x] **T-15 — Estilizar o card, a sidebar, as métricas e os estados**

  **Referências:** [PRD](./prd.md) §13.2, §13.5, §13.6, §13.7.

  **Entregáveis:** estilizar o card principal, sidebar, área principal, cards de métrica, empty, loading, not found e error.

  **Critérios de aprovação:**

  - O card é branco, centralizado, com largura máxima de 800 px, `border-radius: 28px`, `overflow: hidden` e sombra; header e card compartilham o limite de 800 px.
  - No desktop, o card usa grid de duas colunas (~38% / ~62%) com divisória sutil.
  - A sidebar tem fundo `--surface-muted`; a temperatura é o maior elemento (56–64 px, peso 700).
  - A área principal mostra as quatro métricas em grid 2×2, cada uma com fundo, borda, raio de 16 px e padding de 20 px.
  - Rótulos e valores seguem a hierarquia e os tamanhos do PRD §13.5.
  - Empty state tem no mínimo 360 px; loading mantém altura estável e spinner no acento; not found/error são centralizados e o retry tem estilo secundário.
  - O card de sucesso tem altura mínima de aproximadamente 420 px.
  - `npm run build` conclui sem erros.

- [x] **T-16 — Implementar o layout responsivo**

  **Referências:** [PRD](./prd.md) §8.4, §13.3, §13.8.

  **Entregáveis:** adicionar os breakpoints de 640 px e 400 px e os ajustes de overflow.

  **Critérios de aprovação:**

  - Abaixo de 640 px, o card vira uma coluna, a sidebar fica acima da área principal e as métricas ficam em 2 colunas.
  - Abaixo de 400 px, as métricas ficam em 1 coluna e a tipografia da temperatura é reduzida proporcionalmente.
  - O header mantém padding lateral de 16 px e o card ocupa `calc(100% - 32px)` no mobile.
  - Não há scroll horizontal em 320, 375, 768 e 1280 px.
  - Nomes longos de cidade quebram com `overflow-wrap: anywhere`; valores numéricos não quebram no meio.
  - O card cresce verticalmente sem cortar conteúdo.
  - `npm run build` conclui sem erros.

- [x] **T-17 — Auditar e corrigir acessibilidade**

  **Referências:** [PRD](./prd.md) §8.7, §14.3.

  **Entregáveis:** revisar a aplicação completa e corrigir eventuais lacunas de acessibilidade.

  **Critérios de aprovação:**

  - `<html lang="pt-BR">`, input com label acessível, botão com nome acessível e retry focável.
  - Loading, sucesso, não encontrado e erro são anunciados na região `aria-live="polite"`.
  - Emojis decorativos têm `aria-hidden="true"`; nenhuma informação depende apenas do emoji.
  - Navegação completa por Tab/Enter funciona sem armadilha de foco.
  - Todos os elementos interativos têm foco visível.
  - Contraste de textos e controles atende ao mínimo AA (verificar no DevTools).
  - `prefers-reduced-motion` desativa animações relevantes.
  - `npm run build` conclui sem erros.

- [x] **T-18 — Validar segurança, privacidade, performance e escopo**

  **Referências:** [PRD](./prd.md) §8.2, §8.5, §8.6, §14.4.

  **Entregáveis:** auditar o projeto e corrigir violações de acesso à API, renderização insegura, dependências e requisições.

  **Critérios de aprovação:**

  - Busca por `fetch` e pelos domínios da Open-Meteo confirma que somente `src/services/openMeteo.ts` acessa a API.
  - Nenhum dado externo é inserido via `innerHTML`; textos da API usam `textContent` ou interpolação segura.
  - `package.json`/`package-lock.json` não ganharam dependências de UI, HTTP, ícones ou fontes.
  - Não há analytics, cookies, rastreamento ou chave de API.
  - Nenhuma requisição é feita ao abrir a página; cada busca faz no máximo duas requisições.
  - O app não busca dados fora dos domínios permitidos.
  - `npm run build` conclui sem erros.

- [x] **T-19 — Executar a validação final de aceite**

  **Referências:** [PRD](./prd.md) §14 (critérios de aceite) e §15 (testes manuais).

  **Entregáveis:** executar a bateria final de validação funcional, visual, de acessibilidade e técnica; corrigir o que falhar dentro do escopo.

  **Critérios de aprovação:**

  - Todos os itens de §14.1, §14.2, §14.3 e §14.4 do PRD estão atendidos.
  - Os cenários manuais de §15 foram executados, incluindo busca válida, acento, cidade inexistente, busca vazia, Enter, loading, concorrência, erro de rede, timeout, fuso horário, noite, código desconhecido, mobile e teclado.
  - O layout foi verificado em 320, 375, 768 e 1280 px sem scroll horizontal.
  - `npm run build` conclui sem erros.
  - Não restam tarefas de implementação desmarcadas neste arquivo.
  - O resumo final apresenta as evidências das validações e eventuais limitações conhecidas.

---

## Fase 4 — Evolução

- [ ] **T-20 — Exibir a bandeira do país na sidebar**

  **Referências:** [PRD](./prd.md) §2.1, §4 (RF-14), §6.1, §8.2, §10.6, §13.2, §13.6, §14.1, §15, §17.

  **Entregáveis:** vendorizar os SVGs de bandeira em `public/flags` com licença; criar um helper que resolve o caminho local a partir de `country_code`; adicionar o elemento acima da temperatura na sidebar; renderizar `<img>` e ocultar a bandeira quando o asset não existir ou falhar; estilizar no desktop e no mobile.

  **Critérios de aprovação:**

  - A bandeira é derivada de `country_code` e exibida acima da temperatura.
  - `BR` resolve para `/flags/br.svg` e `PT` para `/flags/pt.svg`.
  - Código ausente, inválido ou sem asset local oculta apenas a bandeira; os demais dados permanecem inalterados.
  - Falha de carregamento do SVG também oculta apenas a bandeira.
  - A bandeira é decorativa (`aria-hidden="true"`) e o país continua disponível em texto.
  - Os SVGs são locais, com licença incluída; nenhuma dependência ou requisição externa é adicionada.
  - O layout permanece sem scroll horizontal em 320, 375, 768 e 1280 px.
  - `npm run build` conclui sem erros.
