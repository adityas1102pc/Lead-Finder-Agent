// public/app.js
// -----------------------------------------------------------------------
// Frontend controller
// -----------------------------------------------------------------------

let allLeads = [];
let currentFilter = "all";
let expandedId = null;

const el = (id) => document.getElementById(id);

function statusLabel(s) {
  if (s === "no") return "❌ No Website";
  if (s === "bad") return "⚠ Needs Work";
  return "✅ Healthy";
}

function starStr(score) {
  const full = Math.round(score || 0);
  return "★".repeat(full) + "☆".repeat(5 - full);
}

function normalizeUrl(url) {
  if (!url) return "";
  return /^https?:\/\//i.test(url) ? url : "https://" + url;
}

function escapeHtml(str) {
  return String(str ?? "").replace(/[&<>"']/g, (c) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[c]));
}

function escapeAttr(str) {
  return escapeHtml(str);
}

async function checkHealth() {
  try {
    const res = await fetch("/api/health");
    const data = await res.json();

    const notice = el("apiKeyNotice");
    if (notice) {
      notice.hidden = data.hasApiKey;
    }

    const status = el("serverStatus");
    if (status) {
      status.textContent = "● System Ready";
      status.classList.add("online");
    }

  } catch (err) {
    const status = el("serverStatus");
    if (status) {
      status.textContent = "● Server Offline";
      status.classList.remove("online");
    }
  }
}

async function loadSummary() {
  const res = await fetch("/api/summary");
  const s = await res.json();

  const cards = [
    {
      num: s.total,
      label: "Total Leads",
      cls: ""
    },
    {
      num: s.noSite,
      label: "No Website",
      cls: "hot"
    },
    {
      num: s.badSite,
      label: "Needs Work",
      cls: "warn"
    },
    {
      num: s.avgScore,
      label: "Average Score",
      cls: ""
    }
  ];

  const summary = el("summary");

  if (summary) {
    summary.innerHTML = cards
      .map(c => `
        <div class="card ${c.cls}">
          <div class="num">${c.num}</div>
          <div class="label">${c.label}</div>
        </div>
      `)
      .join("");
  }
}

async function loadLeads() {
  const url =
    currentFilter === "all"
      ? "/api/leads"
      : `/api/leads?status=${currentFilter}`;

  const res = await fetch(url);
  const data = await res.json();

  allLeads = data.leads || [];

  renderLedger();

  const empty = el("emptyState");
  if (empty) {
    empty.hidden = allLeads.length > 0;
  }
}

function renderLedger() {  const ledger = el("resultsGrid");

  if (!ledger) return;

  if (allLeads.length === 0) {
    ledger.innerHTML = "";
    return;
  }

  ledger.innerHTML = allLeads
    .map((l, i) => {
      const isOpen = expandedId === l.id;

      return `
      <div class="casefile ${isOpen ? "expanded" : ""}" data-id="${l.id}">

        <div class="casefile-row">

          ${l.status === "no"
            ? `<div class="stamp">PRIORITY</div>`
            : ""}

          <div class="rownum">
            ${String(i + 1).padStart(2, "0")}
          </div>

          <div>

            <div class="bizname">
              ${escapeHtml(l.name)}
            </div>

            <div class="bizcat">
              ${escapeHtml(l.category || "Business")}
              ·
              ${escapeHtml(l.address || "")}
            </div>

          </div>

          <div class="meta">
            ${l.rating ?? "—"}★ · ${l.review_count ?? 0} reviews
          </div>

          <div class="status ${l.status}">
            ${statusLabel(l.status)}
          </div>

          <div class="stars">
            ${starStr(l.score)}
          </div>

        </div>

        <div class="detail ${isOpen ? "show" : ""}">

          <div class="detail-inner">

            <div>

              <h4>Problems Detected</h4>

              <ul>
                ${l.problems
                  .map(p => `<li>${escapeHtml(p)}</li>`)
                  .join("")}
              </ul>

              <h4>Recommended Offer</h4>

              <ul>
                ${l.offer
                  .map(o => `<li>${escapeHtml(o)}</li>`)
                  .join("")}
              </ul>

              <h4>Contact</h4>

              <ul>

                <li>${escapeHtml(l.phone || "N/A")}</li>

                ${
                  l.website
                    ? `<li>
                        <a
                          href="${escapeAttr(normalizeUrl(l.website))}"
                          target="_blank"
                        >
                          ${escapeHtml(l.website)}
                        </a>
                      </li>`
                    : ""
                }

              </ul>

            </div>

            <div>

              <h4>Auto Email</h4>

              <div class="draft">

                ${escapeHtml(l.email_draft)}

                <button
                  class="copy-btn"
                  data-copy="email-${l.id}">
                  COPY
                </button>

              </div>

              <h4 style="margin-top:20px;">
                WhatsApp Message
              </h4>

              <div class="draft">

                ${escapeHtml(l.whatsapp_draft)}

                <button
                  class="copy-btn"
                  data-copy="wa-${l.id}">
                  COPY
                </button>

              </div>

            </div>

          </div>

        </div>

      </div>
      `;
    })
    .join("");

  document.querySelectorAll(".casefile-row").forEach(row => {

    row.addEventListener("click", () => {

      const id = Number(
        row.closest(".casefile").dataset.id
      );

      expandedId =
        expandedId === id
          ? null
          : id;

      renderLedger();

    });

  });

  document.querySelectorAll(".copy-btn").forEach(btn => {

    btn.addEventListener("click", e => {

      e.stopPropagation();

      const text =
        btn.parentElement.textContent
          .replace("COPY", "")
          .trim();

      navigator.clipboard.writeText(text);

      btn.textContent = "COPIED";

      setTimeout(() => {

        btn.textContent = "COPY";

      }, 1200);

    });

  });

}
// ---------------------------------------------------------------------
// Filter Buttons
// ---------------------------------------------------------------------

document.querySelectorAll(".filter-btn[data-filter]").forEach((btn) => {

  btn.addEventListener("click", () => {

    document
      .querySelectorAll(".filter-btn[data-filter]")
      .forEach((b) => b.classList.remove("active"));

    btn.classList.add("active");

    currentFilter = btn.dataset.filter;

    expandedId = null;

    loadLeads();

  });

});

// ---------------------------------------------------------------------
// Clear Database
// ---------------------------------------------------------------------

const clearBtn = el("clearBtn");

if (clearBtn) {

  clearBtn.addEventListener("click", async () => {

    if (!confirm("Delete all saved leads?")) return;

    await fetch("/api/leads", {
      method: "DELETE"
    });

    await Promise.all([
      loadSummary(),
      loadLeads()
    ]);

  });

}

// ---------------------------------------------------------------------
// Run Button
// ---------------------------------------------------------------------

const runBtn = el("runBtn");

if (runBtn) {

  runBtn.addEventListener("click", async () => {

    const query = el("query").value.trim();

    const maxResults =
      Number(el("maxResults").value) || 10;

    if (!query) {

      el("query").focus();

      return;

    }

    runBtn.disabled = true;

    const progress = el("progressText");

    if (progress) {

      progress.textContent =
        "Contacting Google Places API...";

    }

    try {

      const res = await fetch("/api/run", {

        method: "POST",

        headers: {
          "Content-Type": "application/json"
        },

        body: JSON.stringify({
          query,
          maxResults
        })

      });

      const data = await res.json();

      if (!res.ok) {

        throw new Error(
          data.error || "Agent run failed."
        );

      }

      if (progress) {

        progress.textContent =
          `Completed. ${data.count} businesses processed.`;

      }

      await Promise.all([
        loadSummary(),
        loadLeads()
      ]);

    } catch (err) {

      if (progress) {

        progress.textContent = "";

      }

      alert(err.message);

    } finally {

      runBtn.disabled = false;

    }

  });

}

// ---------------------------------------------------------------------
// Initial Load
// ---------------------------------------------------------------------

checkHealth();

loadSummary();

loadLeads();