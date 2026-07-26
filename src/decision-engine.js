/**
 * Decision Prism's deterministic multi-criteria decision engine.
 *
 * The engine combines transparent weighted utility with seeded Monte Carlo
 * robustness analysis. It has no DOM dependencies and is suitable for browser,
 * Node, and batch use.
 */

export const DEFAULT_ANALYSIS_OPTIONS = Object.freeze({
  seed: "prism-2026",
  simulations: 3000,
  riskTolerance: 0.45,
  weightVolatility: 0.12,
});

export const SCENARIO_PRESETS = Object.freeze({
  technology: Object.freeze({
    name: "Technology architecture",
    description: "Compare delivery speed, reliability, ecosystem depth, operating cost, and hiring reach.",
    model: Object.freeze({
      title: "Architecture for a new analytics platform",
      question: "Which technical direction offers the most robust delivery path?",
      criteria: Object.freeze([
        { id: "delivery", name: "Delivery velocity", weight: 27, direction: "maximize", min: 0, max: 100, unit: "index" },
        { id: "reliability", name: "Reliability", weight: 24, direction: "maximize", min: 0, max: 100, unit: "index" },
        { id: "ecosystem", name: "Ecosystem depth", weight: 18, direction: "maximize", min: 0, max: 100, unit: "index" },
        { id: "cost", name: "Annual operating cost", weight: 16, direction: "minimize", min: 0, max: 250, unit: "$k" },
        { id: "hiring", name: "Hiring reach", weight: 15, direction: "maximize", min: 0, max: 100, unit: "index" },
      ]),
      alternatives: Object.freeze([
        { id: "typescript", name: "TypeScript modular monolith", color: "#7868e6", values: Object.freeze({ delivery: { value: 90, uncertainty: 6 }, reliability: { value: 72, uncertainty: 8 }, ecosystem: { value: 94, uncertainty: 4 }, cost: { value: 118, uncertainty: 18 }, hiring: { value: 91, uncertainty: 5 } }) },
        { id: "go", name: "Go service platform", color: "#21a6a1", values: Object.freeze({ delivery: { value: 72, uncertainty: 9 }, reliability: { value: 90, uncertainty: 5 }, ecosystem: { value: 76, uncertainty: 7 }, cost: { value: 96, uncertainty: 14 }, hiring: { value: 68, uncertainty: 9 } }) },
        { id: "rust", name: "Rust performance core", color: "#e46f44", values: Object.freeze({ delivery: { value: 50, uncertainty: 12 }, reliability: { value: 95, uncertainty: 3 }, ecosystem: { value: 61, uncertainty: 9 }, cost: { value: 82, uncertainty: 16 }, hiring: { value: 38, uncertainty: 10 } }) },
        { id: "managed", name: "Managed cloud stack", color: "#d2a72c", values: Object.freeze({ delivery: { value: 84, uncertainty: 7 }, reliability: { value: 86, uncertainty: 6 }, ecosystem: { value: 83, uncertainty: 6 }, cost: { value: 202, uncertainty: 28 }, hiring: { value: 78, uncertainty: 7 } }) },
      ]),
    }),
  }),
  mobility: Object.freeze({
    name: "Urban mobility pilot",
    description: "Evaluate transport pilots across access, emissions, capacity, capital cost, and deployment time.",
    model: Object.freeze({
      title: "Low-carbon district mobility pilot",
      question: "Which intervention remains valuable across uncertain demand?",
      criteria: Object.freeze([
        { id: "access", name: "Access improvement", weight: 25, direction: "maximize", min: 0, max: 100, unit: "index" },
        { id: "emissions", name: "Emission reduction", weight: 24, direction: "maximize", min: 0, max: 100, unit: "%" },
        { id: "capacity", name: "Peak capacity", weight: 18, direction: "maximize", min: 0, max: 100, unit: "index" },
        { id: "capital", name: "Capital requirement", weight: 18, direction: "minimize", min: 0, max: 120, unit: "$m" },
        { id: "deployment", name: "Months to deploy", weight: 15, direction: "minimize", min: 0, max: 48, unit: "months" },
      ]),
      alternatives: Object.freeze([
        { id: "brt", name: "Electric rapid bus", color: "#7868e6", values: Object.freeze({ access: { value: 86, uncertainty: 7 }, emissions: { value: 67, uncertainty: 10 }, capacity: { value: 78, uncertainty: 8 }, capital: { value: 48, uncertainty: 9 }, deployment: { value: 18, uncertainty: 4 } }) },
        { id: "cycling", name: "Protected cycling grid", color: "#21a6a1", values: Object.freeze({ access: { value: 72, uncertainty: 12 }, emissions: { value: 84, uncertainty: 8 }, capacity: { value: 52, uncertainty: 10 }, capital: { value: 22, uncertainty: 6 }, deployment: { value: 12, uncertainty: 3 } }) },
        { id: "tram", name: "Light rail extension", color: "#e46f44", values: Object.freeze({ access: { value: 91, uncertainty: 5 }, emissions: { value: 91, uncertainty: 5 }, capacity: { value: 96, uncertainty: 3 }, capital: { value: 108, uncertainty: 10 }, deployment: { value: 42, uncertainty: 5 } }) },
        { id: "shuttle", name: "On-demand e-shuttles", color: "#d2a72c", values: Object.freeze({ access: { value: 80, uncertainty: 11 }, emissions: { value: 53, uncertainty: 13 }, capacity: { value: 45, uncertainty: 12 }, capital: { value: 34, uncertainty: 8 }, deployment: { value: 8, uncertainty: 2 } }) },
      ]),
    }),
  }),
  research: Object.freeze({
    name: "Research strategy",
    description: "Choose an experimental direction using novelty, evidence, feasibility, cost, and learning value.",
    model: Object.freeze({
      title: "Next-quarter research direction",
      question: "Which experiment creates the strongest risk-adjusted learning?",
      criteria: Object.freeze([
        { id: "novelty", name: "Scientific novelty", weight: 22, direction: "maximize", min: 0, max: 100, unit: "index" },
        { id: "evidence", name: "Prior evidence", weight: 20, direction: "maximize", min: 0, max: 100, unit: "index" },
        { id: "feasibility", name: "Technical feasibility", weight: 23, direction: "maximize", min: 0, max: 100, unit: "index" },
        { id: "cost", name: "Experiment cost", weight: 15, direction: "minimize", min: 0, max: 100, unit: "$k" },
        { id: "learning", name: "Learning value", weight: 20, direction: "maximize", min: 0, max: 100, unit: "index" },
      ]),
      alternatives: Object.freeze([
        { id: "replication", name: "High-powered replication", color: "#7868e6", values: Object.freeze({ novelty: { value: 42, uncertainty: 5 }, evidence: { value: 92, uncertainty: 4 }, feasibility: { value: 91, uncertainty: 5 }, cost: { value: 38, uncertainty: 7 }, learning: { value: 66, uncertainty: 8 } }) },
        { id: "mechanism", name: "Mechanism study", color: "#21a6a1", values: Object.freeze({ novelty: { value: 78, uncertainty: 10 }, evidence: { value: 72, uncertainty: 8 }, feasibility: { value: 74, uncertainty: 9 }, cost: { value: 61, uncertainty: 11 }, learning: { value: 91, uncertainty: 5 } }) },
        { id: "platform", name: "New measurement platform", color: "#e46f44", values: Object.freeze({ novelty: { value: 94, uncertainty: 5 }, evidence: { value: 48, uncertainty: 12 }, feasibility: { value: 50, uncertainty: 15 }, cost: { value: 88, uncertainty: 12 }, learning: { value: 95, uncertainty: 4 } }) },
        { id: "field", name: "Small field pilot", color: "#d2a72c", values: Object.freeze({ novelty: { value: 68, uncertainty: 11 }, evidence: { value: 63, uncertainty: 10 }, feasibility: { value: 82, uncertainty: 7 }, cost: { value: 46, uncertainty: 9 }, learning: { value: 79, uncertainty: 9 } }) },
      ]),
    }),
  }),
});

export function clamp(value, minimum, maximum) {
  return Math.max(minimum, Math.min(maximum, value));
}

export function hashSeed(seed) {
  const text = String(seed ?? "decision-prism");
  let hash = 2166136261;
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export class SeededRandom {
  constructor(seed = "decision-prism") {
    this.state = typeof seed === "number" ? seed >>> 0 : hashSeed(seed);
    if (!this.state) this.state = 0x6d2b79f5;
    this.spareNormal = null;
  }

  next() {
    this.state = (this.state + 0x6d2b79f5) >>> 0;
    let value = this.state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  }

  normal() {
    if (this.spareNormal !== null) {
      const spare = this.spareNormal;
      this.spareNormal = null;
      return spare;
    }
    const first = Math.max(Number.EPSILON, this.next());
    const second = this.next();
    const magnitude = Math.sqrt(-2 * Math.log(first));
    this.spareNormal = magnitude * Math.sin(2 * Math.PI * second);
    return magnitude * Math.cos(2 * Math.PI * second);
  }
}

function assertFinite(name, value, minimum, maximum) {
  if (!Number.isFinite(value) || value < minimum || value > maximum) {
    throw new RangeError(`${name} must be between ${minimum} and ${maximum}`);
  }
}

export function validateDecisionModel(input) {
  if (!input || typeof input !== "object") throw new TypeError("decision model must be an object");
  if (!Array.isArray(input.criteria) || input.criteria.length < 2) throw new TypeError("at least two criteria are required");
  if (!Array.isArray(input.alternatives) || input.alternatives.length < 2) throw new TypeError("at least two alternatives are required");
  const criteria = input.criteria.map((criterion, index) => {
    const id = String(criterion.id ?? "").trim();
    const name = String(criterion.name ?? "").trim();
    if (!id || !/^[a-zA-Z0-9_-]+$/.test(id)) throw new TypeError(`criterion ${index + 1} has an invalid id`);
    if (!name) throw new TypeError(`criterion ${id} needs a name`);
    assertFinite(`${id}.weight`, criterion.weight, 0, 1000);
    assertFinite(`${id}.min`, criterion.min, -1e9, 1e9);
    assertFinite(`${id}.max`, criterion.max, -1e9, 1e9);
    if (criterion.max <= criterion.min) throw new RangeError(`${id}.max must exceed min`);
    if (!["maximize", "minimize"].includes(criterion.direction)) throw new TypeError(`${id}.direction is invalid`);
    return { id, name, weight: criterion.weight, direction: criterion.direction, min: criterion.min, max: criterion.max, unit: String(criterion.unit ?? "") };
  });
  if (new Set(criteria.map((criterion) => criterion.id)).size !== criteria.length) throw new TypeError("criterion ids must be unique");
  if (criteria.every((criterion) => criterion.weight === 0)) throw new RangeError("at least one criterion needs positive weight");
  const alternatives = input.alternatives.map((alternative, index) => {
    const id = String(alternative.id ?? "").trim();
    const name = String(alternative.name ?? "").trim();
    if (!id || !/^[a-zA-Z0-9_-]+$/.test(id)) throw new TypeError(`alternative ${index + 1} has an invalid id`);
    if (!name) throw new TypeError(`alternative ${id} needs a name`);
    const values = {};
    for (const criterion of criteria) {
      const evaluation = alternative.values?.[criterion.id];
      if (!evaluation) throw new TypeError(`${alternative.id} has no value for ${criterion.id}`);
      assertFinite(`${alternative.id}.${criterion.id}.value`, evaluation.value, criterion.min, criterion.max);
      assertFinite(`${alternative.id}.${criterion.id}.uncertainty`, evaluation.uncertainty, 0, (criterion.max - criterion.min) / 2);
      values[criterion.id] = { value: evaluation.value, uncertainty: evaluation.uncertainty };
    }
    return { id, name, color: String(alternative.color ?? "#7868e6"), values };
  });
  if (new Set(alternatives.map((alternative) => alternative.id)).size !== alternatives.length) throw new TypeError("alternative ids must be unique");
  return {
    title: String(input.title ?? "Untitled decision"),
    question: String(input.question ?? "Which alternative is most robust?"),
    criteria,
    alternatives,
  };
}

export function normalizePerformance(value, criterion) {
  const ratio = clamp((value - criterion.min) / (criterion.max - criterion.min), 0, 1);
  return criterion.direction === "maximize" ? ratio : 1 - ratio;
}

function normalizedWeights(criteria, overrides = null) {
  const raw = criteria.map((criterion) => Math.max(0, overrides?.[criterion.id] ?? criterion.weight));
  const total = raw.reduce((sum, weight) => sum + weight, 0);
  if (!total) throw new RangeError("at least one criterion needs positive weight");
  return Object.fromEntries(criteria.map((criterion, index) => [criterion.id, raw[index] / total]));
}

function scoreValidatedModel(model, weightOverrides = null, valueOverrides = null) {
  const weights = normalizedWeights(model.criteria, weightOverrides);
  return model.alternatives.map((alternative) => {
    const contributions = model.criteria.map((criterion) => {
      const rawValue = valueOverrides?.[alternative.id]?.[criterion.id] ?? alternative.values[criterion.id].value;
      const normalizedValue = normalizePerformance(rawValue, criterion);
      return {
        criterionId: criterion.id,
        criterionName: criterion.name,
        normalizedValue: Number(normalizedValue.toFixed(6)),
        normalizedWeight: Number(weights[criterion.id].toFixed(6)),
        contribution: Number((normalizedValue * weights[criterion.id] * 100).toFixed(4)),
      };
    });
    return {
      alternativeId: alternative.id,
      name: alternative.name,
      color: alternative.color,
      score: Number(contributions.reduce((sum, contribution) => sum + contribution.contribution, 0).toFixed(4)),
      contributions,
    };
  }).sort((left, right) => right.score - left.score || left.alternativeId.localeCompare(right.alternativeId));
}

export function scoreAlternatives(input, weightOverrides = null) {
  return scoreValidatedModel(validateDecisionModel(input), weightOverrides);
}

function quantile(sortedValues, probability) {
  if (!sortedValues.length) return 0;
  const position = (sortedValues.length - 1) * probability;
  const lower = Math.floor(position);
  const upper = Math.ceil(position);
  if (lower === upper) return sortedValues[lower];
  return sortedValues[lower] + (sortedValues[upper] - sortedValues[lower]) * (position - lower);
}

function validateAnalysisOptions(supplied = {}) {
  const options = { ...DEFAULT_ANALYSIS_OPTIONS, ...supplied };
  if (!Number.isInteger(options.simulations) || options.simulations < 100 || options.simulations > 100000) throw new RangeError("simulations must be an integer from 100 to 100000");
  assertFinite("riskTolerance", options.riskTolerance, 0, 1);
  assertFinite("weightVolatility", options.weightVolatility, 0, 0.5);
  return options;
}

function robustIndex(summary, riskTolerance) {
  const regretSafety = clamp(100 - summary.expectedRegret, 0, 100);
  const cautious = summary.p10 * 0.4 + summary.meanScore * 0.25 + regretSafety * 0.25 + summary.probabilityBest * 100 * 0.1;
  const adventurous = summary.meanScore * 0.45 + summary.probabilityBest * 100 * 0.4 + summary.p10 * 0.1 + regretSafety * 0.05;
  return cautious * (1 - riskTolerance) + adventurous * riskTolerance;
}

export function runMonteCarlo(input, suppliedOptions = {}) {
  const model = validateDecisionModel(input);
  const options = validateAnalysisOptions(suppliedOptions);
  const random = new SeededRandom(options.seed);
  const count = model.alternatives.length;
  const scoreSamples = Array.from({ length: count }, () => []);
  const wins = new Array(count).fill(0);
  const regretSums = new Array(count).fill(0);
  const pairwiseWins = Array.from({ length: count }, () => new Array(count).fill(0));

  for (let simulation = 0; simulation < options.simulations; simulation += 1) {
    const sampledWeights = {};
    for (const criterion of model.criteria) {
      sampledWeights[criterion.id] = criterion.weight * Math.exp(random.normal() * options.weightVolatility);
    }
    const sampledValues = {};
    for (const alternative of model.alternatives) {
      sampledValues[alternative.id] = {};
      for (const criterion of model.criteria) {
        const evaluation = alternative.values[criterion.id];
        sampledValues[alternative.id][criterion.id] = clamp(
          evaluation.value + random.normal() * evaluation.uncertainty,
          criterion.min,
          criterion.max,
        );
      }
    }
    const scoresById = new Map(scoreValidatedModel(model, sampledWeights, sampledValues).map((entry) => [entry.alternativeId, entry.score]));
    const scores = model.alternatives.map((alternative) => scoresById.get(alternative.id));
    const bestScore = Math.max(...scores);
    const winnerIndex = scores.indexOf(bestScore);
    wins[winnerIndex] += 1;
    for (let left = 0; left < count; left += 1) {
      scoreSamples[left].push(scores[left]);
      regretSums[left] += bestScore - scores[left];
      for (let right = 0; right < count; right += 1) {
        if (left === right || scores[left] >= scores[right]) pairwiseWins[left][right] += 1;
      }
    }
  }

  const summaries = model.alternatives.map((alternative, index) => {
    const sorted = scoreSamples[index].sort((left, right) => left - right);
    const meanScore = sorted.reduce((sum, score) => sum + score, 0) / sorted.length;
    const summary = {
      alternativeId: alternative.id,
      name: alternative.name,
      color: alternative.color,
      probabilityBest: wins[index] / options.simulations,
      meanScore,
      p10: quantile(sorted, 0.1),
      median: quantile(sorted, 0.5),
      p90: quantile(sorted, 0.9),
      expectedRegret: regretSums[index] / options.simulations,
    };
    return { ...summary, robustIndex: robustIndex(summary, options.riskTolerance) };
  }).map((summary) => Object.fromEntries(Object.entries(summary).map(([key, value]) => [key, typeof value === "number" ? Number(value.toFixed(4)) : value])))
    .sort((left, right) => right.robustIndex - left.robustIndex || right.probabilityBest - left.probabilityBest || left.alternativeId.localeCompare(right.alternativeId));

  return {
    seed: String(options.seed),
    simulations: options.simulations,
    riskTolerance: options.riskTolerance,
    weightVolatility: options.weightVolatility,
    recommendation: summaries[0].alternativeId,
    summaries,
    pairwise: model.alternatives.map((alternative, left) => ({
      alternativeId: alternative.id,
      probabilities: Object.fromEntries(model.alternatives.map((other, right) => [other.id, Number((pairwiseWins[left][right] / options.simulations).toFixed(4))])),
    })),
  };
}

function winnerForWeights(model, weights) {
  return scoreValidatedModel(model, weights)[0].alternativeId;
}

export function analyzeSensitivity(input) {
  const model = validateDecisionModel(input);
  const factors = [0, 0.5, 1, 1.5, 2];
  const entries = model.criteria.map((criterion) => {
    const performances = model.alternatives.map((alternative) => normalizePerformance(alternative.values[criterion.id].value, criterion));
    const spread = Math.max(...performances) - Math.min(...performances);
    const winners = factors.map((factor) => {
      const weights = Object.fromEntries(model.criteria.map((entry) => [entry.id, entry.weight]));
      weights[criterion.id] = criterion.weight * factor;
      return { factor, winner: winnerForWeights(model, weights) };
    });
    return {
      criterionId: criterion.id,
      name: criterion.name,
      influence: spread * criterion.weight,
      winnerChanges: new Set(winners.map((entry) => entry.winner)).size - 1,
      winners,
    };
  });
  const maximum = Math.max(1, ...entries.map((entry) => entry.influence));
  return entries.map((entry) => ({ ...entry, influence: Number((entry.influence / maximum).toFixed(4)) }))
    .sort((left, right) => right.influence - left.influence || left.criterionId.localeCompare(right.criterionId));
}

export function findParetoFront(input) {
  const model = validateDecisionModel(input);
  const performances = new Map(model.alternatives.map((alternative) => [
    alternative.id,
    model.criteria.map((criterion) => normalizePerformance(alternative.values[criterion.id].value, criterion)),
  ]));
  const dominatedBy = {};
  for (const candidate of model.alternatives) {
    const candidateValues = performances.get(candidate.id);
    dominatedBy[candidate.id] = model.alternatives
      .filter((other) => other.id !== candidate.id)
      .filter((other) => {
        const otherValues = performances.get(other.id);
        return otherValues.every((value, index) => value >= candidateValues[index])
          && otherValues.some((value, index) => value > candidateValues[index]);
      })
      .map((other) => other.id);
  }
  return {
    front: model.alternatives.filter((alternative) => dominatedBy[alternative.id].length === 0).map((alternative) => alternative.id),
    dominatedBy,
    normalized: Object.fromEntries(performances),
  };
}

export function analyzeMinimaxRegret(input) {
  const model = validateDecisionModel(input);
  const normalized = new Map(model.alternatives.map((alternative) => [
    alternative.id,
    Object.fromEntries(model.criteria.map((criterion) => [
      criterion.id,
      normalizePerformance(alternative.values[criterion.id].value, criterion),
    ])),
  ]));
  const bestByCriterion = Object.fromEntries(model.criteria.map((criterion) => [
    criterion.id,
    Math.max(...model.alternatives.map((alternative) => normalized.get(alternative.id)[criterion.id])),
  ]));
  const summaries = model.alternatives.map((alternative) => {
    const regrets = model.criteria.map((criterion) => ({
      criterionId: criterion.id,
      criterionName: criterion.name,
      regret: Number(((bestByCriterion[criterion.id] - normalized.get(alternative.id)[criterion.id]) * 100).toFixed(4)),
    }));
    return {
      alternativeId: alternative.id,
      name: alternative.name,
      maximumRegret: Math.max(...regrets.map((entry) => entry.regret)),
      meanRegret: Number((regrets.reduce((sum, entry) => sum + entry.regret, 0) / regrets.length).toFixed(4)),
      worstCriterion: [...regrets].sort((left, right) => right.regret - left.regret || left.criterionId.localeCompare(right.criterionId))[0].criterionId,
      regrets,
    };
  }).sort((left, right) => left.maximumRegret - right.maximumRegret || left.meanRegret - right.meanRegret || left.alternativeId.localeCompare(right.alternativeId));
  return {
    recommendation: summaries[0].alternativeId,
    summaries,
    bestByCriterion,
  };
}

export function runStressTests(input) {
  const model = validateDecisionModel(input);
  const baseWinner = scoreValidatedModel(model)[0].alternativeId;
  const cases = model.criteria.map((criterion) => {
    const weights = Object.fromEntries(model.criteria.map((entry) => [entry.id, entry.weight]));
    weights[criterion.id] = 0;
    const ranking = scoreValidatedModel(model, weights);
    return { removedCriterion: criterion.id, removedName: criterion.name, winner: ranking[0].alternativeId, score: ranking[0].score, changed: ranking[0].alternativeId !== baseWinner };
  });
  return {
    baseWinner,
    stableShare: cases.filter((entry) => !entry.changed).length / cases.length,
    cases,
  };
}

export function analyzeDecision(input, suppliedOptions = {}) {
  const model = validateDecisionModel(input);
  const deterministic = scoreValidatedModel(model);
  const monteCarlo = runMonteCarlo(model, suppliedOptions);
  const sensitivity = analyzeSensitivity(model);
  const pareto = findParetoFront(model);
  const minimaxRegret = analyzeMinimaxRegret(model);
  const stress = runStressTests(model);
  const recommended = deterministic.find((entry) => entry.alternativeId === monteCarlo.recommendation);
  const strongest = [...recommended.contributions].sort((left, right) => right.contribution - left.contribution)[0];
  const weakest = [...recommended.contributions].sort((left, right) => left.normalizedValue - right.normalizedValue)[0];
  return {
    version: 1,
    model,
    deterministic,
    monteCarlo,
    sensitivity,
    pareto,
    minimaxRegret,
    stress,
    explanation: {
      recommendation: monteCarlo.recommendation,
      strongestCriterion: strongest.criterionId,
      strongestContribution: strongest.contribution,
      weakestCriterion: weakest.criterionId,
      weakestPerformance: weakest.normalizedValue,
    },
  };
}

export function clonePreset(key) {
  const preset = SCENARIO_PRESETS[key];
  if (!preset) throw new TypeError(`unknown scenario: ${key}`);
  return JSON.parse(JSON.stringify(preset.model));
}
