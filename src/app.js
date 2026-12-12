// Draftroom's page script. It owns one series and renders the four workspaces from it.
// All logic lives in the modules under src/; this file only reads state and writes DOM.
import { CHAMPIONS, championById, championName, ROLES } from "../data/champions.js";
import {
  assign,
  bansOf,
  createSeries,
  currentGame,
  DRAFT_ORDER,
  expectedAction,
  fearlessUsed,
  filledRoles,
  fromSummary,
  isAvailable,
  nextGame,
  picksOf,
  resetGame,
  selectGame,
  seriesSummary,
  undo,
} from "./draft.js";
import { earlyGameScript, MAP_SPOTS } from "./map.js";
import {
  recommendations,
  scoutTeam,
  scoutingReport,
} from "./scout.js";
import { evaluateDraft } from "./winprob.js";

const ROLE_ORDER = ["TOP", "JNG", "MID", "BOT", "SUP"];

const state = {
  dataset: null,
  opponent: "MER",
  series: null,
  tab: "draft",
  search: "",
  roleFilter: null,
  pendingChampion: null,
  lastImpact: null,
  message: "",
};

const $ = (selector) => document.querySelector(selector);

function escapeHtml(text) {
  return String(text).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[character]);
}

function teamName(id) {
  if (state.dataset?.ourTeam?.id === id) return state.dataset.ourTeam.name;
  return state.dataset?.teams.find((team) => team.id === id)?.name || id;
}

function roleLabel(role) {
  return { TOP: "Top", JNG: "Jungle", MID: "Mid", BOT: "Bot", SUP: "Support" }[role] || role;
}

function tagsOf(champion) {
  const tags = [];
  if (champion.engage >= 4) tags.push("engage");
  if (champion.frontline >= 4) tags.push("front");
  if (champion.poke >= 4) tags.push("poke");
  if (champion.scaling >= 4) tags.push("scale");
  if (champion.early >= 4) tags.push("early");
  return tags;
}

function setMessage(text) {
  state.message = text || "";
  const target = $("#draft-center .draft-message");
  if (target) target.textContent = state.message;
}

function bindToolbar(container, { forDraft }) {
  container.innerHTML = "";
  const opponents = state.dataset.teams;
  const wrapper = document.createElement("div");
  wrapper.className = "toolbar-row";
  wrapper.innerHTML = `
    <div class="control">
      <label for="opponent-${forDraft ? "draft" : "scout"}">Opponent</label>
      <select id="opponent-${forDraft ? "draft" : "scout"}">
        ${opponents.map((team) => `<option value="${team.id}" ${team.id === state.opponent ? "selected" : ""}>${escapeHtml(team.name)} (${team.region})</option>`).join("")}
      </select>
    </div>
    ${forDraft ? `
    <div class="control">
      <label for="format-draft">Series</label>
      <select id="format-draft">
        <option value="3" ${state.series.format === "Bo3" ? "selected" : ""}>Best of 3</option>
        <option value="5" ${state.series.format === "Bo5" ? "selected" : ""}>Best of 5</option>
      </select>
    </div>
    <div class="control">
      <label for="side-draft">Our side</label>
      <select id="side-draft">
        <option value="blue" ${state.series.ourSide === "blue" ? "selected" : ""}>Blue</option>
        <option value="red" ${state.series.ourSide === "red" ? "selected" : ""}>Red</option>
      </select>
    </div>
    <div class="toolbar-actions">
      <button type="button" class="button button-primary" id="new-series">New series</button>
      <button type="button" class="button" id="export-series">Export</button>
      <button type="button" class="button" id="import-series">Import</button>
      <input type="file" id="import-file" accept="application/json" hidden>
    </div>` : `
    <div class="toolbar-actions">
      <button type="button" class="button" id="copy-report-inline">Copy report</button>
      <button type="button" class="button" id="download-report-inline">Download .md</button>
    </div>`}
  `;
  container.append(wrapper);

  wrapper.querySelector("select").addEventListener("change", (event) => {
    state.opponent = event.target.value;
    if (forDraft) {
      state.series = createSeries({
        length: state.series.length,
        ourSide: state.series.ourSide,
        opponent: state.opponent,
        name: `${teamName(state.opponent)} scouting`,
      });
      state.pendingChampion = null;
      state.lastImpact = null;
    }
    renderAll();
  });

  if (forDraft) {
    wrapper.querySelector("#format-draft").addEventListener("change", (event) => {
      state.series = createSeries({
        length: Number(event.target.value),
        ourSide: state.series.ourSide,
        opponent: state.opponent,
        name: `${teamName(state.opponent)} scouting`,
      });
      renderAll();
    });
    wrapper.querySelector("#side-draft").addEventListener("change", (event) => {
      state.series.ourSide = event.target.value;
      renderAll();
    });
    wrapper.querySelector("#new-series").addEventListener("click", () => {
      state.series = createSeries({
        length: state.series.length,
        ourSide: state.series.ourSide,
        opponent: state.opponent,
        name: `${teamName(state.opponent)} scouting`,
      });
      state.pendingChampion = null;
      state.lastImpact = null;
      renderAll();
    });
    wrapper.querySelector("#export-series").addEventListener("click", exportSeries);
    wrapper.querySelector("#import-series").addEventListener("click", () => wrapper.querySelector("#import-file").click());
    wrapper.querySelector("#import-file").addEventListener("change", importSeries);
  } else {
    wrapper.querySelector("#copy-report-inline").addEventListener("click", copyReport);
    wrapper.querySelector("#download-report-inline").addEventListener("click", downloadReport);
  }
}

function exportSeries() {
  const data = JSON.stringify(seriesSummary(state.series), null, 2);
  const blob = new Blob([data], { type: "application/json" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = `${state.series.id}.json`;
  link.click();
  URL.revokeObjectURL(link.href);
}

async function importSeries(event) {
  const file = event.target.files?.[0];
  if (!file) return;
  try {
    const summary = JSON.parse(await file.text());
    state.series = fromSummary(summary);
    state.opponent = state.dataset.teams.find((team) => team.id === state.series.opponent)?.id || state.opponent;
    state.pendingChampion = null;
    renderAll();
  } catch (error) {
    setMessage(`Could not import that file: ${error.message}`);
  }
  event.target.value = "";
}

function renderToolbar() {
  bindToolbar($("#draft-toolbar"), { forDraft: true });
  bindToolbar($("#scout-controls"), { forDraft: false });
  bindToolbar($("#macro-controls"), { forDraft: false });
  const actions = $("#report-actions");
  actions.innerHTML = `
    <div class="toolbar-actions">
      <button type="button" class="button" id="copy-report">Copy report</button>
      <button type="button" class="button" id="download-report">Download .md</button>
      <button type="button" class="button" id="print-report">Print</button>
    </div>`;
  actions.querySelector("#copy-report").addEventListener("click", copyReport);
  actions.querySelector("#download-report").addEventListener("click", downloadReport);
  actions.querySelector("#print-report").addEventListener("click", () => window.print());
}

function draftPicks(side) {
  return picksOf(currentGame(state.series), side).map((pick) => ({ role: pick.role, champion: pick.champion }));
}

function winModel() {
  return evaluateDraft(draftPicks("blue"), draftPicks("red"));
}

function renderBoards() {
  const game = currentGame(state.series);
  const expected = expectedAction(state.series);
  const used = fearlessUsed(state.series);
  for (const side of ["blue", "red"]) {
    const container = $(`#${side}-board`);
    const picks = picksOf(game, side);
    const bans = bansOf(game, side);
    const ours = state.series.ourSide === side;
    const pickSlots = ROLE_ORDER.map((role) => {
      const pick = picks.find((entry) => entry.role === role);
      return `
        <li class="pick-slot ${pick ? "filled" : "empty"}">
          <span class="pick-role">${roleLabel(role)}</span>
          <span class="pick-champion">${pick ? escapeHtml(pick.championData?.name || pick.champion) : "—"}</span>
        </li>`;
    }).join("");
    const banSlots = bans
      .map((ban) => `<li class="ban-chip" title="Ban ${escapeHtml(ban.championData?.name || ban.champion)}">${escapeHtml(ban.championData?.name || ban.champion)}</li>`)
      .join("");
    const emptyBans = Array.from({ length: Math.max(0, 5 - bans.length) })
      .map(() => '<li class="ban-chip empty">·</li>')
      .join("");
    container.innerHTML = `
      <div class="board-head">
        <h2>${side === "blue" ? "Blue" : "Red"}${ours ? ' <span class="ours">our side</span>' : ""}</h2>
        <p class="hint">${picks.length}/5 picks</p>
      </div>
      <ul class="ban-row" aria-label="${side} bans">${banSlots}${emptyBans}</ul>
      <ul class="pick-list">${pickSlots}</ul>
      ${side === state.series.ourSide ? `<p class="board-note">${escapeHtml(teamName(state.dataset.ourTeam.id))}</p>` : ""}
    `;
    container.classList.toggle("on-clock", expected?.side === side);
  }
}

function renderCenter() {
  const container = $("#draft-center");
  const expected = expectedAction(state.series);
  const model = winModel();
  const impact = state.lastImpact;
  const ours = state.series.ourSide;
  const ourPercent = ours === "blue" ? model.percent : Math.round((1 - model.probability) * 1000) / 10;
  const contributions = model.contributions
    .map((item) => `<li><span>${escapeHtml(item.label)}</span><strong class="${item.value >= 0 ? "pos" : "neg"}">${item.value > 0 ? "+" : ""}${item.value.toFixed(1)}</strong></li>`)
    .join("");
  const game = currentGame(state.series);
  container.innerHTML = `
    <div class="center-top">
      <p class="eyebrow">Game ${game.number} of ${state.series.length}</p>
      <h2 class="next-action">${expected ? `${expected.side === "blue" ? "Blue" : "Red"} ${expected.type}` : "Draft complete"}</h2>
      <p class="hint">${expected ? `Step ${game.actions.length + 1} of ${DRAFT_ORDER.length}` : "Review the board or start the next game."}</p>
    </div>
    <div class="winbar" role="img" aria-label="Draft win probability: blue ${model.percent}%, red ${Math.round((1 - model.probability) * 1000) / 10}%">
      <div class="winbar-blue" style="width:${model.percent}%"></div>
      <div class="winbar-label blue">Blue ${model.percent}%</div>
      <div class="winbar-label red">Red ${Math.round((1 - model.probability) * 1000) / 10}%</div>
    </div>
    <p class="our-chance">${escapeHtml(teamName(state.dataset.ourTeam.id))} (${ours}) ${ourPercent}%</p>
    ${impact ? `<p class="impact ${impact.direction}">Last pick ${impact.text}</p>` : ""}
    <details class="breakdown" ${game.actions.length ? "open" : ""}>
      <summary>Why the number moved</summary>
      <ul>${contributions || `<li>${game.actions.length ? "A pick on one side only — the model names contributions once both sides have picks." : "No completed picks yet."}</li>`}</ul>
    </details>
    <div class="center-actions">
      <button type="button" class="button" id="undo-action" ${game.actions.length ? "" : "disabled"}>Undo</button>
      <button type="button" class="button" id="reset-game" ${game.actions.length ? "" : "disabled"}>Reset game</button>
      <button type="button" class="button button-primary" id="next-game" ${game.complete && state.series.current + 1 < state.series.length ? "" : "disabled"}>Next game</button>
    </div>
    <div class="game-tabs" role="group" aria-label="Games in this series">
      ${state.series.games.map((entry, index) => `<button type="button" class="game-tab ${index === state.series.current ? "current" : ""}" data-game="${index}">G${entry.number}${entry.complete ? " ✓" : ""}</button>`).join("")}
    </div>
    <p class="fearless">${fearlessUsed(state.series).size} champion${fearlessUsed(state.series).size === 1 ? "" : "s"} unavailable from earlier games (Fearless)</p>
    <p class="draft-message" role="status" aria-live="polite">${escapeHtml(state.message)}</p>
  `;
  container.querySelector("#undo-action").addEventListener("click", () => {
    const result = undo(state.series);
    state.pendingChampion = null;
    state.lastImpact = null;
    if (!result.ok) setMessage(result.reason);
    renderAll();
  });
  container.querySelector("#reset-game").addEventListener("click", () => {
    resetGame(state.series);
    state.pendingChampion = null;
    state.lastImpact = null;
    renderAll();
  });
  container.querySelector("#next-game").addEventListener("click", () => {
    const result = nextGame(state.series);
    if (!result.ok) setMessage(result.reason);
    state.pendingChampion = null;
    state.lastImpact = null;
    renderAll();
  });
  for (const button of container.querySelectorAll(".game-tab")) {
    button.addEventListener("click", () => {
      selectGame(state.series, Number(button.dataset.game));
      state.pendingChampion = null;
      renderAll();
    });
  }
}

function renderRoleFilters() {
  const container = $("#role-filters");
  container.innerHTML = ["ALL", ...ROLES]
    .map((role) => `<button type="button" class="chip ${state.roleFilter === (role === "ALL" ? null : role) ? "selected" : ""}" data-role="${role}">${role === "ALL" ? "All roles" : roleLabel(role)}</button>`)
    .join("");
  for (const button of container.querySelectorAll("button")) {
    button.addEventListener("click", () => {
      state.roleFilter = button.dataset.role === "ALL" ? null : button.dataset.role;
      renderPool();
      renderRoleFilters();
    });
  }
}

function renderPool() {
  const pool = $("#champion-pool");
  const expected = expectedAction(state.series);
  const search = state.search.trim().toLowerCase();
  const list = CHAMPIONS.filter((champion) => {
    if (state.roleFilter && !champion.roles.includes(state.roleFilter)) return false;
    if (search && !champion.name.toLowerCase().includes(search) && !champion.id.includes(search)) return false;
    return true;
  });
  pool.innerHTML = list
    .map((champion) => {
      const available = isAvailable(state.series, champion.id);
      const pending = state.pendingChampion === champion.id;
      return `
        <button type="button" class="champion ${available ? "" : "unavailable"} ${pending ? "pending" : ""}"
          data-champion="${champion.id}" ${available && expected ? "" : "disabled"} aria-label="${escapeHtml(champion.name)}">
          <span class="champion-name">${escapeHtml(champion.name)}</span>
          <span class="champion-meta">${champion.roles.map(roleLabel).join(" · ")}</span>
          <span class="champion-tags">${tagsOf(champion).map((tag) => `<em>${tag}</em>`).join("")}</span>
        </button>`;
    })
    .join("");
  $("#pool-count").textContent = `${list.length} champions · ${fearlessUsed(state.series).size} unavailable this game`;
  for (const button of pool.querySelectorAll("button")) {
    button.addEventListener("click", () => chooseChampion(button.dataset.champion));
  }
}

function chooseChampion(championId) {
  const expected = expectedAction(state.series);
  if (!expected) return;
  if (expected.type === "ban") {
    const before = winModel();
    const result = assign(state.series, championId);
    if (!result.ok) {
      setMessage(result.reason);
    } else {
      const after = winModel();
      state.lastImpact = { delta: Math.round((after.probability - before.probability) * 1000) / 10, direction: "flat", text: "" };
      state.lastImpact.text = `${state.lastImpact.delta > 0 ? "+" : ""}${state.lastImpact.delta} pp`;
      state.lastImpact.direction = state.lastImpact.delta > 0 ? "up" : state.lastImpact.delta < 0 ? "down" : "flat";
      setMessage(`${championName(championId)} banned.`);
    }
    renderAll();
    return;
  }
  state.pendingChampion = championId;
  renderPool();
  renderCenter();
  renderRoleChoice();
}

function renderRoleChoice() {
  const container = $("#draft-center");
  const existing = container.querySelector(".role-choice");
  if (existing) existing.remove();
  const champion = championById(state.pendingChampion);
  if (!champion) return;
  const game = currentGame(state.series);
  const side = expectedAction(state.series)?.side;
  const filled = filledRoles(game, side);
  const roles = ROLES.filter((role) => champion.roles.includes(role));
  const panel = document.createElement("div");
  panel.className = "role-choice";
  panel.innerHTML = `
    <p><strong>${escapeHtml(champion.name)}</strong> — pick a role for this ${side} pick</p>
    <div class="toolbar-actions">
      ${roles.map((role) => `<button type="button" class="button button-small" data-role="${role}" ${filled.has(role) ? "disabled" : ""}>${roleLabel(role)}</button>`).join("")}
      <button type="button" class="button button-small" id="cancel-role">Cancel</button>
    </div>`;
  container.append(panel);
  for (const button of panel.querySelectorAll("button[data-role]")) {
    button.addEventListener("click", () => commitPick(champion.id, button.dataset.role));
  }
  panel.querySelector("#cancel-role").addEventListener("click", () => {
    state.pendingChampion = null;
    renderAll();
  });
}

function commitPick(championId, role) {
  const before = winModel();
  const result = assign(state.series, championId, role);
  if (!result.ok) {
    setMessage(result.reason);
    renderAll();
    return;
  }
  const after = winModel();
  const delta = Math.round((after.probability - before.probability) * 1000) / 10;
  state.lastImpact = {
    delta,
    direction: delta > 0 ? "up" : delta < 0 ? "down" : "flat",
    text: `${delta > 0 ? "+" : ""}${delta} pp`,
  };
  state.pendingChampion = null;
  setMessage(`${championName(championId)} locked in at ${roleLabel(role)}.`);
  renderAll();
}

function renderDraft() {
  renderToolbar();
  renderBoards();
  renderCenter();
  renderRoleFilters();
  renderPool();
  if (state.pendingChampion) {
    renderRoleChoice();
  }
}

function renderScout() {
  const scout = scoutTeam(state.dataset, state.opponent);
  const content = $("#scout-content");
  if (!scout) {
    content.innerHTML = "<p>No games for that team.</p>";
    return;
  }
  const picks = scout.picks.slice(0, 8)
    .map((entry) => `
      <tr>
        <td><strong>${escapeHtml(entry.name)}</strong><span class="row-note"> ${entry.players.join(", ")}</span></td>
        <td>${entry.count}/${entry.games}</td>
        <td>${entry.rate}%</td>
        <td>${entry.winRate}%</td>
      </tr>`)
    .join("");
  const bans = scout.bans.slice(0, 6).map((entry) => `<li><strong>${escapeHtml(entry.name)}</strong> <span class="row-note">${entry.count}/${entry.games} · ${entry.rate}%</span></li>`).join("");
  const byGame = [1, 2, 3].map((number) => {
    const entry = scout.byGameNumber[number];
    if (!entry || !entry.games) return "";
    return `
      <article class="mini-card">
        <h4>Game ${number} <span class="row-note">${entry.wins}–${entry.games - entry.wins}</span></h4>
        <p>${entry.picks.length ? entry.picks.map((pick) => `${escapeHtml(pick.name)} <span class="row-note">${pick.count}/${entry.games}</span>`).join(" · ") : "No games."}</p>
      </article>`;
  }).join("");
  const fearless = scout.fearless.slice(0, 6)
    .map((entry) => `
      <tr>
        <td>${escapeHtml(entry.name)}</td>
        <td>${entry.winRateWith}% <span class="row-note">(${entry.picked})</span></td>
        <td>${entry.winRateWithout}% <span class="row-note">(${entry.gamesWithout})</span></td>
        <td class="${entry.delta >= 0 ? "pos" : "neg"}">${entry.delta > 0 ? "+" : ""}${entry.delta} pp</td>
      </tr>`)
    .join("");
  const pools = scout.players.map((player) => `
    <article class="mini-card">
      <h4>${escapeHtml(player.name)} <span class="row-note">${roleLabel(player.role)}</span></h4>
      <p>${player.picks.slice(0, 4).map((pick) => `${escapeHtml(pick.name)} <span class="row-note">${pick.count}</span>`).join(" · ")}</p>
    </article>`).join("");
  const howToWin = recommendations(state.dataset, state.opponent, state.series.ourSide).map((item) => `
    <li class="recommendation">
      <div class="rec-head"><strong>${escapeHtml(item.title)}</strong><span class="confidence ${item.confidence}">${item.confidence}</span></div>
      <p>${escapeHtml(item.detail)}</p>
      <p class="evidence">Evidence: ${escapeHtml(item.evidence)}</p>
    </li>`).join("");

  content.innerHTML = `
    <div class="scout-head">
      <div>
        <p class="eyebrow">Scouting</p>
        <h2>${escapeHtml(scout.team.name)} <span class="row-note">${scout.team.region}</span></h2>
        <p class="hint">${scout.games} games · ${scout.wins}–${scout.losses} · ${scout.winRate}% win rate · synthetic sample</p>
      </div>
      <div class="side-split">
        <div><span>Blue</span><strong>${scout.sides.blue.winRate}%</strong><small>${scout.sides.blue.games} games</small></div>
        <div><span>Red</span><strong>${scout.sides.red.winRate}%</strong><small>${scout.sides.red.games} games</small></div>
      </div>
    </div>
    <div class="scout-grid">
      <article class="panel">
        <h3>Most repeated picks</h3>
        <table class="data-table">
          <thead><tr><th scope="col">Champion</th><th scope="col">Picks</th><th scope="col">Rate</th><th scope="col">Win</th></tr></thead>
          <tbody>${picks || '<tr><td colspan="4">No picks.</td></tr>'}</tbody>
        </table>
        <p class="hint">Rates are over the team's ${scout.games} sample games.</p>
      </article>
      <article class="panel">
        <h3>Bans they make</h3>
        <ul class="plain-list">${bans || "<li>No bans.</li>"}</ul>
      </article>
      <article class="panel span-2">
        <h3>By game number</h3>
        <div class="mini-grid">${byGame}</div>
        <p class="hint">Fearless shrinks the pool each game; a repeated game-1 pick is the one to plan for first.</p>
      </article>
      <article class="panel">
        <h3>Fearless effect</h3>
        <table class="data-table">
          <thead><tr><th scope="col">Champion</th><th scope="col">With</th><th scope="col">Without</th><th scope="col">Δ</th></tr></thead>
          <tbody>${fearless || '<tr><td colspan="4">Not enough games.</td></tr>'}</tbody>
        </table>
      </article>
      <article class="panel">
        <h3>Player pools</h3>
        <div class="mini-grid">${pools}</div>
      </article>
      <article class="panel span-2 how">
        <h3>How to win</h3>
        <ul class="recommendations">${howToWin}</ul>
      </article>
    </div>
  `;
}

function timingBar(values, medianValue, scaleMax = 32) {
  const toPercent = (value) => `${Math.min(100, Math.max(0, (value / scaleMax) * 100))}%`;
  const dots = values.map((value) => `<span class="dot" style="left:${toPercent(value / 60)}" title="${Math.floor(value / 60)}:${String(value % 60).padStart(2, "0")}"></span>`).join("");
  const medianSeconds = medianValue === "—" ? null : medianValue.split(":").reduce((total, part) => total * 60 + Number(part), 0);
  return `
    <div class="timing-bar">
      <span class="timing-line"></span>
      ${dots}
      ${medianSeconds === null ? "" : `<span class="median" style="left:${toPercent(medianSeconds / 60)}"><em>${medianValue}</em></span>`}
    </div>`;
}

function renderMacro() {
  const scout = scoutTeam(state.dataset, state.opponent);
  const content = $("#macro-content");
  if (!scout) return;
  const objective = scout.objectives;
  const script = earlyGameScript(scout);
  const wardMax = Math.max(...scout.vision.map((spot) => spot.rate), 1);
  const wardDots = scout.vision.map((spot) => {
    const position = MAP_SPOTS[spot.spot];
    if (!position) return "";
    const radius = 2 + (spot.rate / wardMax) * 6;
    return `<g class="ward-point"><circle cx="${position.x}" cy="${position.y}" r="${radius}" /><title>${escapeHtml(position.label)}: ${spot.rate}% of games, median ${spot.medianMinute}′</title></g>`;
  }).join("");
  const route = scout.pathing.map((entry) => `<li><strong>${entry.rate}%</strong> ${escapeHtml(entry.route)} <span class="row-note">${entry.count}/${entry.games}</span></li>`).join("");
  const moveSplit = objective.firstMove.map((entry) => `<li><strong>${entry.rate}%</strong> ${entry.move} <span class="row-note">${entry.count}/${scout.games}</span></li>`).join("");

  content.innerHTML = `
    <div class="panel-head">
      <h2>${escapeHtml(scout.team.name)} — macro profile</h2>
      <p class="hint">${scout.games} games · medians and ranges from the sample dataset</p>
    </div>
    <div class="macro-grid">
      <article class="panel span-2">
        <h3>Objective clock (0–32 min)</h3>
        <div class="timeline">
          <div class="timeline-row"><span>First blood</span>${timingBar(objective.firstBlood.values, objective.firstBlood.median)}</div>
          <div class="timeline-row"><span>First tower</span>${timingBar(objective.firstTower.values, objective.firstTower.median)}</div>
          <div class="timeline-row"><span>First dragon</span>${timingBar(objective.firstDragon.values, objective.firstDragon.median)}</div>
          <div class="timeline-row"><span>First herald</span>${timingBar(objective.herald.values, objective.herald.median)}</div>
          <div class="timeline-row"><span>Baron</span>${timingBar(objective.baron.values, objective.baron.median)}</div>
          <div class="timeline-scale"><span>0</span><span>8</span><span>16</span><span>24</span><span>32 min</span></div>
        </div>
        <p class="hint">Each dot is one game; the marker is the median.</p>
      </article>
      <article class="panel">
        <h3>First move</h3>
        <ul class="plain-list">${moveSplit}</ul>
        <h3>Jungle opening</h3>
        <ul class="plain-list">${route}</ul>
      </article>
      <article class="panel">
        <h3>Vision, first 20 minutes</h3>
        <svg viewBox="0 0 100 100" class="ward-map" role="img" aria-label="Sample ward spots by rate">
          <rect x="0" y="0" width="100" height="100" rx="3" class="map-bg"/>
          <path d="M0 0 L100 100" class="map-river"/>
          <path d="M100 0 L0 100" class="map-lane"/>
          <path d="M50 0 V100" class="map-mid"/>
          <rect x="30" y="74" width="14" height="10" class="map-pit"/>
          <rect x="56" y="16" width="14" height="10" class="map-pit"/>
          ${wardDots}
        </svg>
        <ul class="plain-list compact">
          ${scout.vision.slice(0, 5).map((spot) => `<li>${escapeHtml(MAP_SPOTS[spot.spot]?.label || spot.spot)} <span class="row-note">${spot.rate}% · ${spot.medianMinute}′</span></li>`).join("")}
        </ul>
      </article>
      <article class="panel span-2">
        <h3>First ten minutes, scripted from the data</h3>
        <ol class="script">${script.map((step) => `<li><span class="clock">${step.minute}</span><div><strong>${escapeHtml(step.action)}</strong><p>${escapeHtml(step.why)}</p></div></li>`).join("")}</ol>
      </article>
    </div>
  `;
}

function reportMarkdown() {
  return scoutingReport(state.dataset, state.opponent, state.series.ourSide);
}

function renderInsights() {
  $("#report-text").textContent = reportMarkdown();
}

function copyReport() {
  const text = reportMarkdown();
  navigator.clipboard?.writeText(text).then(
    () => setMessage("Report copied."),
    () => setMessage("Copy failed; select the text instead."),
  );
}

function downloadReport() {
  const blob = new Blob([reportMarkdown()], { type: "text/markdown" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = `scouting-${state.opponent}.md`;
  link.click();
  URL.revokeObjectURL(link.href);
}

function switchTab(tab) {
  state.tab = tab;
  for (const button of document.querySelectorAll(".tab")) {
    const selected = button.id === `tab-${tab}`;
    button.setAttribute("aria-selected", String(selected));
    button.classList.toggle("active", selected);
  }
  for (const panel of document.querySelectorAll(".panel-view")) {
    panel.hidden = panel.id !== `panel-${tab}`;
  }
  if (tab === "scout") renderScout();
  if (tab === "macro") renderMacro();
  if (tab === "insights") renderInsights();
}

function renderAll() {
  if (state.tab === "draft") renderDraft();
  if (state.tab === "scout") renderScout();
  if (state.tab === "macro") renderMacro();
  if (state.tab === "insights") renderInsights();
}

export class App {
  static async start(url = "data/sample_matches.json") {
    try {
      const response = await fetch(url);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      state.dataset = await response.json();
    } catch (error) {
      document.body.insertAdjacentHTML(
        "afterbegin",
        `<p class="fatal">Could not load the sample dataset (${escapeHtml(error.message)}). Serve this folder over HTTP, for example <code>python3 -m http.server 8080</code>.</p>`,
      );
      return null;
    }
    state.opponent = state.dataset.teams[0]?.id || "MER";
    state.series = createSeries({
      length: 3,
      ourSide: "blue",
      opponent: state.opponent,
      name: `${teamName(state.opponent)} scouting`,
    });
    for (const button of document.querySelectorAll(".tab")) {
      button.addEventListener("click", () => switchTab(button.id.replace("tab-", "")));
    }
    $("#pool-search").addEventListener("input", (event) => {
      state.search = event.target.value;
      renderPool();
    });
    switchTab("draft");
    renderAll();
    return state;
  }
}

export { state };
