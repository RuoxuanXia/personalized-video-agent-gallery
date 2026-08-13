const RELEASE_TAG = "all-cases-v1";
const RELEASE_BASE = `https://github.com/RuoxuanXia/personalized-video-agent-gallery/releases/download/${RELEASE_TAG}`;

const state = {
  all: [],
  filtered: [],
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
};

let videoObserver;

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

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

function observeVideos() {
  videoObserver?.disconnect();
  videoObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const video = entry.target;
      if (!video.src) {
        video.src = video.dataset.src;
        video.load();
      }
      observer.unobserve(video);
    });
  }, { rootMargin: "500px 0px" });

  document.querySelectorAll("video[data-src]").forEach((video) => videoObserver.observe(video));
}

function render() {
  els.grid.innerHTML = state.filtered.map((row) => {
    const caseId = escapeHtml(row.case_id);
    const videoUrl = `${RELEASE_BASE}/${encodeURIComponent(row.case_id)}.mp4`;
    return `
      <article class="case-card">
        <div class="video-shell">
          <video
            controls
            playsinline
            preload="none"
            data-src="${videoUrl}"
            aria-label="${caseId} 视频"
          ></video>
        </div>
        <div class="case-info">
          <dl>
            <div><dt>Topic</dt><dd>${escapeHtml(row.topic_label)}</dd></div>
            <div><dt>小游戏</dt><dd>${escapeHtml(row.game_label)}</dd></div>
            <div><dt>行为偏好</dt><dd>${escapeHtml(behaviorNames[row.behavior_id] || row.behavior_id)}</dd></div>
            <div><dt>Case ID</dt><dd class="case-id">${caseId}</dd></div>
          </dl>
        </div>
      </article>
    `;
  }).join("");

  els.count.textContent = `${state.filtered.length} / ${state.all.length} 条`;
  observeVideos();
}

function filter() {
  const query = els.search.value.trim().toLowerCase();
  state.filtered = state.all.filter((row) => {
    const matchesText = !query || [row.case_id, row.topic_name, row.topic_label, row.game_name, row.game_label]
      .some((value) => String(value).toLowerCase().includes(query));
    return matchesText
      && (!els.topic.value || String(row.topic_id) === els.topic.value)
      && (!els.game.value || row.game_id === els.game.value)
      && (!els.behavior.value || row.behavior_id === els.behavior.value);
  });
  render();
}

fetch("cases.json")
  .then((response) => {
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return response.json();
  })
  .then((rows) => {
    state.all = rows;
    state.filtered = rows;
    addOptions(els.topic, rows, "topic_id", "topic_label");
    addOptions(els.game, rows, "game_id", "game_label");
    render();
  })
  .catch(() => {
    els.count.textContent = "Case 索引加载失败";
  });

[els.search, els.topic, els.game, els.behavior].forEach((element) => {
  element.addEventListener("input", filter);
});
