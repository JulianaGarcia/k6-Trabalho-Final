# Teste de Performance com K6 – E-commerce Performance Lab API

Projeto de teste de carga com [K6](https://grafana.com/docs/k6/) para a API
[ecommerce_performance_lab_api](https://github.com/tiagotaq/ecommerce_performance_lab_api).
Os endpoints, payloads e regras de autenticação foram extraídos do Swagger da própria API
(`docs/openapi.json`, também disponível em `http://localhost:3000/api-docs/openapi.json`).

## Pré-requisitos

- [K6](https://grafana.com/docs/k6/latest/set-up/install-k6/) 0.49+ (necessário para o web dashboard)
- Node.js 18+ (apenas para subir a API)

## Como executar

```bash
# 1) Suba a API (em outro terminal, na pasta da API)
npm install && npm start            # http://localhost:3000

# 2) Smoke test (1 usuário, 1 iteração, todos os checks devem passar)
k6 run tests/smoke.test.js

# 3) Teste de carga completo (modelo fechado e depois modelo aberto, ~5 min)
#    + web dashboard exportado para reports/dashboard.html
K6_WEB_DASHBOARD=true K6_WEB_DASHBOARD_EXPORT=reports/dashboard.html k6 run tests/ecommerce.test.js
```

No Windows (PowerShell):

```powershell
$env:K6_WEB_DASHBOARD="true"; $env:K6_WEB_DASHBOARD_EXPORT="reports/dashboard.html"; k6 run tests/ecommerce.test.js
```

Durante a execução o dashboard também fica disponível em `http://localhost:5665`.

### Variáveis de ambiente

| Variável | Padrão | Descrição |
|---|---|---|
| `BASE_URL` | `http://localhost:3000` | URL da API |
| `SCENARIO` | `all` | `all` (fechado e depois aberto), `closed` ou `open` |
| `PEAK_VUS` | `100` | Modelo fechado: VUs no pico |
| `PEAK_RATE` | `15` | Modelo aberto: iterações/s no pico |
| `TIME_SCALE` | `1` | Multiplicador de duração das etapas (`0.2` = execução rápida) |
| `THINK_MIN` / `THINK_MAX` | `1` / `3` | Think time (s) da jornada do modelo fechado |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | `admin@ecommerce.local` / `123456` | Credenciais usadas no `setup` |
| `SLO_AVG_MS` / `SLO_ERROR_RATE` | `400` / `0.01` | Limites do SLO usados nos thresholds |

Exemplos:

```bash
k6 run -e SCENARIO=open -e PEAK_RATE=20 tests/ecommerce.test.js
k6 run -e TIME_SCALE=0.2 tests/ecommerce.test.js           # versão rápida
k6 run -e BASE_URL=http://192.168.0.10:3000 tests/ecommerce.test.js
```

> **Atenção:** os thresholds são propositalmente rígidos (SLO do enunciado). Como a API tem endpoints
> lentos/instáveis por design, o K6 termina com *thresholds crossed* (exit code 99). Isso é o resultado
> esperado e é a evidência do bônus.

## Estrutura

```
├── data/
│   ├── users.json            # massa de dados: usuários já existentes na API (login)
│   └── search-terms.json     # massa de dados: termos, categorias e faixas de preço
├── docs/openapi.json         # Swagger da API
├── src/
│   ├── config/               # env.js, scenarios.js, thresholds.js
│   ├── helpers/              # http, data (SharedArray), generators, metrics, random/think, setup
│   ├── requests/             # 1 função por endpoint (request + checks): auth, catalog, cart, orders
│   └── flows/                # jornadas de usuário: customerJourney (fechado) e checkout (aberto)
├── tests/
│   ├── ecommerce.test.js     # teste de carga principal
│   └── smoke.test.js         # validação rápida
└── reports/                  # dashboard HTML gerado
```

## Onde cada conceito foi aplicado

| # | Conceito | Onde | Explicação |
|---|---|---|---|
| 1 | **Rampup e Rampdown (stages)** | `src/config/scenarios.js` linhas 17–22 (fechado) e 37–42 (aberto) | Cada cenário sobe gradualmente (20%/30% → 60%/70% → 100%) e termina com um stage com `target: 0` (rampdown). |
| 2 | **Think Time (sleep)** | `src/helpers/random.js` (função `think`, linha 8–10); usada em `src/flows/customerJourney.js` (linhas 20, 27, 34, 37, 47) e `src/flows/checkout.js` (19, 25) | `think()` faz `sleep()` com duração aleatória entre um mínimo e um máximo, simulando o usuário lendo/decidindo entre ações. |
| 3 | **Checks** | Todos os arquivos de `src/requests/*.js` | Cada request valida status HTTP e conteúdo da resposta (ex.: token JWT retornado em `auth.js`, id do produto em `catalog.js`, status `PENDING` do pedido em `orders.js`). |
| 4 | **Thresholds** | `src/config/thresholds.js` (usado em `tests/ecommerce.test.js`) | SLO global (`http_req_duration avg<400`, `http_req_failed rate<0.01`), `checks`, métricas customizadas e **um threshold por endpoint** (linhas 24–27) via tag `endpoint`. |
| 5 | **Geração dinâmica de dados únicos** | `src/helpers/generators.js` (`uniqueId`, `generateUser`, `generateProduct`); uso em `src/flows/customerJourney.js` (linhas 12 e 45) | E-mail/nome combinam id do VU, nº da iteração, timestamp e valor aleatório, então nunca se repetem (a API retorna 409 para e-mail duplicado). Também gera produtos únicos. |
| 6 | **Reaproveitamento de dados de outra request** | `src/requests/auth.js` (`login` retorna o token); `src/flows/customerJourney.js` (token nas linhas 17–36; `id` do produto vindo da listagem nas linhas 28–35); `src/flows/checkout.js` (token e `id` do pedido criado, linhas 14–26) | O token do login é enviado em `Authorization: Bearer`, o `id` de um produto retornado por `/products` é usado em `/products/:id`, `/cart/items`, e o `id` do pedido criado é usado em `GET /orders/:id`. |
| 7 | **Variáveis de ambiente** | `src/config/env.js` (todo o arquivo) | `BASE_URL`, `SCENARIO`, `PEAK_VUS`, `PEAK_RATE`, `TIME_SCALE`, think time, credenciais e SLO via `__ENV` com valores padrão (tabela acima). |
| 8 | **Data Driven Test (SharedArray)** | `src/helpers/data.js` (linhas 4–7); uso em `src/flows/checkout.js` (linha 13, usuários) e `src/flows/customerJourney.js` (linha 21, termos/categorias/preços) | `data/users.json` e `data/search-terms.json` são carregados uma única vez em `SharedArray` e compartilhados entre os VUs. |
| 9 | **Função `setup`** | `tests/ecommerce.test.js` (linhas 13–15) → `src/helpers/setup.js` | Executa uma vez: valida `GET /status` (aborta o teste se a API estiver fora), autentica o admin, busca os ids de categorias e o total de produtos. O retorno (`adminToken`, `categoryIds`, `productTotal`) é recebido por todos os cenários. |
| 10 | **Métricas customizadas** | `src/helpers/metrics.js` (linhas 4–10); alimentadas em `src/requests/auth.js` e `orders.js` | `Trend`: `login_duration`, `order_creation_duration`; `Counter`: `users_registered`, `products_created`, `orders_created`, `app_errors_503`; `Rate`: `order_success_rate`. Duas delas têm threshold. |
| 11 | **Modelo fechado (VUs)** | `src/config/scenarios.js` linhas 13–23 (cenário `closed_customer_journey`) | Executor `ramping-vus`: a carga é controlada pela quantidade de usuários virtuais. Se a API desacelera, o throughput cai. |
| 12 | **Modelo aberto (throughput)** | `src/config/scenarios.js` linhas 30–44 (cenário `open_checkout`) | Executor `ramping-arrival-rate`: a carga é controlada por iterações/s, independente do tempo de resposta. Se a API desacelera, VUs se acumulam (até `maxVUs`). |
| 13 | **Modularização** | Estrutura `src/` + `tests/` | `config` (configuração), `helpers` (utilitários), `requests` (um módulo por domínio da API), `flows` (jornadas) e `tests` (entrypoints). Os testes só orquestram; nada é duplicado. |

### Observações de desenho

- **Cenários**: o fechado (`closed_customer_journey`: cadastro → login → navegação → busca → carrinho → criação de produto) roda de 0 a 3 min; o aberto (`open_checkout`: login → carrinho → pedido → consulta de pedidos) começa em seguida (`startTime`), para que um não influencie as métricas do outro.
- **Erros contabilizados**: apenas status 2xx/3xx são sucesso em `http_req_failed` (`responseCallback` em `src/helpers/http.js`). O teste não envia requisições inválidas de propósito, então todo erro registrado é erro da aplicação.
- **Tags**: toda request recebe `endpoint` (e `name`), o que permite métricas, thresholds e gráficos por endpoint.

## Bônus – endpoints fora do SLO

SLO: latência média ≤ 400 ms e taxa de erro ≤ 1%. Os thresholds por endpoint (`src/config/thresholds.js`) indicam, no final da execução, exatamente quais endpoints violaram o SLO (linhas marcadas com ✗ no resumo do terminal e aba de thresholds/gráficos no dashboard).

Resultado observado na execução com os parâmetros padrão (valores variam com a máquina):

| Endpoint | Problema | Observado |
|---|---|---|
| `POST /orders` | Taxa de erro (HTTP 503) | ~89% de erros |
| `GET /orders` | Taxa de erro (HTTP 503) | ~14% de erros |
| `GET /products` | Latência | média ~485 ms (p95 ~816 ms) |
| `GET /search/products` | Latência | média ~1,02 s (p95 ~2 s) |

> Substitua os valores acima pelos da **sua** execução e anexe prints do terminal/dashboard no documento de evidências.
