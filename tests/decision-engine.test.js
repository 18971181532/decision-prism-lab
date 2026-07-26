import assert from "node:assert/strict";
import test from "node:test";

import {
  SCENARIO_PRESETS,
  SeededRandom,
  analyzeDecision,
  analyzeMinimaxRegret,
  analyzeSensitivity,
  clonePreset,
  findParetoFront,
  hashSeed,
  normalizePerformance,
  runMonteCarlo,
  runStressTests,
  scoreAlternatives,
  validateDecisionModel,
} from "../src/decision-engine.js";

const compactModel = () => ({
  title: "Compact decision",
  question: "Which path?",
  criteria: [
    { id: "benefit", name: "Benefit", weight: 60, direction: "maximize", min: 0, max: 100, unit: "index" },
    { id: "cost", name: "Cost", weight: 40, direction: "minimize", min: 0, max: 100, unit: "$" },
  ],
  alternatives: [
    { id: "alpha", name: "Alpha", color: "#111111", values: { benefit: { value: 80, uncertainty: 5 }, cost: { value: 45, uncertainty: 6 } } },
    { id: "beta", name: "Beta", color: "#222222", values: { benefit: { value: 68, uncertainty: 5 }, cost: { value: 24, uncertainty: 4 } } },
    { id: "gamma", name: "Gamma", color: "#333333", values: { benefit: { value: 52, uncertainty: 4 }, cost: { value: 65, uncertainty: 5 } } },
  ],
});

test("seed hashing and normal sampling are deterministic", () => {
  assert.equal(hashSeed("alpha"), hashSeed("alpha"));
  assert.notEqual(hashSeed("alpha"), hashSeed("beta"));
  const first = new SeededRandom("same-seed");
  const second = new SeededRandom("same-seed");
  assert.deepEqual(
    Array.from({ length: 30 }, () => first.normal()),
    Array.from({ length: 30 }, () => second.normal()),
  );
});

test("benefit and cost criteria normalize in opposite directions", () => {
  const model = validateDecisionModel(compactModel());
  assert.equal(normalizePerformance(80, model.criteria[0]), 0.8);
  assert.ok(Math.abs(normalizePerformance(80, model.criteria[1]) - 0.2) < Number.EPSILON);
});

test("weighted scores equal the sum of visible contributions", () => {
  const ranking = scoreAlternatives(compactModel());
  for (const alternative of ranking) {
    const sum = alternative.contributions.reduce((total, entry) => total + entry.contribution, 0);
    assert.ok(Math.abs(sum - alternative.score) < 0.001);
  }
  assert.equal(ranking[0].alternativeId, "beta");
  assert.equal(ranking[0].score, 71.2);
});

test("weight overrides can change the leading alternative", () => {
  const benefitLed = scoreAlternatives(compactModel(), { benefit: 100, cost: 0 });
  const costLed = scoreAlternatives(compactModel(), { benefit: 0, cost: 100 });
  assert.equal(benefitLed[0].alternativeId, "alpha");
  assert.equal(costLed[0].alternativeId, "beta");
});

test("same Monte Carlo seed produces byte-equivalent output", () => {
  const options = { seed: "repeatable", simulations: 600, riskTolerance: 0.4 };
  assert.deepEqual(runMonteCarlo(compactModel(), options), runMonteCarlo(compactModel(), options));
});

test("different seeds explore different uncertainty samples", () => {
  const first = runMonteCarlo(compactModel(), { seed: "north", simulations: 500 });
  const second = runMonteCarlo(compactModel(), { seed: "south", simulations: 500 });
  assert.notDeepEqual(first.summaries, second.summaries);
});

test("Monte Carlo summaries are bounded and ordered by robust index", () => {
  const result = runMonteCarlo(compactModel(), { seed: "bounds", simulations: 700 });
  for (const summary of result.summaries) {
    assert.ok(summary.probabilityBest >= 0 && summary.probabilityBest <= 1);
    assert.ok(summary.p10 <= summary.median && summary.median <= summary.p90);
    assert.ok(summary.expectedRegret >= 0);
  }
  assert.ok(result.summaries.every((entry, index) => index === 0 || result.summaries[index - 1].robustIndex >= entry.robustIndex));
});

test("pairwise matrix has certain self-comparisons", () => {
  const result = runMonteCarlo(compactModel(), { seed: "pairwise", simulations: 300 });
  for (const row of result.pairwise) assert.equal(row.probabilities[row.alternativeId], 1);
});

test("zero uncertainty collapses score intervals", () => {
  const model = compactModel();
  for (const alternative of model.alternatives) {
    for (const evaluation of Object.values(alternative.values)) evaluation.uncertainty = 0;
  }
  const result = runMonteCarlo(model, { seed: "certain", simulations: 200, weightVolatility: 0 });
  for (const summary of result.summaries) {
    assert.equal(summary.p10, summary.meanScore);
    assert.equal(summary.meanScore, summary.p90);
  }
});

test("risk attitude changes robust utility calculations", () => {
  const cautious = runMonteCarlo(compactModel(), { seed: "risk", simulations: 500, riskTolerance: 0 });
  const bold = runMonteCarlo(compactModel(), { seed: "risk", simulations: 500, riskTolerance: 1 });
  const cautiousById = new Map(cautious.summaries.map((entry) => [entry.alternativeId, entry.robustIndex]));
  assert.ok(bold.summaries.some((entry) => entry.robustIndex !== cautiousById.get(entry.alternativeId)));
});

test("sensitivity influence is normalized and sorted", () => {
  const sensitivity = analyzeSensitivity(compactModel());
  assert.equal(sensitivity.length, 2);
  assert.equal(sensitivity[0].influence, 1);
  assert.ok(sensitivity[0].influence >= sensitivity[1].influence);
  assert.ok(sensitivity.every((entry) => entry.winners.length === 5));
});

test("Pareto analysis identifies strict domination", () => {
  const model = compactModel();
  model.alternatives.push({ id: "weak", name: "Weak", color: "#999999", values: { benefit: { value: 30, uncertainty: 2 }, cost: { value: 90, uncertainty: 2 } } });
  const pareto = findParetoFront(model);
  assert.equal(pareto.front.includes("weak"), false);
  assert.ok(pareto.dominatedBy.weak.length >= 1);
});

test("minimax regret recommends the smallest worst-case opportunity loss", () => {
  const result = analyzeMinimaxRegret(compactModel());
  assert.equal(result.summaries.length, 3);
  assert.equal(result.recommendation, result.summaries[0].alternativeId);
  assert.ok(result.summaries.every((entry) => entry.maximumRegret >= 0));
  assert.ok(result.summaries.every((entry) => entry.regrets.length === 2));
  assert.ok(result.summaries.every((entry, index) => index === 0 || result.summaries[index - 1].maximumRegret <= entry.maximumRegret));
});

test("criterion leaders have zero regret on their strongest criterion", () => {
  const result = analyzeMinimaxRegret(compactModel());
  for (const criterionId of ["benefit", "cost"]) {
    assert.ok(result.summaries.some((entry) => entry.regrets.find((regret) => regret.criterionId === criterionId).regret === 0));
  }
});

test("criterion removal stress tests report stability", () => {
  const stress = runStressTests(compactModel());
  assert.equal(stress.cases.length, 2);
  assert.ok(stress.stableShare >= 0 && stress.stableShare <= 1);
  assert.equal(stress.baseWinner, "beta");
});

test("all bundled scenarios validate and analyze", () => {
  for (const key of Object.keys(SCENARIO_PRESETS)) {
    const model = clonePreset(key);
    assert.equal(validateDecisionModel(model).criteria.length, 5);
    const analysis = analyzeDecision(model, { seed: key, simulations: 300 });
    assert.equal(analysis.deterministic.length, 4);
    assert.ok(analysis.pareto.front.length > 0);
  }
});

test("preset clones cannot mutate bundled scenarios", () => {
  const first = clonePreset("technology");
  first.title = "Changed";
  first.criteria[0].weight = 999;
  const second = clonePreset("technology");
  assert.notEqual(second.title, "Changed");
  assert.notEqual(second.criteria[0].weight, 999);
});

test("model validation rejects duplicate ids and missing values", () => {
  const duplicate = compactModel();
  duplicate.criteria[1].id = "benefit";
  assert.throws(() => validateDecisionModel(duplicate), /criterion ids must be unique/);
  const missing = compactModel();
  delete missing.alternatives[0].values.cost;
  assert.throws(() => validateDecisionModel(missing), /has no value for cost/);
});

test("model validation rejects excessive uncertainty and zero weights", () => {
  const uncertainty = compactModel();
  uncertainty.alternatives[0].values.benefit.uncertainty = 60;
  assert.throws(() => validateDecisionModel(uncertainty), /must be between/);
  const weights = compactModel();
  weights.criteria.forEach((criterion) => { criterion.weight = 0; });
  assert.throws(() => validateDecisionModel(weights), /positive weight/);
});

test("full analysis is serializable and exposes recommendation evidence", () => {
  const analysis = analyzeDecision(compactModel(), { seed: "complete", simulations: 300 });
  const restored = JSON.parse(JSON.stringify(analysis));
  assert.equal(restored.version, 1);
  assert.equal(restored.explanation.recommendation, restored.monteCarlo.recommendation);
  assert.ok(restored.explanation.strongestContribution > 0);
  assert.ok(restored.stress.cases.length > 0);
  assert.ok(restored.minimaxRegret.summaries.length > 0);
});
