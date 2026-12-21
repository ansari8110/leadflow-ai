import { ensureSchema, json } from "../../lib/db.js";

function maskEmail(email) {
  const [user, domain] = String(email).split("@");
  if (!domain) return "hidden";
  return `${user.slice(0, 1)}***@${domain}`;
}

export async function onRequestGet({ env }) {
  if (!env.DB) return json({ error: "Database is not connected yet." }, 503);
  await ensureSchema(env.DB);

  const { results } = await env.DB.prepare(
    `SELECT id, created_at, name, email, service, budget, intent, priority, lead_score, summary
     FROM leads ORDER BY id DESC LIMIT 50`
  ).all();

  const stats = await env.DB.prepare(
    `SELECT COUNT(*) AS total,
            SUM(CASE WHEN priority = 'High' THEN 1 ELSE 0 END) AS high,
            SUM(CASE WHEN created_at > datetime('now', '-1 day') THEN 1 ELSE 0 END) AS today,
            CAST(AVG(ms) AS INTEGER) AS avg_ms
     FROM leads`
  ).first();

  return json({
    leads: results.map((l) => ({ ...l, email: maskEmail(l.email), name: l.name.split(" ")[0] })),
    stats: { total: stats.total || 0, high: stats.high || 0, today: stats.today || 0, avg_ms: stats.avg_ms || 0 },
  });
}
