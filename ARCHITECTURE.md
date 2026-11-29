# Arquitetura do Monitor de Equipamentos & Infraestrutura (IT Ops)

Este projeto possui uma arquitetura simples e modular de aplicação web full stack orientada a eventos (ETAPA 3).

## Domínio
O sistema é especializado no monitoramento de equipamentos e infraestrutura de TI (**Monitor de Equipamentos & Infraestrutura (IT Ops)**), organizando ocorrências e alertas nas categorias: `Hardware`, `Rede`, `Servidor`, `Energia` e `Manutenção Preventiva`.

## Arquitetura em Camadas

### 1. Frontend (`frontend/`)
Construído com HTML, CSS e JavaScript vanilla (sem frameworks externos):
- `index.html`: formulário de registro de demandas com sugestões de categorias, painel de resumo operacional, lista de demandas e seção **Eventos Recebidos**.
- `app.js`: sincroniza simultaneamente `GET /summary`, `GET /demands` e `GET /events` ao carregar a página, clicar no botão **Carregar dados**, cadastrar ou excluir demandas.
- `style.css`: identidade visual discreta voltada para operações de TI (IT Ops).

### 2. Backend (`backend/app/`)
Construído com FastAPI e Python:
- `schemas.py`: modelos Pydantic (`DemandCreate`, `DemandUpdate`, `EventCreate`) para validação de entrada.
- `services.py`: regras de negócio e normalização, incluindo `convert_event_to_demand(event)`, responsável por mapear um evento recebido em uma demanda pronta para persistência.
- `main.py`: exposição dos endpoints REST (`/health`, `/demands`, `/summary`, `/events`, `/event`) e configuração de CORS para o frontend na porta `8080`.

### 3. Banco de Dados (`backend/app/database.py`)
Utiliza `sqlite3` nativo da biblioteca padrão do Python (sem ORM) com `sqlite3.Row`:
- Tabela `demands`: armazena demandas manuais e geradas automaticamente (com seed inicial voltado para IT Ops quando vazio).
- Tabela `events`: armazena os eventos recebidos via `POST /event`, consultados em ordem decrescente (`ORDER BY id DESC`) por `list_events()`.

## Fluxo Orientado a Eventos
```text
Evento (source, type, value, created_at)
   -> POST /event (backend/app/main.py)
   -> Persistência na tabela events (create_event)
   -> Conversão via convert_event_to_demand (backend/app/services.py)
   -> Persistência na tabela demands (create_demand)
   -> Exibição sincronizada no Frontend (GET /events, GET /demands e GET /summary)
```

## Infraestrutura (`docker-compose.yml`)
O ambiente roda localmente com Docker e Docker Compose:
- `backend`: FastAPI + Uvicorn exposto na porta `8000`, com volume persistente `/data`.
- `frontend`: Nginx (`nginx:alpine`) servindo os arquivos estáticos na porta `8080`.
