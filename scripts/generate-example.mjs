import { mkdir, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { analyzeDecision, clonePreset } from "../src/decision-engine.js";

const here = dirname(fileURLToPath(import.meta.url));
const output = resolve(here, "../examples/technology-decision.json");
const options = { seed: "portfolio-example-20260723", simulations: 10000, riskTolerance: 0.4, weightVolatility: 0.12 };
const analysis = analyzeDecision(clonePreset("technology"), options);
const payload = {
  generatedBy: "npm run example",
  generatedFor: "Decision Prism technology architecture scenario",
  options,
  analysis,
};

await mkdir(dirname(output), { recursive: true });
await writeFile(output, `${JSON.stringify(payload, null, 2)}\n`, "utf8");
const winner = analysis.monteCarlo.summaries.find((entry) => entry.alternativeId === analysis.monteCarlo.recommendation);
console.log(`Example written to ${output}`);
console.log(JSON.stringify({ recommendation: winner.name, probabilityBest: winner.probabilityBest, robustIndex: winner.robustIndex, paretoFront: analysis.pareto.front }, null, 2));
