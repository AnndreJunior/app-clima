# Projeto App Clima

Este projeto vai pegar as cidade e baseado nisso, consultar o clma daquela região. Exibidno as principais informações de clima, temperatura, humidade...

### Aspectos Técnicos

O projeto vai ser feito em Vite + Vanilla + TypeScript

### API utilizada no projeto

Ele vai usar a API Open Meteo com os seguintes endpoints:

- https://geocoding-api.open-meteo.com/v1/search?name={NOME_DA_CIDADE}&count=1&language=pt&format=json (para pegar a latitude/longitude e timezone, baseado no nome da cidade)

Exemplo de resposta

```json
{
  "results": [
    {
      "id": 3448439,
      "name": "São Paulo",
      "latitude": -23.5475,
      "longitude": -46.63611,
      "elevation": 769.0,
      "feature_code": "PPLA",
      "country_code": "BR",
      "admin1_id": 3448433,
      "timezone": "America/Sao_Paulo",
      "population": 12400232,
      "postcodes": ["82010-340", "22640-101"],
      "country_id": 3469034,
      "country": "Brasil",
      "admin1": "São Paulo"
    }
  ],
  "generationtime_ms": 0.123500824
}
```

Informações utilizadas:

- name
- latitude
- longitude
- timezone
- country_code

- https://api.open-meteo.com/v1/forecast?latitude={LATITUDE}&longitude={LONGITUDE}&current=temperature_2m,apparent_temperature,is_day,relative_humidity_2m,wind_speed_10m,wind_direction_10m,precipitation_probability,weather_code&timezone={TIMEZONE} (para pegar as informações de clima)

Exemplo de resposta:

```json
{
  "latitude": -23.514938,
  "longitude": -46.610504,
  "generationtime_ms": 0.22876262664794922,
  "utc_offset_seconds": -10800,
  "timezone": "America/Sao_Paulo",
  "timezone_abbreviation": "GMT-3",
  "elevation": 745.0,
  "current_units": {
    "time": "iso8601",
    "interval": "seconds",
    "temperature_2m": "°C",
    "apparent_temperature": "°C",
    "is_day": "",
    "relative_humidity_2m": "%",
    "wind_speed_10m": "km/h",
    "wind_direction_10m": "°",
    "precipitation_probability": "%",
    "weather_code": "wmo code"
  },
  "current": {
    "time": "2026-10-28T17:45",
    "interval": 900,
    "temperature_2m": 18.4,
    "apparent_temperature": 19.2,
    "is_day": 1,
    "relative_humidity_2m": 86,
    "wind_speed_10m": 8.8,
    "wind_direction_10m": 152,
    "precipitation_probability": 54,
    "weather_code": 3
  }
}
```

Informações utilizadas:

- current (valores reais)
- current_units (respectivas unidades de medida)

Desses valores, as que serão devidamente utilizadas serão:

- temperature_2m
- relative_humidity_2m
- apparent_temperature
- is_day
- wind_speed_10m
- wind_direction_10m
- precipitation_probability

**Informação importante:** teremos um arquivo utilitário com as funções do Open Meteo, evitando que o projeto chame diretamente o endpoint da API

Fluxo de pesquisa para receber o nome da cidade e pegar as informações de clima:

- O usuário digita o nome da cidade
- O projeto pega o nome e usa a API para pegar a latitude, longitude e timezone da cidade
- Após isso, o projeto usa essas informações para fazer a requisição que devolve as informações do clima da região
- Caso não ache as informações da cidade, se comportar como se não tivesse achado nada
- Caso ache as informações da cidade, mas não as de clima, se comportar como se não tivesse achado nada

**Nota:** a busca envolve duas requisições: buscar latitude/longitude/timezone e buscar o clima. Para o usuário é apenas um único loading

As funções do Open Meteo devem verificar se os parâmetros foram informados. Caso contrário, age como se nada tivesse sido encontrado

### Aspectos visuais (UX/UI)

Tem que ter empty state

Teremos uma área superior centralizada que tem apenas o campo de busca da cidade

O projeto terá um sidebar na esquerda com as seguintes informações:

- Temperatura
- Nome da cidade/Código do país
- Dia atual
- Se é dia ou noite (baseado no is_day)
- Weather Code

Na área principal:

- Humidade relativa
- Temperatura aparente
- Probabilidade de pressipitação
- Velocidade/direção do vento

Design geral:

- Projeto terá fundo cinza escuro
- Parte superiro NÃO terá background
- Tanto sidebar quanto área principal ficarão ficarão dentro de uma div com borda bem arredondada, fundo branco, centralizado e largura máxima de 800px

Informações de interpretação do Weather Code:

```json
{
  "0": "Clear sky",
  "1": "Mainly clear",
  "2": "Partly cloudy",
  "3": "Overcast",
  "45": "Fog",
  "48": "Depositing rime fog",
  "51": "Light drizzle",
  "53": "Moderate drizzle",
  "55": "Dense drizzle",
  "56": "Light freezing drizzle",
  "57": "Dense freezing drizzle",
  "61": "Slight rain",
  "63": "Moderate rain",
  "65": "Heavy rain",
  "66": "Light freezing rain",
  "67": "Heavy freezing rain",
  "71": "Slight snowfall",
  "73": "Moderate snowfall",
  "75": "Heavy snowfall",
  "77": "Snow grains",
  "80": "Slight rain showers",
  "81": "Moderate rain showers",
  "82": "Violent rain showers",
  "85": "Slight snow showers",
  "86": "Heavy snow showers",
  "95": "Thunderstorm",
  "96": "Thunderstorm with slight hail",
  "97": "Heavy thunderstorm",
  "99": "Thunderstorm with heavy hail"
}
```
