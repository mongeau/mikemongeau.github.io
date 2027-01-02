// The workbench uses the completed daily total. The rate on k-ID's homepage is an estimate.
(() => {
  const endpoint = "https://data.prod.k-id.com/metrics/age-appropriate-experiences.json";
  const metric = "age_appropriate_experiences";
  const key = "mm.kid-experiences.v1";
  const day = 86400000;
  let report = { base: 692875938, through: "2026-12-31", checked: 0 };
  let pending = false;
  let retryAfter = 0;

  function valid(data) {
    if (data?.metric !== metric || !Number.isSafeInteger(data.base) || data.base < report.base) return false;
    const date = data.through;
    if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date) || date < report.through) return false;
    const start = Date.parse(date + "T00:00:00Z");
    return start + day <= Date.now() && new Date(start).toISOString().slice(0, 10) === date;
  }

  // Keep three significant digits, always rounded down, including at the billion mark.
  function label(total) {
    if (total < 1e9) return Math.floor(total / 1e6) + "M+";
    const unit = total < 1e12 ? 1e9 : 1e12;
    const precision = total < 10 * unit ? 100 : total < 100 * unit ? 10 : 1;
    return Math.floor(total / (unit / precision)) / precision + (unit === 1e9 ? "B+" : "T+");
  }

  function paint() {
    const count = label(report.base);
    const date = new Date(report.through + "T00:00:00Z").toLocaleDateString("en-US", {
      timeZone: "UTC",
      month: "short",
      day: "numeric",
      year: "numeric",
    });
    const badge = document.querySelector("#object .volume");
    const value = badge?.querySelector("strong");
    if (value) {
      value.textContent = count;
      badge.title = report.base.toLocaleString("en-US") + " age-adapted experiences through " + date;
      badge.setAttribute("aria-description", badge.title);
    }
    const tag = document.querySelector(".marked #desk .badge .tag");
    if (tag?.lastChild?.nodeType === Node.TEXT_NODE) tag.lastChild.nodeValue = count + " experiences";
    const time = document.querySelector("[data-kid-through]");
    if (time) {
      time.dateTime = report.through;
      time.textContent = date;
    }
    const number = document.querySelector("[data-kid-total]");
    if (number) number.textContent = count;
  }

  function readCache() {
    try {
      const saved = JSON.parse(localStorage.getItem(key));
      if (
        valid(saved) &&
        Number.isSafeInteger(saved.checked) &&
        saved.checked > report.checked &&
        saved.checked <= Date.now()
      )
        report = saved;
    } catch {
      // Private windows and storage-disabled browsers can still use the in-memory value.
    }
  }

  async function refresh() {
    readCache();
    paint();
    const now = Date.now();
    if (pending || now < retryAfter || (now >= report.checked && now - report.checked < day)) return;
    if (!/^https?:$/.test(location.protocol) || !window.fetch || !window.AbortController) return;
    pending = true;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 3500);
    try {
      const response = await fetch(endpoint, {
        mode: "cors",
        credentials: "omit",
        referrerPolicy: "no-referrer",
        redirect: "error",
        signal: controller.signal,
      });
      if (!response.ok || !/^application\/json(?:\s*;|$)/i.test(response.headers.get("content-type") || ""))
        return;
      const data = await response.json();
      readCache();
      if (!valid(data)) return;
      report = { metric, base: data.base, through: data.through, checked: Date.now() };
      paint();
      try {
        localStorage.setItem(key, JSON.stringify(report));
      } catch {}
    } catch {
      // A failed or blocked request must never take the last confirmed total off the desk.
    } finally {
      clearTimeout(timeout);
      pending = false;
      retryAfter = Date.now() + 15 * 60000;
    }
  }

  // Only contact k-ID when the visitor actually requests an experience count.
  document.addEventListener("desk-count", refresh);
  function revisit() {
    if (!document.hidden && document.querySelector("#detail[open] .volume, #list[open].reading, body.marked"))
      refresh();
  }
  document.addEventListener("visibilitychange", revisit);
  window.addEventListener("pageshow", revisit);
  window.addEventListener("storage", (event) => {
    if (event.key === key) {
      readCache();
      paint();
    }
  });
})();
