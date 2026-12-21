// Creates the table on first use, so no manual migration step is needed.
export async function ensureSchema(db) {
  await db.batch([
    db.prepare(`CREATE TABLE IF NOT EXISTS leads (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      service TEXT,
      budget TEXT,
      message TEXT NOT NULL,
      intent TEXT,
      priority TEXT,
      lead_score INTEGER,
      summary TEXT,
      reply_subject TEXT,
      reply_body TEXT,
      ms INTEGER,
      ip_hash TEXT
    )`),
    db.prepare(`CREATE INDEX IF NOT EXISTS idx_leads_created ON leads(created_at)`),
  ]);
}

export function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
  });
}
