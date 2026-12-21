(() => {
  const media = window.matchMedia?.("(prefers-color-scheme: dark)");
  const root = document.documentElement;
  const valid = (value) =>
    ["light", "dark", "amoled", "system"].includes(value) ? value : "system";
  function apply(value) {
    root.dataset.preference = valid(value);
    root.dataset.theme =
      root.dataset.preference === "system"
        ? media?.matches
          ? "dark"
          : "light"
        : root.dataset.preference;
    window.dispatchEvent(new Event("folio-theme"));
  }
  function read() {
    try {
      apply(localStorage.getItem("folio-theme"));
    } catch {
      apply("system");
    }
  }
  window.setFolioTheme = (value) => {
    apply(value);
    try {
      localStorage.setItem("folio-theme", valid(value));
    } catch {}
  };
  media?.addEventListener?.("change", () => {
    if (root.dataset.preference === "system") apply("system");
  });
  window.addEventListener("storage", (event) => {
    if (!event.key || event.key === "folio-theme") read();
  });
  read();
})();
