const body = document.getElementById("leads-body");
const statsEl = document.getElementById("stats");
const filter = document.getElementById("filter-priority");
let leads = [];

function cell(text, cls) {
  const td = document.createElement("td");
  if (cls) td.className = cls;
  td.textContent = text;
  return td;
}

function timeAgo(iso) {
  const s = Math.floor((Date.now() - new Date(iso + "Z").getTime()) / 1000);
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
  return `${Math.floor(s / 86400)} d ago`;
}

function renderStats(stats) {
  const items = [
    [stats.total, "Total leads"],
    [stats.high, "High priority"],
    [stats.today, "Last 24 hours"],
    [stats.avg_ms ? `${(stats.avg_ms / 1000).toFixed(1)} s` : "–", "Avg. AI reply time"],
  ];
  statsEl.replaceChildren(...items.map(([v, l]) => {
    const d = document.createElement("div");
    d.className = "stat";
    const s = document.createElement("strong"); s.textContent = v ?? 0;
    const sp = document.createElement("span"); sp.textContent = l;
    d.append(s, sp);
    return d;
  }));
}

function renderTable() {
  const rows = leads.filter((l) => !filter.value || l.priority === filter.value);
  if (!rows.length) {
    body.replaceChildren();
    const tr = document.createElement("tr");
    const td = cell("No leads yet. Try the form on the home page.", "muted");
    td.colSpan = 7;
    tr.append(td);
    body.append(tr);
    return;
  }
  body.replaceChildren(...rows.map((l) => {
    const tr = document.createElement("tr");
    const p = document.createElement("td");
    const tag = document.createElement("span");
    tag.className = `tag p-${l.priority}`;
    tag.textContent = l.priority;
    p.append(tag);
    tr.append(cell(timeAgo(l.created_at)), cell(l.name), cell(l.service), cell(l.budget), cell(l.intent), p, cell(l.summary, "summary"));
    return tr;
  }));
}

async function load() {
  try {
    const res = await fetch("/api/leads");
    if (!res.ok) throw new Error(`Could not load leads (${res.status})`);
    const json = await res.json();
    leads = json.leads;
    renderStats(json.stats);
    renderTable();
  } catch (e) {
    body.replaceChildren();
    const tr = document.createElement("tr");
    const td = cell(e.message, "muted");
    td.colSpan = 7;
    tr.append(td);
    body.append(tr);
  }
}

filter.addEventListener("change", renderTable);
document.getElementById("refresh").addEventListener("click", load);
load();
