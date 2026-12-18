# App Clima

Aplicação web para consultar as condições climáticas atuais de qualquer cidade. O usuário informa o nome da cidade, o app resolve latitude, longitude e timezone via Open-Meteo Geocoding e exibe o clima atual com dados do Open-Meteo Forecast.

## Funcionalidades

- Busca de cidade por nome (Enter ou botão).
- Exibição de temperatura, sensação térmica, umidade, vento, probabilidade de precipitação, condição do céu, dia/noite e data local.
- Estados de empty state, loading, sucesso, cidade não encontrada e erro.
- Layout responsivo com sidebar e área principal.
- Interface em português (pt-BR).

## Acesso online

O projeto está publicado no GitHub Pages:

https://anndrejunior.github.io/app-clima/

## Tecnologias

- [Vite](https://vite.dev/)
- [TypeScript](https://www.typescriptlang.org/)
- HTML e CSS puros (sem framework de UI)
- [Open-Meteo Geocoding API](https://open-meteo.com/en/docs/geocoding-api)
- [Open-Meteo Forecast API](https://open-meteo.com/en/docs)
- GitHub Actions e GitHub Pages para CI/CD

## Executar localmente

Pré-requisitos: [Node.js](https://nodejs.org/) (versão 22 ou superior) e npm.

```bash
# Instalar dependências
npm install

# Iniciar o servidor de desenvolvimento
npm run dev

# Gerar build de produção
npm run build

# Pré-visualizar o build de produção
npm run preview
```

O servidor de desenvolvimento exibe a URL local (normalmente `http://localhost:5173`).

## Deploy

O deploy é feito automaticamente pelo GitHub Actions a cada push na branch `main`. O workflow está em `.github/workflows/deploy.yml` e publica o conteúdo de `dist/` no GitHub Pages.

## Documentação

- [`docs/prd.md`](docs/prd.md) — fonte de verdade para escopo, requisitos e arquitetura.
- [`docs/tasks.md`](docs/tasks.md) — plano de implementação em tarefas.
