# 🏍️ DV Motos - Sistema de Gestão

**🇧🇷 [Português](#-dv-motos---sistema-de-gestão) | 🇺🇸 [English](#-dv-motos---management-system)**

[![CI](https://github.com/caiocarvalhocl/dvmotos/actions/workflows/ci.yml/badge.svg)](https://github.com/caiocarvalhocl/dvmotos/actions/workflows/ci.yml)
[![Security](https://github.com/caiocarvalhocl/dvmotos/actions/workflows/security.yml/badge.svg)](https://github.com/caiocarvalhocl/dvmotos/actions/workflows/security.yml)
[![Monitor](https://github.com/caiocarvalhocl/dvmotos/actions/workflows/monitor.yml/badge.svg)](https://github.com/caiocarvalhocl/dvmotos/actions/workflows/monitor.yml)

Sistema de gestão para oficina mecânica de motocicletas.

Demo: https://caiocarvalhocl.github.io/dvmotos/ (login na própria tela)

## 📸 Screenshots

<table>
  <tr>
    <td><img src="docs/screenshots/login.png" alt="Tela de login" width="420"/><br/><sub>Login</sub></td>
    <td><img src="docs/screenshots/dashboard.png" alt="Dashboard" width="420"/><br/><sub>Dashboard</sub></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/service-orders-list.png" alt="Listagem de Ordens de Serviço" width="420"/><br/><sub>Ordens de Serviço</sub></td>
    <td><img src="docs/screenshots/service-order-form.png" alt="Formulário de nova Ordem de Serviço" width="420"/><br/><sub>Nova OS</sub></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/vehicle-form-validation.png" alt="Validação de placa no cadastro de veículo" width="420"/><br/><sub>Cadastro de veículo (validação de placa)</sub></td>
    <td><img src="docs/screenshots/dashboard-dark.png" alt="Dashboard no tema escuro" width="420"/><br/><sub>Tema escuro</sub></td>
  </tr>
</table>

Créditos das fotos: [docs/CREDITOS-IMAGENS.md](docs/CREDITOS-IMAGENS.md).

## 📋 Funcionalidades do MVP

- ✅ Autenticação com JWT
- ✅ Cadastro de Clientes
- ✅ Cadastro de Veículos
- ✅ Produtos e categorias
- ✅ Controle de Estoque
- ✅ Ordens de Serviço
- ✅ Dashboard

## 🛠️ Stack Tecnológica

### Frontend
- Angular 17 (Standalone Components)
- PrimeNG 17
- PrimeFlex
- TypeScript

### Backend
Em [dvmotos-api](https://github.com/caiocarvalhocl/dvmotos-api): Java 21, Spring Boot 3.2, Spring Security + JWT, Spring Data JPA, PostgreSQL 16, Flyway e Swagger/OpenAPI.

## 🚀 Como Executar

### Pré-requisitos

- Node.js 20+ (versão em `.nvmrc`)
- Para usar a API real: o repositório [dvmotos-api](https://github.com/caiocarvalhocl/dvmotos-api) e Docker (ou JDK 21 e Maven)

### Opção 1: Demo, sem backend

Abra https://caiocarvalhocl.github.io/dvmotos/. O build de demo responde todas as chamadas com uma API em memória.

### Opção 2: Frontend com a API real

```bash
git clone https://github.com/caiocarvalhocl/dvmotos-api
cd dvmotos-api
cp .env.example .env
docker compose up -d --build

cd ../dvmotos
npm install
npm start
```

Frontend em http://localhost:4200 (o `npm start` repassa `/api` para `localhost:8080` por `proxy.conf.json`), API em http://localhost:8080/api e Swagger em http://localhost:8080/api/swagger-ui.html.

### Opção 3: Frontend em container

```bash
docker compose up -d --build
```

Serve o frontend em http://localhost:4200. O nginx do container repassa `/api` para a API, e o endereço dela vem de `API_UPSTREAM` (padrão `http://host.docker.internal:8080`, a API rodando na mesma máquina). Para outro endereço:

```bash
API_UPSTREAM=http://192.168.0.10:8080 docker compose up -d --build
```

Outros computadores da rede acessam o frontend por `http://<ip-do-servidor>:4200`; não precisam alcançar a API.

## 🔐 Credenciais Padrão

O usuário administrador inicial é criado pelo dvmotos-api a partir de `ADMIN_EMAIL` e `ADMIN_PASSWORD` no `.env` da API.

## 🧪 Testes E2E (Cypress)

Cobre o ciclo de vida completo de uma Ordem de Serviço: login, seleção de
cliente/veículo (incluindo o carregamento do dropdown de veículo após
selecionar o cliente), adição de itens de serviço e peça, conferência do
total, transição de status (aberta → em andamento → concluída) e o fluxo de
cancelamento com diálogo de confirmação.

O teste roda contra um backend real via API/HTTP — **nunca contra o banco de
desenvolvimento**. Suba um backend isolado com H2 em memória (schema recriado
do zero a cada início, sem afetar o Postgres de dev) em um terminal:

```bash
cd dvmotos-api
mvn spring-boot:run -Dspring-boot.run.useTestClasspath=true
```

(clone de [dvmotos-api](https://github.com/caiocarvalhocl/dvmotos-api)) com estas variáveis de ambiente exportadas antes do comando (`export VAR=valor`
no bash, ou `$env:VAR="valor"` no PowerShell):

```
SPRING_DATASOURCE_URL=jdbc:h2:mem:e2edb;DB_CLOSE_DELAY=-1;DB_CLOSE_ON_EXIT=FALSE
SPRING_DATASOURCE_DRIVER_CLASS_NAME=org.h2.Driver
SPRING_DATASOURCE_USERNAME=sa
SPRING_DATASOURCE_PASSWORD=
SPRING_JPA_HIBERNATE_DDL_AUTO=create-drop
SPRING_JPA_PROPERTIES_HIBERNATE_DIALECT=org.hibernate.dialect.H2Dialect
SPRING_FLYWAY_ENABLED=false
JWT_SECRET=<saída de: openssl rand -base64 48>
ADMIN_EMAIL=test@test.com
ADMIN_PASSWORD=test123
```

`-Dspring-boot.run.useTestClasspath=true` é necessário para o driver do H2
(dependência `test`-scope) ficar disponível em runtime.

Em outro terminal, suba o frontend normalmente (`npm start` na raiz
do repositório, servindo em `http://localhost:4200`) e então rode a suíte:

```bash
npm run e2e        # headless (roda localmente; não faz parte do pipeline)
npm run e2e:open   # interativo, com o Test Runner do Cypress
```

Os dados de cliente/veículo usados pelo teste são criados via API com um
sufixo único (timestamp) a cada execução, então a suíte é repetível contra o
mesmo banco H2 aquecido sem precisar de limpeza manual — reiniciar o backend
já reseta tudo, já que o H2 é em memória.

## 📁 Estrutura do Projeto

```
dvmotos/
├── src/app/
│   ├── core/                # Serviços, guards, interceptors
│   ├── shared/              # Componentes compartilhados
│   ├── features/            # Módulos de funcionalidades
│   └── layout/              # Layout principal
├── cypress/                 # E2E
├── docs/                    # TESTES.md, screenshots
└── docker-compose.yml       # Frontend em container
```

A API (controllers, serviços, entidades, migrations Flyway, endpoints e variáveis de ambiente) está documentada no [dvmotos-api](https://github.com/caiocarvalhocl/dvmotos-api).

## ⚙️ CI/CD

- `ci.yml`: em PRs e na `main`, roda lint, testes com cobertura mínima (`karma.conf.js`), build, `npm audit`, CodeQL, gitleaks, revisão de dependências e build da imagem Docker. Na `main`, publica a imagem no GHCR e faz o deploy da demo no GitHub Pages.
- `monitor.yml`: verifica a demo a cada 30 minutos e abre uma issue com o rótulo `outage` se ela não responder.
- O `npm audit` aponta vulnerabilidades altas no Angular 17, corrigidas só em uma versão major. O pipeline falha apenas em severidade crítica.

## 🤝 Contribuição

1. Fork o projeto
2. Crie uma branch (`git checkout -b feature/nova-funcionalidade`)
3. Commit suas mudanças (`git commit -m 'Adiciona nova funcionalidade'`)
4. Push para a branch (`git push origin feature/nova-funcionalidade`)
5. Abra um Pull Request

---

# 🏍️ DV Motos - Management System

**🇧🇷 [Português](#-dv-motos---sistema-de-gestão) | 🇺🇸 [English](#-dv-motos---management-system)**

Management system for a motorcycle repair shop.

Demo: https://caiocarvalhocl.github.io/dvmotos/ (credentials on the login screen)

## 📸 Screenshots

<table>
  <tr>
    <td><img src="docs/screenshots/login.png" alt="Login screen" width="420"/><br/><sub>Login</sub></td>
    <td><img src="docs/screenshots/dashboard.png" alt="Dashboard" width="420"/><br/><sub>Dashboard</sub></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/service-orders-list.png" alt="Service order list" width="420"/><br/><sub>Service Orders</sub></td>
    <td><img src="docs/screenshots/service-order-form.png" alt="New service order form" width="420"/><br/><sub>New Service Order</sub></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/vehicle-form-validation.png" alt="License plate validation on vehicle registration" width="420"/><br/><sub>Vehicle registration (plate validation)</sub></td>
    <td><img src="docs/screenshots/dashboard-dark.png" alt="Dashboard in dark mode" width="420"/><br/><sub>Dark mode</sub></td>
  </tr>
</table>

Photo credits: [docs/CREDITOS-IMAGENS.md](docs/CREDITOS-IMAGENS.md).

## 📋 MVP Features

- ✅ JWT Authentication
- ✅ Client registration
- ✅ Vehicle registration
- ✅ Products and categories
- ✅ Stock control
- ✅ Service orders
- ✅ Dashboard

## 🛠️ Tech Stack

### Frontend
- Angular 17 (Standalone Components)
- PrimeNG 17
- PrimeFlex
- TypeScript

### Backend
In [dvmotos-api](https://github.com/caiocarvalhocl/dvmotos-api): Java 21, Spring Boot 3.2, Spring Security + JWT, Spring Data JPA, PostgreSQL 16, Flyway and Swagger/OpenAPI.

## 🚀 Getting Started

### Prerequisites

- Node.js 20+ (version in `.nvmrc`)
- To use the real API: the [dvmotos-api](https://github.com/caiocarvalhocl/dvmotos-api) repository and Docker (or JDK 21 and Maven)

### Option 1: Demo, no backend

Open https://caiocarvalhocl.github.io/dvmotos/. The demo build answers every call with an in-memory API.

### Option 2: Frontend with the real API

```bash
git clone https://github.com/caiocarvalhocl/dvmotos-api
cd dvmotos-api
cp .env.example .env
docker compose up -d --build

cd ../dvmotos
npm install
npm start
```

Frontend at http://localhost:4200 (`npm start` forwards `/api` to `localhost:8080` through `proxy.conf.json`), API at http://localhost:8080/api and Swagger at http://localhost:8080/api/swagger-ui.html.

### Option 3: Frontend in a container

```bash
docker compose up -d --build
```

Serves the frontend at http://localhost:4200. The container's nginx forwards `/api` to the API, and its address comes from `API_UPSTREAM` (default `http://host.docker.internal:8080`, the API running on the same machine). For another address:

```bash
API_UPSTREAM=http://192.168.0.10:8080 docker compose up -d --build
```

Other computers on the network open the frontend at `http://<server-ip>:4200`; they do not need to reach the API.

## 🔐 Default Credentials

The initial admin user is created by dvmotos-api from `ADMIN_EMAIL` and `ADMIN_PASSWORD` in the API's `.env`.

## 🧪 E2E Tests (Cypress)

Covers the full lifecycle of a Service Order: login, client/vehicle selection
(including the vehicle dropdown loading after selecting a client), adding
service and part items, checking the total, status transitions (open → in
progress → completed), and the cancellation flow with a confirmation dialog.

The test runs against a real backend over HTTP — **never against the
development database**. Spin up an isolated backend with an in-memory H2
database (schema recreated from scratch on every start, without touching the
dev Postgres) in one terminal:

```bash
cd dvmotos-api
mvn spring-boot:run -Dspring-boot.run.useTestClasspath=true
```

(a clone of [dvmotos-api](https://github.com/caiocarvalhocl/dvmotos-api))

with these environment variables exported before the command (`export
VAR=value` in bash, or `$env:VAR="value"` in PowerShell):

```
SPRING_DATASOURCE_URL=jdbc:h2:mem:e2edb;DB_CLOSE_DELAY=-1;DB_CLOSE_ON_EXIT=FALSE
SPRING_DATASOURCE_DRIVER_CLASS_NAME=org.h2.Driver
SPRING_DATASOURCE_USERNAME=sa
SPRING_DATASOURCE_PASSWORD=
SPRING_JPA_HIBERNATE_DDL_AUTO=create-drop
SPRING_JPA_PROPERTIES_HIBERNATE_DIALECT=org.hibernate.dialect.H2Dialect
SPRING_FLYWAY_ENABLED=false
JWT_SECRET=<output of: openssl rand -base64 48>
ADMIN_EMAIL=test@test.com
ADMIN_PASSWORD=test123
```

`-Dspring-boot.run.useTestClasspath=true` is required so the H2 driver
(a `test`-scoped dependency) is available at runtime.

In another terminal, start the frontend normally (`npm start` at the
repository root, serving at `http://localhost:4200`) and then run the suite:

```bash
npm run e2e        # headless (runs locally; not part of the pipeline)
npm run e2e:open   # interactive, with the Cypress Test Runner
```

The client/vehicle data used by the test is created via the API with a
unique suffix (timestamp) on every run, so the suite is repeatable against
the same warm H2 database without manual cleanup — restarting the backend
already resets everything, since H2 is in-memory.

## 📁 Project Structure

```
dvmotos/
├── src/app/
│   ├── core/                # Services, guards, interceptors
│   ├── shared/              # Shared components
│   ├── features/            # Feature modules
│   └── layout/              # Main layout
├── cypress/                 # E2E
├── docs/                    # TESTES.md, screenshots
└── docker-compose.yml       # Frontend in a container
```

The API (controllers, services, entities, Flyway migrations, endpoints and environment variables) is documented in [dvmotos-api](https://github.com/caiocarvalhocl/dvmotos-api).

## ⚙️ CI/CD

- `ci.yml`: on PRs and on `main`, runs lint, tests with minimum coverage (`karma.conf.js`), build, `npm audit`, CodeQL, gitleaks, dependency review and the Docker image build. On `main`, it pushes the image to GHCR and deploys the demo to GitHub Pages.
- `monitor.yml`: checks the demo every 30 minutes and opens an issue labeled `outage` if it does not respond.
- `npm audit` reports high severity vulnerabilities in Angular 17 that are only fixed in a newer major. The pipeline fails on critical severity only.

## 🤝 Contributing

1. Fork the project
2. Create a branch (`git checkout -b feature/new-feature`)
3. Commit your changes (`git commit -m 'Add new feature'`)
4. Push to the branch (`git push origin feature/new-feature`)
5. Open a Pull Request
