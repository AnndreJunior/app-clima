# PRD — App Clima

| Campo | Valor |
| --- | --- |
| Versão | 1.0 |
| Data | 28/10/2026 |
| Status | Aprovado para implementação |
| Fonte | `docs/brain-dump.md` |
| Stack | Vite + Vanilla TypeScript |
| API | Open-Meteo (Geocoding + Forecast) |

---

## 1. Visão geral

O App Clima é uma aplicação web que permite consultar as condições climáticas atuais de uma cidade. O usuário informa o nome da cidade, o app resolve sua localização (latitude, longitude e timezone) e exibe temperatura, sensação térmica, umidade, vento, probabilidade de precipitação, condição do céu e se é dia ou noite.

A experiência deve ser direta: uma única busca, um único loading e uma tela de resultado com hierarquia clara entre o resumo da cidade (sidebar) e os detalhes climáticos (área principal).

### 1.1 Objetivo

Entregar uma aplicação frontend simples, sem backend próprio, que consuma a API pública Open-Meteo e apresente o clima atual de forma legível, responsiva e acessível.

### 1.2 Proposta de valor

- Consulta rápida por nome de cidade, sem cadastro ou chave de API.
- Interface enxuta com foco nos dados mais relevantes.
- Tratamento explícito de loading, vazio, não encontrado e erro.
- Código organizado para que o acesso à API fique isolado em um único módulo de serviço.

### 1.3 Público-alvo

Usuários que desejam verificar o clima atual de uma cidade de forma rápida, em desktop ou celular.

---

## 2. Escopo

### 2.1 Dentro do escopo (v1)

- Busca de cidade por nome.
- Resolução de cidade via Open-Meteo Geocoding.
- Consulta do clima atual via Open-Meteo Forecast.
- Exibição dos dados climáticos definidos neste PRD.
- Exibição da bandeira do país na sidebar, por meio de SVG local, quando disponível.
- Estados de empty state, loading, sucesso, não encontrado e erro.
- Layout responsivo (desktop e mobile).
- Formatação de números, datas e unidades em pt-BR.
- Tradução das descrições dos weather codes para português.
- Atribuição discreta à Open-Meteo.

### 2.2 Fora do escopo (v1)

- Previsão por hora ou por dia.
- Geolocalização automática do navegador.
- Múltiplos resultados de cidade / autocomplete.
- Favoritos, histórico ou persistência da última busca.
- Alternância de tema claro/escuro.
- Internacionalização (i18n) além de pt-BR.
- Backend, banco de dados ou autenticação.
- Testes automatizados com runner dedicado (a validação da v1 é manual; ver seção 14).

---

## 3. Jornada e histórias de usuário

### 3.1 Jornada principal

1. O usuário abre o app e vê o campo de busca e o empty state.
2. Digita o nome de uma cidade e pressiona Enter ou clica no botão de busca.
3. O app exibe um único loading enquanto resolve a cidade e busca o clima.
4. O app exibe o card de clima com sidebar e área principal.
5. O usuário pode realizar uma nova busca a qualquer momento.

### 3.2 Histórias de usuário

| ID | História | Prioridade |
| --- | --- | --- |
| US-01 | Como usuário, quero buscar uma cidade pelo nome para ver seu clima atual. | Must |
| US-02 | Como usuário, quero ver temperatura, umidade, sensação térmica, chuva e vento em uma única tela. | Must |
| US-03 | Como usuário, quero saber se é dia ou noite na cidade consultada. | Must |
| US-04 | Como usuário, quero entender a condição do céu em português, sem conhecer códigos WMO. | Must |
| US-05 | Como usuário, quero receber feedback claro quando a cidade não for encontrada ou a consulta falhar. | Must |
| US-06 | Como usuário mobile, quero que o layout se adapte à largura da tela. | Must |
| US-07 | Como usuário, quero que a data exibida corresponda à data local da cidade pesquisada. | Should |

---

## 4. Requisitos funcionais

| ID | Requisito | Prioridade | Critério de verificação |
| --- | --- | --- | --- |
| RF-01 | O app deve exibir um campo de busca de cidade no topo, centralizado. | Must | Campo visível e focável em todos os estados. |
| RF-02 | A busca deve ser disparada por Enter ou pelo botão de busca. | Must | Ambos os caminhos executam a mesma consulta. |
| RF-03 | O texto da busca deve ser normalizado com `trim()`. Busca vazia não deve gerar requisição. | Must | Espaços apenas não disparam fetch; feedback acessível é exibido. |
| RF-04 | O app deve realizar duas requisições em sequência: geocoding e forecast. | Must | Forecast só é chamado após obter coordenadas válidas. |
| RF-05 | Durante a busca, deve existir um único estado de loading para o usuário. | Must | Nenhum loading intermediário separado é exibido entre as duas requisições. |
| RF-06 | O app deve usar o primeiro resultado do geocoding (`count=1`). | Must | Cidade ambígua resolve para o primeiro resultado retornado. |
| RF-07 | O forecast deve usar latitude, longitude e timezone retornados pelo geocoding. | Must | Requisição contém os três parâmetros. |
| RF-08 | Em caso de sucesso, o app deve renderizar sidebar e área principal com os dados definidos na seção 6. | Must | Todos os campos obrigatórios aparecem preenchidos. |
| RF-09 | Se o geocoding não retornar resultados, o app deve exibir o estado "não encontrado". | Must | Mensagem específica é exibida, sem dados antigos. |
| RF-10 | Se o geocoding retornar cidade, mas o forecast não retornar dados válidos, o app deve exibir o estado "não encontrado". | Must | Mesmo comportamento do RF-09. |
| RF-11 | Falhas de rede, HTTP não-2xx, timeout ou JSON inválido devem exibir o estado de erro. | Must | Mensagem de erro com ação de tentar novamente. |
| RF-12 | Uma nova busca deve substituir o resultado anterior e cancelar uma requisição em andamento. | Must | Não há respostas antigas sobrescrevendo a busca atual. |
| RF-13 | O app deve iniciar sempre no empty state, sem carregar cidade padrão. | Must | Nenhuma requisição é feita ao abrir a página. |
| RF-14 | O sidebar deve exibir a bandeira do país, quando disponível, temperatura, cidade/código do país, data local, dia/noite e descrição do weather code. | Must | Campos presentes no sucesso; a bandeira é omitida apenas quando não houver asset local. |
| RF-15 | A área principal deve exibir umidade relativa, temperatura aparente, probabilidade de precipitação e velocidade/direção do vento. | Must | Quatro métricas presentes no sucesso. |
| RF-16 | A data deve ser derivada do horário local retornado pela API e formatada em pt-BR. | Should | Cidade em outro fuso exibe a data local correta. |
| RF-17 | As unidades devem vir de `current_units`, com fallback documentado. | Must | `°C`, `%` e `km/h` são exibidos conforme resposta. |
| RF-18 | O weather code deve ser traduzido para português e acompanhado de emoji. | Must | Código 3 exibe "Encoberto" e ☁️. |
| RF-19 | O app deve exibir atribuição à Open-Meteo no rodapé. | Should | Texto "Dados: Open-Meteo" com link. |
| RF-20 | O app deve anunciar mudanças de estado para tecnologias assistivas. | Should | Região `aria-live` informa loading, sucesso e erro. |

---

## 5. Fluxo de busca

```mermaid
flowchart TD
    A[Usuário digita a cidade] --> B{Texto válido?}
    B -- Não --> C[Mantém empty state e orienta preenchimento]
    B -- Sim --> D[Estado: loading único]
    D --> E[GET Geocoding]
    E --> F{Cidade encontrada?}
    F -- Não --> G[Estado: não encontrado]
    F -- Sim --> H[Extrai latitude, longitude, timezone, name, country_code]
    H --> I[GET Forecast]
    I --> J{Clima válido?}
    J -- Não --> G
    J -- Sim --> K[Estado: sucesso]
    E -. Falha de rede/HTTP .-> L[Estado: erro]
    I -. Falha de rede/HTTP .-> L
```

### 5.1 Regras do fluxo

- O estado de loading começa imediatamente antes da chamada de geocoding e termina apenas quando forecast resolve ou falha.
- O usuário nunca vê dois loadings.
- Cidade não encontrada e clima ausente são tratados como o mesmo estado de "não encontrado", conforme o brain dump.
- Erros de infraestrutura (rede, HTTP, timeout, parse) são tratados como estado de erro, com mensagem distinta.
- Uma nova submissão durante o loading cancela a requisição anterior via `AbortController`.
- O input e o botão ficam desabilitados durante o loading.

---

## 6. Conteúdo exibido

### 6.1 Sidebar (resumo)

| Informação | Fonte | Formato |
| --- | --- | --- |
| Bandeira do país | `country_code` do geocoding | SVG local carregado de `/flags/{código}.svg`, exibido acima da temperatura; omitido quando o asset não existir |
| Temperatura | `current.temperature_2m` + `current_units.temperature_2m` | `18,4 °C`, destaque tipográfico |
| Cidade / país | `name` + `country_code` do geocoding | `São Paulo / BR` |
| Data atual | `current.time` (parte da data) + timezone da cidade | `quarta-feira, 28 de outubro de 2026` |
| Dia ou noite | `current.is_day` | `☀️ Dia` quando `1`; `🌙 Noite` quando `0` |
| Weather code | `current.weather_code` | Emoji + descrição em pt-BR, ex.: `☁️ Encoberto` |

### 6.2 Área principal (detalhes)

| Métrica | Fonte | Formato |
| --- | --- | --- |
| Umidade relativa | `current.relative_humidity_2m` + unidade | `86%` |
| Temperatura aparente | `current.apparent_temperature` + unidade | `19,2 °C` |
| Probabilidade de precipitação | `current.precipitation_probability` + unidade | `54%` |
| Velocidade do vento | `current.wind_speed_10m` + unidade | `8,8 km/h` |
| Direção do vento | `current.wind_direction_10m` | `152° SE` |

Cada métrica deve ter um rótulo textual e um valor em destaque. O vento pode ser apresentado em um único bloco com velocidade e direção, desde que ambos sejam legíveis.

---

## 7. Integração com Open-Meteo

Todo acesso HTTP deve ficar isolado em `src/services/openMeteo.ts`. Nenhum outro arquivo do projeto deve chamar `fetch` diretamente para esses endpoints.

### 7.1 Geocoding

**Endpoint**

```text
GET https://geocoding-api.open-meteo.com/v1/search
```

**Parâmetros**

| Parâmetro | Valor | Obrigatório |
| --- | --- | --- |
| `name` | Nome da cidade informado pelo usuário (com `trim`) | Sim |
| `count` | `1` | Sim |
| `language` | `pt` | Sim |
| `format` | `json` | Sim |

**Campos utilizados da resposta**

| Campo | Uso |
| --- | --- |
| `results[0].name` | Nome exibido da cidade |
| `results[0].latitude` | Coordenada para o forecast |
| `results[0].longitude` | Coordenada para o forecast |
| `results[0].timezone` | Timezone para o forecast e para a data local |
| `results[0].country_code` | Código do país exibido ao lado da cidade |

**Validação**

- `results` ausente, vazio ou sem o primeiro item válido → `not_found`.
- `latitude`, `longitude`, `timezone`, `name` ou `country_code` ausentes/inválidos → `not_found`.
- `name` ausente/vazio → `not_found` sem realizar requisição.

### 7.2 Forecast

**Endpoint**

```text
GET https://api.open-meteo.com/v1/forecast
```

**Parâmetros**

| Parâmetro | Valor | Obrigatório |
| --- | --- | --- |
| `latitude` | Latitude do geocoding | Sim |
| `longitude` | Longitude do geocoding | Sim |
| `timezone` | Timezone do geocoding (URL-encoded) | Sim |
| `current` | Lista de campos abaixo | Sim |

**Campos solicitados em `current`**

```text
temperature_2m,apparent_temperature,is_day,relative_humidity_2m,wind_speed_10m,wind_direction_10m,precipitation_probability,weather_code
```

**Campos utilizados da resposta**

| Campo da API | Campo interno | Uso |
| --- | --- | --- |
| `current.temperature_2m` | `temperature` | Temperatura atual |
| `current.apparent_temperature` | `apparentTemperature` | Sensação térmica |
| `current.is_day` | `isDay` | Dia (`1`) ou noite (`0`) |
| `current.relative_humidity_2m` | `humidity` | Umidade relativa |
| `current.wind_speed_10m` | `windSpeed` | Velocidade do vento |
| `current.wind_direction_10m` | `windDirection` | Direção do vento em graus |
| `current.precipitation_probability` | `precipitationProbability` | Probabilidade de chuva |
| `current.weather_code` | `weatherCode` | Condição do céu |
| `current.time` | `time` | Data/hora local da cidade |
| `current_units.*` | `units.*` | Unidades de exibição |

**Validação**

- `current` ausente ou incompleto em qualquer campo obrigatório → `not_found`.
- `current_units` ausente → usar fallback: `°C`, `%`, `km/h`, `°`.
- `current.time` ausente ou inválido → usar a data atual do navegador apenas como fallback visual; não invalidar o resultado por causa disso.
- Coordenadas ausentes/inválidas ou timezone ausente → `not_found` sem realizar requisição.

### 7.3 Contrato do módulo de serviço

```ts
export type ApiResult<T> =
  | { ok: true; data: T }
  | { ok: false; reason: "not_found" | "network" };

export interface CityLocation {
  name: string;
  latitude: number;
  longitude: number;
  timezone: string;
  countryCode: string;
}

export interface WeatherUnits {
  temperature: string;
  humidity: string;
  windSpeed: string;
  windDirection: string;
  precipitationProbability: string;
}

export interface CurrentWeather {
  temperature: number;
  apparentTemperature: number;
  isDay: boolean;
  humidity: number;
  windSpeed: number;
  windDirection: number;
  precipitationProbability: number;
  weatherCode: number;
  time: string;
  units: WeatherUnits;
}

export function geocodeCity(name?: string): Promise<ApiResult<CityLocation>>;
export function fetchCurrentWeather(
  latitude?: number,
  longitude?: number,
  timezone?: string,
): Promise<ApiResult<CurrentWeather>>;
```

**Regras de implementação**

- Parâmetros ausentes ou inválidos retornam `{ ok: false, reason: "not_found" }` sem chamar a API.
- Respostas sem dados utilizáveis retornam `not_found`.
- Falhas de rede, HTTP não-2xx, timeout e JSON inválido retornam `network`.
- As funções não devem lançar exceções para erros esperados; o chamador decide o estado da UI.
- A URL deve ser montada com `URLSearchParams`, garantindo encoding correto do nome e do timezone.
- Timeout recomendado: 10 segundos por requisição.
- Não incluir chave de API (a Open-Meteo é pública).

### 7.4 Orquestração da busca

```ts
type SearchResult =
  | { ok: true; city: CityLocation; weather: CurrentWeather }
  | { ok: false; reason: "not_found" | "network" };

async function searchWeather(query: string): Promise<SearchResult> {
  const location = await geocodeCity(query);
  if (!location.ok) return location;

  const weather = await fetchCurrentWeather(
    location.data.latitude,
    location.data.longitude,
    location.data.timezone,
  );
  if (!weather.ok) return weather;

  return { ok: true, city: location.data, weather: weather.data };
}
```

O `main.ts` (ou camada de controle) deve converter o resultado em estado de UI:

| Resultado | Estado |
| --- | --- |
| `ok: true` no forecast | `success` |
| `not_found` em qualquer etapa | `not_found` |
| `network` em qualquer etapa | `error` |
| Requisição abortada por nova busca | Ignorar resultado |

---

## 8. Requisitos de sistema

### 8.1 Ambiente de desenvolvimento

- Node.js na versão suportada pela versão do Vite instalada (Vite 8 exige Node 20.19+ ou 22.12+).
- npm como gerenciador de pacotes (já existe `package-lock.json`).
- Navegador moderno com suporte a ES2022, `fetch`, `AbortController`, `URLSearchParams` e `Intl`.

### 8.2 Dependências

- Vite (já instalado).
- TypeScript (já instalado).
- Nenhuma biblioteca de UI, HTTP ou ícones deve ser adicionada.
- Ícones devem ser emojis nativos; não adicionar icon fonts.
- Bandeiras de países são a exceção: usam SVGs locais vendorizados em `public/flags`, sem biblioteca de UI, icon font ou requisição externa. O conjunto inclui o arquivo de licença.

### 8.3 Comandos

```bash
npm install
npm run dev      # ambiente local
npm run build    # type-check + build de produção
npm run preview  # preview do build
```

### 8.4 Compatibilidade

- Chrome, Firefox, Safari e Edge em versões recentes.
- Layout funcional a partir de 320px de largura.
- A aplicação deve funcionar sem backend próprio.

### 8.5 Segurança e privacidade

- Nenhum dado sensível ou chave secreta no frontend.
- Textos vindos da API devem ser inseridos com `textContent` ou interpolação segura, nunca com `innerHTML` contendo dados externos.
- Nenhum rastreamento, analytics ou cookie na v1.
- Requisições apenas para os domínios `geocoding-api.open-meteo.com` e `api.open-meteo.com`.

### 8.6 Performance

- Nenhuma requisição ao abrir a página.
- Apenas duas requisições por busca (geocoding + forecast).
- Evitar re-render completo desnecessário; o app é pequeno e pode usar uma função de render por estado.
- Meta: primeira renderização útil abaixo de 1s em conexão razoável, desconsiderando latência da API.

### 8.7 Acessibilidade

- `<html lang="pt-BR">`.
- Input com `<label>` visível ou visualmente oculto e `autocomplete="off"`.
- Botão de busca com nome acessível (`aria-label` ou texto).
- Região de status com `aria-live="polite"` para loading, não encontrado, erro e sucesso.
- Emojis decorativos com `aria-hidden="true"`; a informação também deve existir em texto.
- Foco visível em todos os elementos interativos.
- Contraste mínimo AA para textos e controles.
- Respeitar `prefers-reduced-motion`.

---

## 9. Arquitetura e organização de arquivos

### 9.1 Estrutura sugerida

```text
src/
├── main.ts                  # bootstrap, listeners, orquestração da busca
├── style.css                # estilos globais e responsivos
├── types.ts                 # tipos de domínio e estado da UI
├── services/
│   ├── openMeteo.ts         # único ponto de acesso à API
│   ├── weatherCode.ts       # mapa de códigos WMO, descrições e emojis
│   └── formatters.ts        # números, unidades, data e direção do vento
└── ui/
    └── render.ts            # renderização por estado (empty/loading/success/not_found/error)

public/
└── flags/                   # SVGs locais de bandeiras + licença
```

### 9.2 Responsabilidades

| Arquivo | Responsabilidade |
| --- | --- |
| `main.ts` | Inicializar o app, capturar submit, controlar `AbortController`, atualizar estado e chamar render. |
| `services/openMeteo.ts` | Montar URLs, executar fetch, validar respostas e normalizar dados. Não conhece DOM. |
| `services/weatherCode.ts` | Traduzir `weather_code` para descrição e emoji, com fallback. |
| `services/formatters.ts` | Formatar temperatura, percentuais, vento, direção cardinal, data local e caminho do SVG da bandeira. |
| `ui/render.ts` | Receber estado e atualizar o DOM de forma segura. |
| `style.css` | Tokens, layout, componentes e responsividade. |

### 9.3 Estado da aplicação

```ts
type AppState =
  | { status: "empty" }
  | { status: "loading"; query: string }
  | { status: "success"; query: string; city: CityLocation; weather: CurrentWeather }
  | { status: "not_found"; query: string }
  | { status: "error"; query: string };
```

- O estado é mantido em memória; não há persistência.
- O texto do input é preservado após sucesso, não encontrado e erro.
- O botão "Tentar novamente" no estado de erro repete a última query.
- O app não deve exibir dados antigos durante uma nova busca.

---

## 10. Regras de formatação e interpretação

### 10.1 Números e unidades

- Usar `Intl.NumberFormat("pt-BR")`.
- Temperaturas: até 1 casa decimal, sem zero desnecessário (`18,4 °C`, `20 °C`).
- Umidade e precipitação: inteiros (`86%`, `54%`).
- Vento: até 1 casa decimal (`8,8 km/h`).
- Unidades priorizam `current_units`; fallback: `°C`, `%`, `km/h`, `°`.

### 10.2 Direção do vento

- Exibir graus arredondados e ponto cardeal: `152° SE`.
- Mapeamento de 8 direções (0° = Norte):

| Faixa | Direção |
| --- | --- |
| 337,5°–22,5° | N |
| 22,5°–67,5° | NE |
| 67,5°–112,5° | L |
| 112,5°–157,5° | SE |
| 157,5°–202,5° | S |
| 202,5°–247,5° | SO |
| 247,5°–292,5° | O |
| 292,5°–337,5° | NO |

### 10.3 Data local da cidade

- A API retorna `current.time` no formato `YYYY-MM-DDTHH:mm`, já no fuso da cidade.
- Extrair a parte `YYYY-MM-DD` e formatar sem converter para o fuso do navegador.
- Implementação recomendada: construir uma data em UTC (`new Date(Date.UTC(ano, mes - 1, dia))`) e formatar com `Intl.DateTimeFormat("pt-BR", { timeZone: "UTC", weekday: "long", day: "numeric", month: "long", year: "numeric" })`.
- Resultado esperado: `quarta-feira, 28 de outubro de 2026`.
- Não usar `new Date("YYYY-MM-DDTHH:mm")` diretamente, pois o navegador interpretaria no fuso local do dispositivo e poderia deslocar a data.

### 10.4 Dia ou noite

- `is_day === 1` → `☀️ Dia`.
- `is_day === 0` → `🌙 Noite`.
- Qualquer outro valor → tratar como noite e registrar fallback visual discreto.

### 10.5 Weather code

- Código numérico deve ser convertido para descrição em português e emoji.
- Código desconhecido → `Condição desconhecida` + `🌡️`.
- O emoji é decorativo; a descrição textual é obrigatória.

### 10.6 Bandeira do país

- A bandeira deve ser derivada de `country_code` retornado pelo geocoding.
- Normalizar o código com `trim()` e `toUpperCase()`.
- Aceitar apenas códigos com exatamente duas letras `A-Z`.
- Resolver o asset local em `/flags/{código em minúsculas}.svg` (`BR` → `/flags/br.svg`, `PT` → `/flags/pt.svg`).
- Renderizar o SVG com `<img alt="" aria-hidden="true">`, de forma decorativa, pois o país continua disponível em texto no formato `Cidade / BR`.
- Código ausente, inválido ou sem asset local deve resultar na omissão apenas da bandeira; os demais dados da sidebar permanecem inalterados.
- Se o asset existir mas falhar ao carregar, ocultar apenas a bandeira.
- Não adicionar bibliotecas, imagens externas ou requisições para obter bandeiras.
- Os SVGs devem ser vendorizados em `public/flags`, com licença permissiva e arquivo de licença incluído. O conjunto atual vem de `flag-icons` v7.6.0 (MIT).

---

## 11. Mapa de weather codes (pt-BR)

| Código | Descrição | Emoji |
| --- | --- | --- |
| 0 | Céu limpo | ☀️ / 🌙 |
| 1 | Predominantemente limpo | 🌤️ / 🌙 |
| 2 | Parcialmente nublado | ⛅ |
| 3 | Encoberto | ☁️ |
| 45 | Nevoeiro | 🌫️ |
| 48 | Nevoeiro com depósito de geada | 🌫️ |
| 51 | Garoa leve | 🌦️ |
| 53 | Garoa moderada | 🌦️ |
| 55 | Garoa densa | 🌦️ |
| 56 | Garoa congelante leve | 🌧️ |
| 57 | Garoa congelante densa | 🌧️ |
| 61 | Chuva leve | 🌧️ |
| 63 | Chuva moderada | 🌧️ |
| 65 | Chuva forte | 🌧️ |
| 66 | Chuva congelante leve | 🌧️ |
| 67 | Chuva congelante forte | 🌧️ |
| 71 | Neve leve | 🌨️ |
| 73 | Neve moderada | 🌨️ |
| 75 | Neve forte | 🌨️ |
| 77 | Grãos de neve | 🌨️ |
| 80 | Pancadas de chuva leves | 🌦️ |
| 81 | Pancadas de chuva moderadas | 🌦️ |
| 82 | Pancadas de chuva violentas | 🌦️ |
| 85 | Pancadas de neve leves | 🌨️ |
| 86 | Pancadas de neve fortes | 🌨️ |
| 95 | Trovoada | ⛈️ |
| 96 | Trovoada com granizo leve | ⛈️ |
| 97 | Trovoada forte | ⛈️ |
| 99 | Trovoada com granizo forte | ⛈️ |

Para os códigos 0 e 1, o emoji deve considerar `is_day`: sol durante o dia e lua à noite. Os demais códigos usam o emoji da tabela independentemente do período.

---

## 12. Estados da interface

| Estado | Quando ocorre | Conteúdo |
| --- | --- | --- |
| Empty | Abertura do app ou busca vazia | Card central com emoji, título "Consulte o clima de qualquer cidade" e texto de apoio. Campo de busca ativo. |
| Loading | Busca em andamento | Card com spinner, texto "Buscando clima..." e `aria-busy="true"`. Input e botão desabilitados. |
| Success | Ambas as requisições retornam dados válidos | Card com sidebar e área principal preenchidas. |
| Not found | Cidade ausente ou clima inválido | Card com ⚠️ ou 🔍, título "Cidade não encontrada", texto orientando revisar o nome e tentar novamente. |
| Error | Falha de rede, HTTP, timeout ou parse | Card com ⚠️, título "Não foi possível consultar o clima", texto de apoio e botão "Tentar novamente". |

### 12.1 Regras de transição

- Empty → Loading ao submeter query válida.
- Loading → Success, Not found ou Error.
- Success → Loading em nova busca; o resultado anterior é removido imediatamente.
- Not found/Error → Loading ao tentar novamente.
- Busca vazia permanece em Empty e exibe mensagem acessível "Digite o nome de uma cidade".
- O foco permanece no input após o retorno, exceto quando o usuário aciona "Tentar novamente".
- A região de status (`aria-live="polite"`) anuncia o resultado sem mover o foco.

---

## 13. Instruções visuais (UX/UI)

### 13.1 Princípios

- Fundo escuro com um único card branco centralizado: alto contraste e foco no conteúdo.
- Header transparente, sem background, para dar leveza à parte superior.
- Hierarquia clara: sidebar resume a cidade; área principal detalha as métricas.
- Visual limpo, sem excesso de bordas, sombras ou cores.
- Emojis como apoio visual, nunca como única forma de transmitir informação.

### 13.2 Layout desktop

```text
┌──────────────────────────────────────────────────────┐
│                                                      │
│              [ 🔍  Buscar cidade...        (→) ]     │  header transparente
│                                                      │
│          ┌────────────────────────────────┐          │
│          │ ┌──────────────┬─────────────┐ │          │
│          │ │  SIDEBAR     │  PRINCIPAL  │ │          │
│          │ │      🇧🇷      │             │ │          │
│          │ │   18,4 °C    │ ┌─────┬─────┐ │          │
│          │ │ São Paulo/BR │ │Umid.│Apar.│ │          │
│          │ │ quarta-feira │ ├─────┼─────┤ │          │
│          │ │ ☀️ Dia       │ │Chuva│Vento│ │          │
│          │ │ ☁️ Encoberto │ └─────┴─────┘ │          │
│          │ └──────────────┴─────────────┘ │          │
│          └────────────────────────────────┘          │
│                                                      │
│                 Dados: Open-Meteo                    │
└──────────────────────────────────────────────────────┘
```

- O card deve ter largura máxima de **800px**, ser centralizado horizontalmente e ficar dentro de uma div com borda bem arredondada e fundo branco.
- Header e card compartilham o mesmo limite de 800px.
- Espaçamento vertical generoso entre header e card (mínimo 32px).
- Card com `display: grid`, duas colunas: sidebar (~38%) e área principal (~62%).
- Altura mínima do card no estado de sucesso: ~420px.
- A bandeira do país, quando disponível, é um SVG local exibido acima da temperatura na sidebar.

### 13.3 Layout mobile

- Breakpoint principal: **640px**.
- Abaixo de 640px:
  - O card passa para uma coluna.
  - A sidebar fica no topo, com bordas arredondadas superiores herdadas do card.
  - A área principal fica abaixo, com as métricas em grid de 2 colunas.
- Abaixo de 400px:
  - Métricas em 1 coluna.
  - Tipografia da temperatura reduzida proporcionalmente.
- O header mantém o campo de busca com largura fluida e padding lateral de 16px.
- O card ocupa `calc(100% - 32px)` da viewport.

### 13.4 Tokens visuais

| Token | Valor | Uso |
| --- | --- | --- |
| `--bg` | `#23272f` | Fundo da página |
| `--surface` | `#ffffff` | Card principal |
| `--surface-muted` | `#f4f7fb` | Sidebar e cards de métrica |
| `--surface-border` | `#e5eaf1` | Bordas sutis |
| `--text` | `#1b2430` | Texto principal |
| `--text-muted` | `#667085` | Rótulos e texto de apoio |
| `--accent` | `#3b82f6` | Botão de busca e foco |
| `--accent-hover` | `#2563eb` | Hover do botão |
| `--danger` | `#d92d20` | Estado de erro |
| `--radius-card` | `28px` | Card principal |
| `--radius-control` | `999px` | Input e botão |
| `--radius-metric` | `16px` | Cards de métrica |
| `--shadow-card` | `0 24px 60px rgba(0, 0, 0, 0.25)` | Profundidade do card |
| `--font` | `system-ui, -apple-system, "Segoe UI", Roboto, sans-serif` | Tipografia |

### 13.5 Tipografia

| Elemento | Tamanho | Peso |
| --- | --- | --- |
| Temperatura principal | 56–64px | 700 |
| Nome da cidade | 20–22px | 600 |
| Descrição do clima | 16–18px | 500 |
| Rótulo de métrica | 13–14px | 500, caixa alta ou `letter-spacing` leve |
| Valor de métrica | 22–26px | 600 |
| Texto de apoio / data | 14–16px | 400 |

- Usar `line-height` entre 1.3 e 1.5.
- Evitar fontes externas para não adicionar dependência de rede.

### 13.6 Componentes

**Header / busca**

- Sem background; ocupa a largura do container de 800px.
- Formulário em formato pill branco, com sombra suave.
- Ícone de lupa à esquerda (emoji ou SVG inline simples).
- Input sem borda, `font-size: 16px` (evita zoom no iOS).
- Botão circular de acento à direita, com seta ou lupa, `aria-label="Buscar cidade"`.
- Foco do input: `outline` ou `box-shadow` com `--accent`.
- Estado desabilitado: opacidade reduzida e `cursor: not-allowed`.

**Card principal**

- Fundo branco, `border-radius: var(--radius-card)`, `overflow: hidden`, sombra.
- Sem margens internas no container; padding aplicado em cada coluna.
- Divisória vertical sutil entre sidebar e área principal no desktop; horizontal no mobile.

**Sidebar**

- Fundo `--surface-muted` com gradiente sutil para branco, se desejado.
- Conteúdo alinhado à esquerda no desktop; centralizado no mobile é opcional, desde que consistente.
- Bandeira do país em SVG local acima da temperatura, com largura aproximada de 64px no desktop e 56px abaixo de 400px, além de borda sutil.
- Temperatura como maior elemento visual.
- Cidade e país em linha própria.
- Data em `--text-muted`.
- Dia/noite e weather code em linha, com emoji e texto.

**Área principal**

- Grid 2×2 de métricas no desktop.
- Cada métrica em card `--surface-muted`, borda `1px solid --surface-border`, `border-radius: 16px`, padding 20px.
- Rótulo em `--text-muted`, valor em `--text`.
- Vento pode ocupar um card com duas linhas: velocidade e direção.

**Empty state**

- Card branco com mínimo de 360px de altura.
- Emoji grande (48–56px) no topo, título e texto de apoio centralizados.
- Sem botão de ação adicional; o campo de busca é o CTA.

**Loading**

- Spinner CSS com borda e rotação; cor `--accent`.
- Texto "Buscando clima..." abaixo.
- Card mantém altura mínima para evitar salto de layout.
- Animação desativada em `prefers-reduced-motion: reduce`.

**Not found / Error**

- Emoji de aviso, título e texto curto.
- No erro, botão "Tentar novamente" com estilo secundário.
- Não exibir detalhes técnicos da falha para o usuário.

**Rodapé**

- Texto discreto `Dados: Open-Meteo` com link para `https://open-meteo.com/`.
- Cor clara sobre o fundo escuro, com contraste adequado.
- `target="_blank"` e `rel="noopener noreferrer"`.

### 13.7 Microinterações

- Transições de 150–200ms em hover, foco e mudança de estado.
- Hover do botão: escurecer `--accent`.
- Hover dos cards de métrica: opcional, no máximo uma elevação sutil.
- Evitar animações chamativas ou que atrasem a leitura.
- Respeitar `prefers-reduced-motion`.

### 13.8 Responsividade e overflow

- Não deve haver scroll horizontal em nenhuma largura a partir de 320px.
- Nomes de cidade longos devem quebrar linha (`overflow-wrap: anywhere`), sem truncar a informação principal.
- Valores numéricos não devem quebrar no meio.
- O card pode crescer verticalmente conforme o conteúdo.

---

## 14. Critérios de aceite

### 14.1 Funcionais

- [ ] Ao abrir o app, o empty state é exibido e nenhuma requisição é feita.
- [ ] Buscar "São Paulo" exibe temperatura, cidade/país, data, dia/noite, condição, umidade, sensação térmica, chuva e vento.
- [ ] A sidebar exibe a bandeira do país em SVG local acima da temperatura quando houver asset disponível; se não houver, apenas a bandeira é omitida e os demais dados permanecem iguais.
- [ ] Pressionar Enter e clicar no botão produzem o mesmo resultado.
- [ ] Busca com apenas espaços não faz requisição e informa o usuário.
- [ ] Durante a busca, existe apenas um loading.
- [ ] Cidade inexistente exibe "Cidade não encontrada".
- [ ] Cidade válida com resposta de clima inválida exibe "Cidade não encontrada".
- [ ] Falha de rede exibe estado de erro com "Tentar novamente".
- [ ] Uma nova busca durante o loading cancela a anterior e não exibe resultado antigo.
- [ ] O input mantém o texto após erro ou não encontrado.
- [ ] A data corresponde ao fuso da cidade pesquisada.
- [ ] `is_day` 1 exibe "Dia"; `is_day` 0 exibe "Noite".
- [ ] Weather codes conhecidos exibem descrição em português e emoji; desconhecidos exibem fallback.
- [ ] Unidades são exibidas conforme `current_units`.

### 14.2 Visuais

- [ ] Fundo da página é cinza escuro.
- [ ] Header não possui background.
- [ ] Card branco centralizado, com borda bem arredondada e largura máxima de 800px.
- [ ] Sidebar à esquerda no desktop e acima da área principal no mobile.
- [ ] A bandeira do país é exibida como SVG local acima da temperatura quando disponível.
- [ ] Área principal exibe as quatro métricas em grid.
- [ ] Empty, loading, not found e error são visualmente distintos e centralizados.
- [ ] Layout funciona em 320px, 375px, 768px e 1280px sem scroll horizontal.
- [ ] Emojis não são a única forma de transmitir informação.

### 14.3 Acessibilidade

- [ ] Input possui label acessível.
- [ ] Botão de busca possui nome acessível.
- [ ] Estados são anunciados em região `aria-live`.
- [ ] Navegação por teclado funciona em input, botão e "Tentar novamente".
- [ ] Foco visível em todos os controles.
- [ ] Contraste atende AA.

### 14.4 Técnicos

- [ ] `npm run build` conclui sem erros de TypeScript.
- [ ] Nenhum arquivo fora de `src/services/openMeteo.ts` chama os endpoints da Open-Meteo.
- [ ] Funções da API retornam `not_found` para parâmetros ausentes, sem chamar `fetch`.
- [ ] Nenhuma dependência de UI, HTTP ou ícones foi adicionada.
- [ ] Textos da API são renderizados sem `innerHTML` inseguro.

---

## 15. Testes manuais sugeridos

| Cenário | Ação | Resultado esperado |
| --- | --- | --- |
| Abertura | Carregar a página | Empty state; nenhuma chamada de rede para Open-Meteo |
| Busca válida | Buscar "São Paulo" | Sucesso com todos os campos |
| Bandeira | Buscar "São Paulo" | SVG local da bandeira do Brasil exibido acima da temperatura |
| Bandeira indisponível | Forçar `country_code` sem asset local (ex.: `XX`) | Apenas a bandeira é omitida; demais dados inalterados |
| Busca com acento | Buscar "São Paulo" e "Sao Paulo" | Ambas retornam resultado |
| Cidade inexistente | Buscar "Xyzabc123" | Not found |
| Busca vazia | Submeter campo vazio | Empty state + mensagem de orientação |
| Enter | Buscar usando Enter | Mesmo comportamento do botão |
| Loading | Buscar em rede lenta | Um único loading; controles desabilitados |
| Concorrência | Disparar duas buscas rápidas | Apenas o resultado da última aparece |
| Erro de rede | Bloquear requisições no DevTools | Estado de erro + retry |
| Timeout | Simular latência > 10s | Estado de erro |
| Fuso horário | Buscar cidade em outro fuso | Data local da cidade correta |
| Noite | Buscar cidade no período noturno | `🌙 Noite` |
| Código desconhecido | Forçar `weather_code` inexistente | "Condição desconhecida" + 🌡️ |
| Mobile | Testar em 320px e 375px | Sidebar acima, sem scroll horizontal |
| Teclado | Navegar apenas com Tab/Enter | Todos os controles acessíveis |

---

## 16. Decisões e ambiguidades resolvidas

| Tema | Decisão |
| --- | --- |
| Idioma da UI | Português (Brasil), incluindo descrições dos weather codes |
| Estado inicial | Sempre empty state; sem cidade padrão e sem persistência |
| Disparo da busca | Enter e botão visível |
| Cidade não encontrada | Estado dedicado "Cidade não encontrada" |
| Falha de clima após cidade encontrada | Tratada como "Cidade não encontrada", conforme brain dump |
| Falha de infraestrutura | Estado de erro separado, com retry |
| Layout mobile | Sidebar empilhada acima da área principal |
| Bandeira do país | SVG local vendorizado em `public/flags`, exibido acima da temperatura; omitida quando o asset não existir, sem requisições externas |
| Ícones | Emojis nativos, sem dependências |
| Data exibida | Data local da cidade, derivada de `current.time` |
| Persistência | Nenhuma na v1 |
| Forecast estendido | Fora do escopo |

---

## 17. Riscos e observações

| Risco | Impacto | Mitigação |
| --- | --- | --- |
| Limite de requisições da Open-Meteo | Buscas podem falhar em uso intenso | Tratar como erro; evitar chamadas desnecessárias; não buscar ao abrir |
| Cidade ambígua (`count=1`) | Pode resolver para cidade diferente da esperada | Documentado; autocomplete fica para versão futura |
| Timezone inválido na resposta | Data ou forecast incorretos | Validar timezone; se ausente, tratar como not found |
| `precipitation_probability` ausente | Card incompleto | Validação estrita: tratar resposta como not found |
| Nomes longos de cidade | Quebra de layout | `overflow-wrap: anywhere` e teste em mobile |
| Asset de bandeira ausente ou incompleto | Bandeira não aparece | Fallback oculta apenas a bandeira; conjunto vendorizado cobre os códigos suportados |
| Licenciamento dos SVGs | Uso indevido | Usar conjunto MIT e manter o arquivo de licença em `public/flags` |
| Peso dos SVGs locais | Aumento do build | Apenas um SVG é carregado por busca; assets são estáticos |
| Diferença de fuso no navegador | Data deslocada em um dia | Formatar a parte da data em UTC, conforme seção 10.3 |
| Dependência de CDN da API | Indisponibilidade externa | Estado de erro com retry e mensagem clara |

---

## 18. Evoluções futuras (fora da v1)

- Autocomplete com múltiplos resultados.
- Previsão horária e diária.
- Geolocalização do usuário.
- Favoritos e última cidade via `localStorage`.
- Tema claro/escuro.
- Unidades configuráveis (Celsius/Fahrenheit).
- PWA com cache offline.
- Testes automatizados com Vitest e Playwright.
