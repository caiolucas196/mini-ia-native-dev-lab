# Monitor de Equipamentos & Infraestrutura (IT Ops)

## Objetivo
Sistema full stack educacional desenvolvido para a **ETAPA 3 - Sistema Orientado a Eventos** da disciplina Projeto de Extensão em Software Full Stack.

O sistema é especializado no domínio **Monitor de Equipamentos & Infraestrutura (IT Ops)** e trabalha com as categorias padrão:
- `Hardware`
- `Rede`
- `Servidor`
- `Energia`
- `Manutenção Preventiva`

## Funcionalidades
- Cadastrar demandas de infraestrutura manualmente
- Listar e excluir demandas
- Exibir resumo operacional por status (`total`, `pending`, `in_progress`, `done`)
- Receber eventos de monitoramento via `POST /event`
- Converter eventos automaticamente em demandas na camada de serviço (`convert_event_to_demand`)
- Listar eventos recebidos na seção **Eventos Recebidos** do painel

## Fluxo Orientado a Eventos
1. Um equipamento ou serviço envia um evento para `POST /event`.
2. A API valida o payload (`EventCreate`) e persiste o evento na tabela `events` (`create_event`).
3. A função `convert_event_to_demand` transforma o evento em uma demanda estruturada para o domínio IT Ops.
4. A demanda gerada é salva na tabela `demands` (`create_demand`).
5. O frontend sincroniza `/summary`, `/demands` e `/events`, exibindo o evento recebido e a demanda criada automaticamente.

## Tecnologias
- FastAPI
- SQLite (`sqlite3` nativo sem ORM)
- HTML, CSS e JavaScript vanilla
- Docker e Docker Compose
- Git

## Como executar
```bash
docker compose up --build
```

## Endereços
- **Frontend:** http://localhost:8080
- **API de Demandas:** http://localhost:8000/demands
- **API de Eventos:** http://localhost:8000/events
- **Resumo:** http://localhost:8000/summary
- **Healthcheck:** http://localhost:8000/health
- **Documentação Swagger (Docs):** http://localhost:8000/docs

## Endpoints da API
- `GET /health`: verifica se a API está ativa
- `GET /demands`: lista todas as demandas cadastradas
- `POST /demands`: cadastra uma nova demanda
- `PUT /demands/{demand_id}`: atualiza uma demanda existente
- `DELETE /demands/{demand_id}`: remove uma demanda
- `GET /summary`: retorna o resumo quantitativo das demandas por status
- `GET /events`: lista os eventos registrados do mais recente para o mais antigo
- `POST /event`: registra um evento e gera automaticamente uma demanda correspondente

### Exemplo de envio para `POST /event`
```bash
curl -X POST http://localhost:8000/event \
  -H "Content-Type: application/json" \
  -d '{
    "source": "Servidor Rack B2",
    "type": "temperatura",
    "value": "82°C",
    "created_at": "2026-11-29"
  }'
```
