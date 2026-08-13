const state = {
  all: [],
  filtered: [],
  visible: 24,
};

const behaviorNames = {
  cognitive_mastery: "策略掌控型",
  sensory_release: "即时爽感型",
};

const els = {
  search: document.querySelector("#search"),
  topic: document.querySelector("#topic-filter"),
  game: document.querySelector("#game-filter"),
  behavior: document.querySelector("#behavior-filter"),
  grid: document.querySelector("#case-grid"),
  count: document.querySelector("#result-count"),
  more: document.querySelector("#load-more"),
};

function addOptions(select, rows, valueKey, labelKey) {
  const unique = new Map(rows.map((row) => [row[valueKey], row[labelKey]]));
  [...unique.entries()]
    .sort((a, b) => String(a[0]).localeCompare(String(b[0]), "zh-CN", { numeric: true }))
    .forEach(([value, label]) => {
      const option = document.createElement("option");
      option.value = value;
      option.textContent = label;
      select.append(option);
    });
}

function render() {
  const rows = state.filtered.slice(0, state.visible);
  els.grid.innerHTML = rows.map((row) => `
    <article class="case-card">
      <span class="case-number">${row.case_id}</span>
      <h3>${row.game_name}</h3>
      <p class="case-topic">Topic ${String(row.topic_id).padStart(2, "0")} · ${row.topic_name}</p>
      <div class="case-tags">
        <span>${behaviorNames[row.behavior_id]}</span>
        <span>${row.duration_sec}s</span>
        <span>交接 ${Number(row.handoff_similarity).toFixed(3)}</span>
        <span class="case-status">QA PASS</span>
      </div>
    </article>
  `).join("");

  els.count.textContent = `${state.filtered.length} / ${state.all.length} 条`;
  els.more.hidden = state.visible >= state.filtered.length;
}

function filter() {
  const q = els.search.value.trim().toLowerCase();
  state.filtered = state.all.filter((row) => {
    const matchesText = !q || [row.case_id, row.topic_name, row.game_name]
      .some((value) => value.toLowerCase().includes(q));
    return matchesText
      && (!els.topic.value || String(row.topic_id) === els.topic.value)
      && (!els.game.value || row.game_id === els.game.value)
      && (!els.behavior.value || row.behavior_id === els.behavior.value);
  });
  state.visible = 24;
  render();
}

fetch("cases.json")
  .then((response) => response.json())
  .then((rows) => {
    state.all = rows;
    state.filtered = rows;
    addOptions(els.topic, rows, "topic_id", "topic_label");
    addOptions(els.game, rows, "game_id", "game_label");
    render();
  })
  .catch(() => {
    els.count.textContent = "索引加载失败";
  });

[els.search, els.topic, els.game, els.behavior].forEach((element) => {
  element.addEventListener("input", filter);
});

els.more.addEventListener("click", () => {
  state.visible += 24;
  render();
});
