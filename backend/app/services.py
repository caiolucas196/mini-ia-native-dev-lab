from app.database import get_summary, list_demands

EVENT_CATEGORY_MAP = {
    "temperatura": "Hardware",
    "disco": "Hardware",
    "cpu": "Hardware",
    "memoria": "Hardware",
    "memória": "Hardware",
    "hardware": "Hardware",
    "rede": "Rede",
    "latencia": "Rede",
    "latência": "Rede",
    "link_down": "Rede",
    "conectividade": "Rede",
    "servidor": "Servidor",
    "servico": "Servidor",
    "serviço": "Servidor",
    "reinicio": "Servidor",
    "reinício": "Servidor",
    "energia": "Energia",
    "nobreak": "Energia",
    "tensao": "Energia",
    "tensão": "Energia",
    "manutencao": "Manutenção Preventiva",
    "manutenção": "Manutenção Preventiva",
    "preventiva": "Manutenção Preventiva",
}

def normalize_status(status: str) -> str:
    value = status.strip().lower()
    valid_status = ["pendente", "em andamento", "concluída"]
    if value not in valid_status:
        return "pendente"
    return value

def build_summary():
    return get_summary()

def list_all_demands():
    return list_demands()

def map_event_category(event_type: str) -> str:
    normalized = event_type.strip().lower()
    if normalized in EVENT_CATEGORY_MAP:
        return EVENT_CATEGORY_MAP[normalized]
    cleaned = event_type.strip()
    return cleaned.capitalize() if cleaned else "Infraestrutura"

def convert_event_to_demand(event: dict) -> dict:
    """Converte um evento de infraestrutura no payload padrão de demanda."""
    event_type = event["type"].strip()
    source = event["source"].strip()
    value = event["value"].strip()
    return {
        "title": f"Alerta [{event_type}]: {source} ({value})",
        "category": map_event_category(event_type),
        "description": (
            f"Evento automático recebido de {source} | "
            f"Tipo: {event_type} | Valor registrado: {value}"
        ),
        "status": "pendente",
        "owner": "Monitoramento Automático",
        "created_at": event["created_at"],
    }
