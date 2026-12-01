# Clima

Aplicação web para consultar as condições climáticas atuais de uma cidade. Informe o nome do local para ver temperatura, umidade, sensação térmica, precipitação e vento.

## Tecnologias

- TypeScript e Vite
- [Open-Meteo Geocoding API](https://open-meteo.com/en/docs/geocoding-api) para localizar cidades
- [Open-Meteo Forecast API](https://open-meteo.com/en/docs) para consultar o clima atual

## Executar localmente

Requisitos: Node.js 22 ou superior e npm.

```bash
npm ci
npm run dev
```

O Vite informa no terminal o endereço local para abrir no navegador.

## Scripts

| Comando | Descrição |
| --- | --- |
| `npm run dev` | Inicia o servidor de desenvolvimento |
| `npm run build` | Verifica os tipos TypeScript e gera a versão de produção em `dist/` |
| `npm run preview` | Serve localmente a versão gerada em `dist/` |

## Publicação

O workflow do GitHub Actions em `.github/workflows/deploy.yml` constrói e publica o site no GitHub Pages a cada atualização do branch `main`. Também é possível iniciar a publicação manualmente pela aba **Actions** do repositório.

Em **Settings → Pages**, selecione **GitHub Actions** como origem da publicação. O site ficará disponível em:

<https://filibill.github.io/Clima/>
