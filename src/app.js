import { SCENARIO_PRESETS, analyzeDecision, clonePreset, hashSeed } from "./decision-engine.js";

const $ = (selector) => document.querySelector(selector);
const escapeHtml = (value) => String(value).replace(/[&<>'"]/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" })[character]);
const percent = (value, digits = 0) => `${(value * 100).toFixed(digits)}%`;
const number = (value, digits = 1) => Number(value).toFixed(digits);

class DecisionPrismApp {
  constructor() {
    this.model = clonePreset("technology");
    this.analysis = null;
    this.palette = ["#7868e6", "#21a6a1", "#e46f44", "#d2a72c", "#d85aa7", "#4d86d8"];
    this.bindControls();
    this.updateSeedHash();
    this.renderEditors();
    this.analyze();
  }

  options() {
    return {
      seed: $("#seed").value.trim() || "prism-2026",
      simulations: Number($("#simulations").value),
      riskTolerance: Number($("#risk").value) / 100,
      weightVolatility: Number($("#volatility").value) / 100,
    };
  }

  bindControls() {
    $("#scenario").addEventListener("change", (event) => { $("#scenario-description").textContent = SCENARIO_PRESETS[event.target.value].description; });
    $("#load-scenario").addEventListener("click", () => this.loadScenario($("#scenario").value));
    $("#risk").addEventListener("input", () => this.updateRiskLabel());
    $("#risk").addEventListener("change", () => this.analyze());
    $("#volatility").addEventListener("input", () => { $("#volatility-value").textContent = `${$("#volatility").value}%`; });
    $("#volatility").addEventListener("change", () => this.analyze());
    $("#simulations").addEventListener("change", () => this.analyze());
    $("#seed").addEventListener("input", () => this.updateSeedHash());
    $("#random-seed").addEventListener("click", () => { $("#seed").value = Math.random().toString(36).slice(2, 11); this.updateSeedHash(); this.analyze(); });
    $("#analyze").addEventListener("click", () => this.analyze(true));
    $("#pareto-x").addEventListener("change", () => this.renderPareto());
    $("#pareto-y").addEventListener("change", () => this.renderPareto());
    $("#alternative-form").addEventListener("submit", (event) => this.addAlternative(event));
    $("#export").addEventListener("click", () => this.exportAnalysis());
    $("#import-file").addEventListener("change", (event) => this.importModel(event));
    window.addEventListener("keydown", (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key === "Enter") { event.preventDefault(); this.analyze(true); }
    });
  }

  updateRiskLabel() {
    const value = Number($("#risk").value);
    const label = value < 34 ? "cautious" : value > 66 ? "opportunity-seeking" : "balanced";
    $("#risk-value").textContent = `${label} · ${value}%`;
  }

  updateSeedHash() {
    $("#seed-hash").textContent = hashSeed($("#seed").value).toString(16).padStart(8, "0");
  }

  loadScenario(key) {
    this.model = clonePreset(key);
    this.renderEditors();
    this.analyze();
    this.showToast(`${SCENARIO_PRESETS[key].name} loaded · ${this.model.alternatives.length} options`);
  }

  analyze(announce = false) {
    try {
      this.analysis = analyzeDecision(this.model, this.options());
      this.model = this.analysis.model;
      this.renderResults();
      if (announce) this.showToast(`${this.options().simulations.toLocaleString()} futures analyzed · seed ${this.options().seed}`);
    } catch (error) {
      this.showToast(error.message, true);
    }
  }

  renderResults() {
    $("#decision-title").textContent = this.model.title;
    $("#decision-question").textContent = this.model.question;
    $("#simulation-label").textContent = `${this.analysis.monteCarlo.simulations.toLocaleString()} futures`;
    const recommendedId = this.analysis.monteCarlo.recommendation;
    const summary = this.analysis.monteCarlo.summaries.find((entry) => entry.alternativeId === recommendedId);
    const alternative = this.model.alternatives.find((entry) => entry.id === recommendedId);
    const strongest = this.model.criteria.find((criterion) => criterion.id === this.analysis.explanation.strongestCriterion);
    const weakest = this.model.criteria.find((criterion) => criterion.id === this.analysis.explanation.weakestCriterion);
    $("#recommendation-name").textContent = alternative.name;
    $("#recommendation-explanation").textContent = `Wins ${percent(summary.probabilityBest)} of simulated futures. Its strongest weighted advantage is ${strongest.name.toLowerCase()}, while ${weakest.name.toLowerCase()} remains the clearest trade-off.`;
    $("#win-probability").textContent = percent(summary.probabilityBest);
    $("#robust-index").textContent = number(summary.robustIndex);
    $("#expected-regret").textContent = number(summary.expectedRegret);
    $("#downside-score").textContent = number(summary.p10);
    $("#stress-stability").textContent = percent(this.analysis.stress.stableShare);
    $(".confidence-orbit").style.setProperty("--confidence", `${summary.probabilityBest * 360}deg`);
    const minimax = this.model.alternatives.find((entry) => entry.id === this.analysis.minimaxRegret.recommendation);
    $("#recommendation-tags").innerHTML = `<span style="--tag:${alternative.color}">Pareto ${this.analysis.pareto.front.includes(recommendedId) ? "efficient" : "dominated"}</span><span>Minimax: ${escapeHtml(minimax.name)}</span><span>${this.analysis.sensitivity.filter((entry) => entry.winnerChanges > 0).length} sensitive criteria</span><span>${this.analysis.monteCarlo.simulations.toLocaleString()} futures</span>`;
    this.renderRanking();
    this.renderSensitivity();
    this.renderPairwise();
    this.renderContributions();
    this.renderStressTests();
    this.renderPareto();
  }

  renderRanking() {
    $("#ranking-list").innerHTML = this.analysis.monteCarlo.summaries.map((summary, index) => {
      const range = Math.max(1, summary.p90 - summary.p10);
      const meanPosition = ((summary.meanScore - summary.p10) / range) * 100;
      return `<article class="ranking-card ${index === 0 ? "recommended" : ""}">
        <span class="rank">${String(index + 1).padStart(2, "0")}</span><i class="option-dot" style="--option:${summary.color}"></i>
        <div class="ranking-name"><strong>${escapeHtml(summary.name)}</strong><small>${percent(summary.probabilityBest)} win probability</small></div>
        <div class="interval"><span style="left:${summary.p10}%;width:${Math.max(2, summary.p90 - summary.p10)}%;--option:${summary.color}"></span><i style="left:${summary.meanScore}%"></i></div>
        <div class="ranking-numbers"><strong>${number(summary.meanScore)}</strong><small>${number(summary.p10)}–${number(summary.p90)}</small></div>
        <div class="regret"><span>regret</span><b>${number(summary.expectedRegret)}</b></div>
      </article>`;
    }).join("");
  }

  renderSensitivity() {
    $("#sensitivity-chart").innerHTML = this.analysis.sensitivity.map((entry, index) => `<article><span>${String(index + 1).padStart(2, "0")}</span><div><strong>${escapeHtml(entry.name)}</strong><small>${entry.winnerChanges ? `${entry.winnerChanges} winner change` : "stable winner"}</small></div><i><b style="width:${entry.influence * 100}%"></b></i><em>${Math.round(entry.influence * 100)}</em></article>`).join("");
  }

  renderPairwise() {
    const ids = this.model.alternatives.map((alternative) => alternative.id);
    const abbreviate = (name) => name.split(/\s+/).map((word) => word[0]).join("").slice(0, 3).toUpperCase();
    let html = `<table><thead><tr><th></th>${this.model.alternatives.map((alternative) => `<th title="${escapeHtml(alternative.name)}">${abbreviate(alternative.name)}</th>`).join("")}</tr></thead><tbody>`;
    for (const row of this.analysis.monteCarlo.pairwise) {
      const alternative = this.model.alternatives.find((entry) => entry.id === row.alternativeId);
      html += `<tr><th><i style="--option:${alternative.color}"></i>${escapeHtml(alternative.name)}</th>${ids.map((id) => { const value = row.probabilities[id]; return `<td class="${id === row.alternativeId ? "self" : value >= .5 ? "ahead" : "behind"}" style="--strength:${Math.abs(value - .5) * 2}">${id === row.alternativeId ? "—" : percent(value)}</td>`; }).join("")}</tr>`;
    }
    $("#pairwise-matrix").innerHTML = `${html}</tbody></table>`;
  }

  renderContributions() {
    const criterionColors = ["#7868e6", "#21a6a1", "#e46f44", "#d2a72c", "#d85aa7", "#4d86d8"];
    const legend = this.model.criteria.map((criterion, index) => `<span><i style="--criterion:${criterionColors[index % criterionColors.length]}"></i>${escapeHtml(criterion.name)}</span>`).join("");
    const rows = this.analysis.deterministic.map((alternative) => `<article><strong>${escapeHtml(alternative.name)}</strong><div>${alternative.contributions.map((entry, index) => `<i title="${escapeHtml(entry.criterionName)}: ${number(entry.contribution)}" style="width:${entry.contribution}%;--criterion:${criterionColors[index % criterionColors.length]}"></i>`).join("")}</div><em>${number(alternative.score)}</em></article>`).join("");
    $("#contribution-chart").innerHTML = `<div class="criterion-legend">${legend}</div>${rows}`;
  }

  renderParetoSelectors() {
    const currentX = $("#pareto-x").value || this.model.criteria[0].id;
    const currentY = $("#pareto-y").value || this.model.criteria[1].id;
    const options = this.model.criteria.map((criterion) => `<option value="${escapeHtml(criterion.id)}">${escapeHtml(criterion.name)}</option>`).join("");
    $("#pareto-x").innerHTML = options;
    $("#pareto-y").innerHTML = options;
    $("#pareto-x").value = this.model.criteria.some((criterion) => criterion.id === currentX) ? currentX : this.model.criteria[0].id;
    $("#pareto-y").value = this.model.criteria.some((criterion) => criterion.id === currentY) ? currentY : this.model.criteria[1].id;
  }

  renderPareto() {
    if (!this.analysis) return;
    if (!$("#pareto-x").options.length) this.renderParetoSelectors();
    const xId = $("#pareto-x").value;
    const yId = $("#pareto-y").value;
    const xIndex = this.model.criteria.findIndex((criterion) => criterion.id === xId);
    const yIndex = this.model.criteria.findIndex((criterion) => criterion.id === yId);
    const points = this.model.alternatives.map((alternative) => {
      const normalized = this.analysis.pareto.normalized[alternative.id];
      return { alternative, x: 10 + normalized[xIndex] * 80, y: 90 - normalized[yIndex] * 80, efficient: this.analysis.pareto.front.includes(alternative.id) };
    });
    $("#pareto-chart").innerHTML = `<svg viewBox="0 0 100 100" role="img" aria-label="Pareto comparison of ${escapeHtml(xId)} and ${escapeHtml(yId)}"><path d="M10 8V90H94"/><text x="52" y="99">better ${escapeHtml(this.model.criteria[xIndex].name)} →</text><text x="2" y="52" transform="rotate(-90 2 52)">better ${escapeHtml(this.model.criteria[yIndex].name)} →</text>${points.map(({ alternative, x, y, efficient }) => `<g class="${efficient ? "efficient" : "dominated"}"><circle cx="${x}" cy="${y}" r="${efficient ? 4.6 : 3.5}" style="--option:${alternative.color}"/><text x="${x + 5}" y="${y + 1}">${escapeHtml(alternative.name)}</text></g>`).join("")}</svg><div class="pareto-note"><span><i></i>efficient frontier</span><span><i></i>dominated</span></div>`;
  }

  renderStressTests() {
    const byId = new Map(this.model.alternatives.map((alternative) => [alternative.id, alternative]));
    $("#stress-tests").innerHTML = this.analysis.stress.cases.map((entry) => { const winner = byId.get(entry.winner); return `<article class="${entry.changed ? "changed" : "stable"}"><span>Without ${escapeHtml(entry.removedName)}</span><strong><i style="--option:${winner.color}"></i>${escapeHtml(winner.name)}</strong><small>${entry.changed ? "recommendation changes" : "recommendation holds"}</small></article>`; }).join("");
  }

  renderEditors() {
    this.renderWeightControls();
    this.renderEvaluationTable();
    this.renderParetoSelectors();
    $("#model-shape").textContent = `${this.model.criteria.length} criteria · ${this.model.alternatives.length} options`;
  }

  renderWeightControls() {
    const total = this.model.criteria.reduce((sum, criterion) => sum + criterion.weight, 0);
    $("#weight-total").textContent = `${number(total, 0)} total`;
    $("#weight-controls").innerHTML = this.model.criteria.map((criterion) => `<label><div><strong>${escapeHtml(criterion.name)}</strong><span>${criterion.direction === "maximize" ? "↑ benefit" : "↓ cost"}</span><output>${number(criterion.weight, 0)}</output></div><input type="range" min="0" max="50" value="${criterion.weight}" data-weight="${escapeHtml(criterion.id)}"></label>`).join("");
    document.querySelectorAll("[data-weight]").forEach((input) => {
      input.addEventListener("input", () => { input.parentElement.querySelector("output").textContent = input.value; });
      input.addEventListener("change", () => {
        this.model.criteria.find((criterion) => criterion.id === input.dataset.weight).weight = Number(input.value);
        this.renderWeightControls();
        this.analyze();
      });
    });
  }

  renderEvaluationTable() {
    const header = `<thead><tr><th>Option</th>${this.model.criteria.map((criterion) => `<th>${escapeHtml(criterion.name)}<small>${criterion.direction === "maximize" ? "higher is better" : "lower is better"} · ${escapeHtml(criterion.unit)}</small></th>`).join("")}<th></th></tr></thead>`;
    const body = this.model.alternatives.map((alternative) => `<tr><th><i style="--option:${alternative.color}"></i><span>${escapeHtml(alternative.name)}</span></th>${this.model.criteria.map((criterion) => { const evaluation = alternative.values[criterion.id]; return `<td><label><input type="number" min="${criterion.min}" max="${criterion.max}" step="1" value="${evaluation.value}" data-value="${alternative.id}:${criterion.id}" aria-label="${escapeHtml(alternative.name)} ${escapeHtml(criterion.name)} value"><span>±</span><input type="number" min="0" max="${(criterion.max - criterion.min) / 2}" step="1" value="${evaluation.uncertainty}" data-uncertainty="${alternative.id}:${criterion.id}" aria-label="${escapeHtml(alternative.name)} ${escapeHtml(criterion.name)} uncertainty"></label></td>`; }).join("")}<td><button type="button" data-remove-alternative="${alternative.id}" aria-label="Remove ${escapeHtml(alternative.name)}" ${this.model.alternatives.length <= 2 ? "disabled" : ""}>×</button></td></tr>`).join("");
    $("#evaluation-table").innerHTML = `${header}<tbody>${body}</tbody>`;
    document.querySelectorAll("[data-value], [data-uncertainty]").forEach((input) => input.addEventListener("change", () => this.updateEvaluation(input)));
    document.querySelectorAll("[data-remove-alternative]").forEach((button) => button.addEventListener("click", () => this.removeAlternative(button.dataset.removeAlternative)));
  }

  updateEvaluation(input) {
    const [alternativeId, criterionId] = (input.dataset.value ?? input.dataset.uncertainty).split(":");
    const evaluation = this.model.alternatives.find((alternative) => alternative.id === alternativeId).values[criterionId];
    const key = input.dataset.value ? "value" : "uncertainty";
    const previous = evaluation[key];
    evaluation[key] = Number(input.value);
    try { this.analyze(); } catch (error) { evaluation[key] = previous; input.value = previous; this.showToast(error.message, true); }
  }

  addAlternative(event) {
    event.preventDefault();
    const name = $("#alternative-name").value.trim();
    const base = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 24) || "option";
    let id = base; let suffix = 2;
    while (this.model.alternatives.some((alternative) => alternative.id === id)) id = `${base}-${suffix++}`;
    const values = {};
    for (const criterion of this.model.criteria) {
      const evaluations = this.model.alternatives.map((alternative) => alternative.values[criterion.id]);
      values[criterion.id] = {
        value: Number((evaluations.reduce((sum, evaluation) => sum + evaluation.value, 0) / evaluations.length).toFixed(1)),
        uncertainty: Number((evaluations.reduce((sum, evaluation) => sum + evaluation.uncertainty, 0) / evaluations.length).toFixed(1)),
      };
    }
    this.model.alternatives.push({ id, name, color: this.palette[this.model.alternatives.length % this.palette.length], values });
    event.target.reset();
    this.renderEditors();
    this.analyze();
    this.showToast(`${name} added with editable average assumptions`);
  }

  removeAlternative(id) {
    if (this.model.alternatives.length <= 2) return;
    const alternative = this.model.alternatives.find((entry) => entry.id === id);
    this.model.alternatives = this.model.alternatives.filter((entry) => entry.id !== id);
    this.renderEditors();
    this.analyze();
    this.showToast(`${alternative.name} removed`);
  }

  exportAnalysis() {
    const payload = { kind: "decision-prism-analysis", exportedAt: new Date().toISOString(), options: this.options(), analysis: this.analysis };
    const blob = new Blob([`${JSON.stringify(payload, null, 2)}\n`], { type: "application/json" });
    const link = document.createElement("a"); link.href = URL.createObjectURL(blob); link.download = `decision-prism-${this.options().seed}.json`; link.click(); URL.revokeObjectURL(link.href);
    this.showToast("Analysis exported with model, simulations, and diagnostics");
  }

  async importModel(event) {
    const [file] = event.target.files; if (!file) return;
    try {
      const payload = JSON.parse(await file.text());
      const model = payload.kind === "decision-prism-analysis" ? payload.analysis?.model : payload.model ?? payload;
      this.model = model;
      if (payload.options) {
        $("#seed").value = payload.options.seed ?? "imported-model";
        $("#simulations").value = String(payload.options.simulations ?? 3000);
        $("#risk").value = String(Math.round((payload.options.riskTolerance ?? .45) * 100));
        $("#volatility").value = String(Math.round((payload.options.weightVolatility ?? .12) * 100));
      }
      this.updateSeedHash(); this.updateRiskLabel(); $("#volatility-value").textContent = `${$("#volatility").value}%`;
      this.renderEditors(); this.analyze(); this.showToast(`${file.name} imported and re-analyzed`);
    } catch (error) { this.showToast(`Import failed: ${error.message}`, true); }
    finally { event.target.value = ""; }
  }

  showToast(message, error = false) {
    const toast = $("#toast"); toast.textContent = message; toast.classList.toggle("error", error); toast.classList.add("visible"); clearTimeout(this.toastTimer); this.toastTimer = setTimeout(() => toast.classList.remove("visible"), 3000);
  }
}

window.addEventListener("DOMContentLoaded", () => new DecisionPrismApp());
