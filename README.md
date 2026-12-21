# ⚡ LeadFlow AI – instant AI replies to website leads

An AI lead automation that a small business can drop onto its website. When a customer sends an enquiry, it:

1. **Classifies** the lead with AI (intent, priority, lead score 0–100)
2. **Writes a personal reply email** using the customer's name and project details
3. **Saves** the lead to a database and shows it on a live **leads dashboard**
4. **Forwards** it (optional) to n8n, Make or Zapier for Google Sheets, Gmail and Slack

**Live demo:** https://leadflow-ai-95t.pages.dev · **Dashboard:** https://leadflow-ai-95t.pages.dev/dashboard

The demo uses a fictional interior design studio, *BrightPath Interiors*. The same setup works for clinics, coaching institutes, real estate, agencies and any business that gets enquiries.

## Why businesses want this
Leads that get a reply within minutes are far more likely to convert than leads answered the next day. This replies in a few seconds, 24/7, and tells the sales team which leads are hot.

## Tech stack
| Part | Tech |
|---|---|
| Front end | HTML, CSS, vanilla JS (no build step) |
| API | Cloudflare Pages Functions (`functions/api`) |
| AI | Cloudflare Workers AI (Llama 3.3 70B, with GLM 4.7 Flash and Gemma 4 as fallbacks) |
| Database | Cloudflare D1 (SQLite) |
| Optional workflow | n8n: Google Sheets + Gmail + Slack (`n8n/`) |
| Hosting | Cloudflare Pages, free tier |

## Features
- Structured JSON output from the LLM, validated and cleaned on the server
- Prompt-injection guard in the system prompt, and the model never invents prices
- Falls back to the next model, then to a template reply, so a lead is never lost
- Per-visitor rate limit (5 per hour, IPs stored only as salted hashes) and a honeypot field against bots
- Dashboard with stats, a priority filter and masked emails
- Table is created automatically on first request, so there is no migration step

## Project structure
```
public/              static site (form, dashboard, styles, scripts)
functions/api/lead   POST: classify + reply with AI, save to D1, optional webhook
functions/api/leads  GET: latest leads and stats for the dashboard
lib/db.js            shared schema + JSON helpers
n8n/                 importable n8n workflow for Sheets, Gmail and Slack
wrangler.toml        Pages config with the AI and D1 bindings
```

## Run locally
```bash
npm i -g wrangler
wrangler pages dev            # uses wrangler.toml; AI calls need `wrangler login`
```

## Deploy your own
1. Fork this repo and create a D1 database (`wrangler d1 create leadflow-db`)
2. Put its id in `wrangler.toml`
3. In Cloudflare, go to Workers & Pages, create a Pages project from your fork, and leave the build command empty
4. Optional: add a `WEBHOOK_URL` variable to forward leads to n8n or Zapier

## Connect Google Sheets, Gmail and Slack (n8n)
Import `n8n/lead-to-sheets-gmail-slack.json` into n8n, connect your Google and Slack accounts, paste your sheet URL, and set the webhook URL as `WEBHOOK_URL` in Cloudflare. Every lead is then added to the sheet, gets the AI reply by Gmail, and hot leads ping `#sales` on Slack.

---
Built by **Mohd Faisal Ansari** ([@ansari8110](https://github.com/ansari8110)). Want this automation for your business? Get in touch on GitHub.
