const API_URL = "http://localhost:8000";

const INITIAL_DEMANDS = [
  {
    id: 1,
    title: "Verificar superaquecimento no Rack 02",
    category: "Servidor",
    description: "Realizar limpeza interna das ventoinhas e verificar fluxo de ar do servidor principal",
    status: "pendente",
    owner: "Caio",
    created_at: "2026-11-29"
  },
  {
    id: 2,
    title: "Substituir switch do 3º andar",
    category: "Rede",
    description: "Trocar equipamento com portas instáveis por novo switch gigabit gerenciável",
    status: "em andamento",
    owner: "Carlos",
    created_at: "2026-11-29"
  },
  {
    id: 3,
    title: "Testar autonomia dos nobreaks",
    category: "Energia",
    description: "Simular queda de energia no CPD para validar tempo de carga das baterias",
    status: "concluída",
    owner: "Marina",
    created_at: "2026-11-28"
  },
  {
    id: 4,
    title: "Upgrade de memória RAM nas estações",
    category: "Hardware",
    description: "Instalar módulos de 16 GB nas máquinas do laboratório de desenvolvimento",
    status: "pendente",
    owner: "Luciana",
    created_at: "2026-11-30"
  }
];

let localDemands = [...INITIAL_DEMANDS];
let localEvents = [];
let seededOnce = false;

function normalizeStatus(status) {
  const s = (status || "").toLowerCase().trim();
  if (s.includes("andamento")) return "em andamento";
  if (s.includes("conclu")) return "concluída";
  return "pendente";
}

function renderSummary(demands) {
  const total = demands.length;
  const pending = demands.filter(d => normalizeStatus(d.status) === "pendente").length;
  const inProgress = demands.filter(d => normalizeStatus(d.status) === "em andamento").length;
  const done = demands.filter(d => normalizeStatus(d.status) === "concluída").length;

  document.getElementById("summary-box").innerHTML =
    `<strong>Total:</strong> ${total} | <strong>Pendentes:</strong> ${pending} | <strong>Em andamento:</strong> ${inProgress} | <strong>Concluídas:</strong> ${done}`;
}

function renderDemands(demands) {
  const list = document.getElementById("demands-list");
  const statusBox = document.getElementById("demands-status");
  list.innerHTML = "";

  statusBox.textContent = `Foram carregadas ${demands.length} demandas.`;

  demands.forEach(d => {
    const isAuto = (d.owner || "").toLowerCase().includes("autom") || (d.title || "").toLowerCase().includes("alerta") || (d.title || "").toLowerCase().includes("evento");
    const li = document.createElement("li");
    li.className = `item-card ${isAuto ? "auto-demand" : ""}`;
    li.innerHTML = `
      <div class="item-title">
        <strong>${d.title}</strong> (${d.category}) - <em>${d.status}</em>
        ${isAuto ? '<span class="tag-auto">GERADA POR EVENTO</span>' : ''}
      </div>
      <div class="item-desc">${d.description}</div>
      <div class="item-meta">Responsável: ${d.owner || "Monitoramento"} | Data: ${d.created_at}</div>
      <button type="button" class="btn-danger" onclick="deleteDemand(${d.id})">Excluir</button>
    `;
    list.appendChild(li);
  });
}

function renderEvents(events) {
  const list = document.getElementById("events-list");
  const statusBox = document.getElementById("events-status");
  list.innerHTML = "";

  if (!events || events.length === 0) {
    statusBox.textContent = "Nenhum evento recebido ainda. Envie um evento via POST /event no Swagger (localhost:8000/docs).";
    return;
  }

  statusBox.textContent = `Foram carregados ${events.length} evento(s) recebido(s).`;

  events.forEach(ev => {
    const li = document.createElement("li");
    li.className = "item-card event-card";
    li.innerHTML = `
      <div class="item-title"><strong>Origem (source):</strong> ${ev.source}</div>
      <div class="item-desc"><strong>Tipo:</strong> ${ev.type} | <strong>Valor:</strong> ${ev.value}</div>
      <div class="item-meta">Registrado em: ${ev.created_at}</div>
    `;
    list.appendChild(li);
  });
}

async function seedBackendIfEmpty() {
  if (seededOnce) return;
  seededOnce = true;
  for (const item of INITIAL_DEMANDS) {
    const { id, ...payload } = item;
    try {
      await fetch(`${API_URL}/demands`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
    } catch (_) {}
  }
}

async function fetchAllData() {
  try {
    const resDemands = await fetch(`${API_URL}/demands`);
    if (resDemands.ok) {
      const data = await resDemands.json();
      const list = Array.isArray(data) ? data : (data.demands || []);
      if (list.length === 0 && !seededOnce) {
        await seedBackendIfEmpty();
        const retry = await fetch(`${API_URL}/demands`);
        const retryData = await retry.json();
        localDemands = Array.isArray(retryData) ? retryData : (retryData.demands || localDemands);
      } else {
        localDemands = list;
      }
    }
  } catch (err) {
    console.warn("Usando demandas locais de fallback:", err);
  }

  try {
    const resEvents = await fetch(`${API_URL}/events`);
    if (resEvents.ok) {
      const evData = await resEvents.json();
      localEvents = Array.isArray(evData) ? evData : (evData.events || []);
    }
  } catch (err) {
    console.warn("Endpoint /events indisponível:", err);
  }

  renderSummary(localDemands);
  renderDemands(localDemands);
  renderEvents(localEvents);
}

async function deleteDemand(id) {
  try {
    await fetch(`${API_URL}/demands/${id}`, { method: "DELETE" });
  } catch (_) {}
  localDemands = localDemands.filter(d => d.id !== id);
  await fetchAllData();
}

document.getElementById("demand-form").addEventListener("submit", async (e) => {
  e.preventDefault();

  const payload = {
    title: document.getElementById("title").value.trim(),
    category: document.getElementById("category").value,
    description: document.getElementById("description").value.trim(),
    status: document.getElementById("status").value,
    owner: document.getElementById("owner").value.trim(),
    created_at: document.getElementById("created_at").value
  };

  try {
    const res = await fetch(`${API_URL}/demands`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    if (!res.ok) throw new Error("Erro ao salvar na API");
  } catch (err) {
    localDemands.push({ id: Date.now(), ...payload });
  }

  e.target.reset();
  document.getElementById("created_at").value = "2026-11-29";
  await fetchAllData();
});

document.getElementById("load-btn").addEventListener("click", fetchAllData);

document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("created_at").value = "2026-11-29";
  fetchAllData();
});
