const form = document.getElementById("lead-form");
const btn = document.getElementById("submit-btn");
const errorEl = document.getElementById("form-error");
const resultBody = document.getElementById("result-body");

function el(tag, attrs = {}, text) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  if (text !== undefined) node.textContent = text;
  return node;
}

function showProgress() {
  resultBody.replaceChildren();
  resultBody.classList.remove("placeholder");
  resultBody.append(el("div", { class: "spinner", role: "status", "aria-label": "Working" }));
  const steps = el("ul", { class: "steps-live" });
  ["Lead received", "Classifying intent and priority", "Writing a personal reply", "Saving to dashboard"].forEach((s, i) => {
    const li = el("li", {}, s);
    steps.append(li);
    setTimeout(() => li.classList.add("done"), 400 + i * 900);
  });
  resultBody.append(steps);
}

function showResult(data) {
  resultBody.replaceChildren();
  const tags = el("div", { class: "tags" });
  tags.append(el("span", { class: "tag" }, `🏷️ ${data.intent}`));
  tags.append(el("span", { class: `tag p-${data.priority}` }, `${data.priority} priority`));
  if (data.lead_score !== undefined) tags.append(el("span", { class: "tag" }, `Score ${data.lead_score}/100`));
  resultBody.append(tags);
  resultBody.append(el("p", { class: "section-label" }, "Summary for the sales team"));
  resultBody.append(el("p", {}, data.summary));
  resultBody.append(el("p", { class: "section-label" }, "AI reply email"));
  const email = el("div", { class: "email" });
  email.append(el("strong", {}, `Subject: ${data.reply_subject}`), document.createTextNode("\n\n" + data.reply_body));
  resultBody.append(email);
  const t = el("p", { class: "timing" }, `⏱️ Done in ${(data.ms / 1000).toFixed(1)} s · saved as lead #${data.id} · `);
  const a = el("a", { href: "/dashboard" }, "view dashboard");
  t.append(a);
  if (data.fallback) t.append(document.createTextNode(" · AI was busy, so a template reply was used"));
  resultBody.append(t);
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const data = Object.fromEntries(new FormData(form));
  if (!data.name.trim() || !data.message.trim() || !/^\S+@\S+\.\S+$/.test(data.email)) {
    errorEl.textContent = "Please add your name, a valid email and a message.";
    return;
  }
  errorEl.textContent = "";
  btn.disabled = true;
  btn.textContent = "Working…";
  showProgress();
  try {
    const res = await fetch("/api/lead", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(json.error || `Request failed (${res.status})`);
    showResult(json);
    form.reset();
  } catch (err) {
    resultBody.replaceChildren(el("p", { class: "error" }, err.message));
  } finally {
    btn.disabled = false;
    btn.textContent = "Send enquiry";
  }
});
