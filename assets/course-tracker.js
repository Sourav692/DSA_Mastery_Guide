// Course trackers share saved progress with DSA_Problem_Tracker.html.
(() => {
  const KEY = "dsa-mastery-tracker-progress-v1";
  const selects = [...document.querySelectorAll("select[data-id]")];
  const status = document.getElementById("save-status");
  const read = () => {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? "{}");
    if (!saved || typeof saved !== "object" || Array.isArray(saved)) throw new Error("Unreadable progress");
    return saved;
  };

  function render() {
    let progress = {};
    try { progress = read(); } catch { status.textContent = "Saved progress পড়া যাচ্ছে না, তাই এখানে বদলালে save হবে না।"; }
    const solved = new Set(), solvedBlind = new Set();
    for (const select of selects) {
      const state = progress[select.dataset.id];
      select.value = state;
      if (select.selectedIndex < 0) select.value = "not-started";
      select.dataset.state = select.value;
      if (select.value === "solved") {
        solved.add(select.dataset.id);
        if (select.dataset.blind === "1") solvedBlind.add(select.dataset.id);
      }
    }
    document.getElementById("solved-all").textContent = solved.size;
    document.getElementById("solved-blind").textContent = solvedBlind.size;
  }

  for (const select of selects) select.addEventListener("change", () => {
    try {
      const progress = read();
      progress[select.dataset.id] = select.value;
      localStorage.setItem(KEY, JSON.stringify(progress));
      status.textContent = "Progress এই browser-এ save হয়েছে।";
    } catch { /* render reports it and restores the last saved value */ }
    render();
  });
  window.addEventListener("storage", render);
  window.addEventListener("pageshow", render);
  render();
})();
