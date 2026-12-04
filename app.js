(function () {
  const SLUG = "gate-cse-da-2027";

  // 1. Theme toggle
  const themeBtn = document.getElementById("theme-toggle-btn");
  function syncThemeLabel() {
    const isLight = document.documentElement.getAttribute("data-theme") === "light";
    if (themeBtn) themeBtn.textContent = isLight ? "☀️ Light" : "🌙 Dark";
  }
  syncThemeLabel();
  if (themeBtn) {
    themeBtn.addEventListener("click", () => {
      const isLight = document.documentElement.getAttribute("data-theme") === "light";
      if (isLight) {
        document.documentElement.removeAttribute("data-theme");
        localStorage.setItem("gs-theme", "dark");
      } else {
        document.documentElement.setAttribute("data-theme", "light");
        localStorage.setItem("gs-theme", "light");
      }
      syncThemeLabel();
    });
  }

  // 2. Interactive Toggle Accordions + Expand All
  const toggles = Array.from(document.querySelectorAll(".mdx-toggle"));
  let allExpanded = false;
  const expandAllBtn = document.getElementById("expand-all-btn");

  function setToggleState(box, open) {
    const btn = box.querySelector(".mdx-toggle-btn");
    const content = box.querySelector(".mdx-toggle-content");
    box.setAttribute("data-open", open ? "true" : "false");
    if (btn) btn.setAttribute("aria-expanded", open ? "true" : "false");
    if (content) content.hidden = !open;
  }

  toggles.forEach((box) => {
    const btn = box.querySelector(".mdx-toggle-btn");
    if (!btn) return;
    btn.addEventListener("click", () => {
      const isOpen = box.getAttribute("data-open") === "true";
      setToggleState(box, !isOpen);
    });
  });

  if (expandAllBtn) {
    expandAllBtn.addEventListener("click", () => {
      allExpanded = !allExpanded;
      toggles.forEach((box) => setToggleState(box, allExpanded));
      expandAllBtn.textContent = allExpanded ? "Collapse All Sections" : "Expand All Sections";
    });
  }

  // 3. Reading Progress + Back to Top + TOC Scroll Spy
  const progressBar = document.getElementById("reading-progress");
  const backTopBtn = document.getElementById("back-to-top");
  const headings = Array.from(document.querySelectorAll("#guide-article h2[id], #guide-article h3[id]"));
  const tocLinks = Array.from(document.querySelectorAll("#desktop-toc .toc-link"));

  function onScroll() {
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? Math.min(100, Math.max(0, (window.scrollY / docHeight) * 100)) : 0;
    if (progressBar) {
      progressBar.style.width = pct + "%";
      progressBar.setAttribute("aria-valuenow", String(Math.round(pct)));
    }
    if (backTopBtn) {
      backTopBtn.style.display = window.scrollY > 400 ? "block" : "none";
    }

    let currentId = headings[0] ? headings[0].id : "";
    for (const h of headings) {
      if (h.getBoundingClientRect().top <= 130) {
        currentId = h.id;
      }
    }
    tocLinks.forEach((link) => {
      link.classList.toggle("active", link.getAttribute("data-toc-id") === currentId);
    });
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  if (backTopBtn) {
    backTopBtn.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  // 4. Quick Topic Jump / Search Filter
  const filterInput = document.getElementById("guide-filter-input");
  if (filterInput) {
    filterInput.addEventListener("keydown", (e) => {
      if (e.key !== "Enter") return;
      const q = filterInput.value.trim().toLowerCase();
      if (!q) return;
      // Expand matching toggle if heading/text inside toggle
      for (const box of toggles) {
        if ((box.textContent || "").toLowerCase().includes(q)) {
          setToggleState(box, true);
        }
      }
      const match =
        headings.find((h) => (h.textContent || "").toLowerCase().includes(q)) ||
        Array.from(document.querySelectorAll("#guide-article p, #guide-article li, #guide-article td")).find((el) =>
          (el.textContent || "").toLowerCase().includes(q)
        );
      if (match) {
        match.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    });
  }

  // 5. Copy Link
  const SHARE_URL = "https://knowmigo1120.github.io/GATE-DA--2027/";
  const copyBtn = document.getElementById("copy-link-btn");
  if (copyBtn) {
    copyBtn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(SHARE_URL);
        copyBtn.textContent = "✓ Copied";
        setTimeout(() => {
          copyBtn.textContent = "Copy Link";
        }, 2000);
      } catch {
        copyBtn.textContent = SHARE_URL;
      }
    });
  }

  // 6. Local Reactions Persistence
  const reactionButtons = Array.from(document.querySelectorAll(".reaction-btn"));
  const storageCountsKey = "gs_reactions_" + SLUG;
  const storageChoiceKey = "gs_reaction_" + SLUG;

  function loadCounts() {
    try {
      return JSON.parse(localStorage.getItem(storageCountsKey) || "{}") || {};
    } catch {
      return {};
    }
  }

  function renderReactions() {
    const counts = loadCounts();
    const chosen = localStorage.getItem(storageChoiceKey);
    reactionButtons.forEach((btn) => {
      const type = btn.getAttribute("data-reaction");
      const span = btn.querySelector("[data-count]");
      if (span) span.textContent = String(counts[type] || 0);
      btn.classList.toggle("active", chosen === type);
    });
  }

  reactionButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const type = btn.getAttribute("data-reaction");
      const counts = loadCounts();
      const prev = localStorage.getItem(storageChoiceKey);
      if (prev === type) {
        localStorage.removeItem(storageChoiceKey);
        counts[type] = Math.max(0, (counts[type] || 0) - 1);
      } else {
        if (prev) counts[prev] = Math.max(0, (counts[prev] || 0) - 1);
        localStorage.setItem(storageChoiceKey, type);
        counts[type] = (counts[type] || 0) + 1;
      }
      localStorage.setItem(storageCountsKey, JSON.stringify(counts));
      renderReactions();
    });
  });
  renderReactions();
})();
