# Decision Prism Lab

Decision Prism is an explainable multi-criteria decision laboratory. It starts
with visible weighted utility, then perturbs uncertain values and priorities
across thousands of seeded Monte Carlo futures. The result is not only “which
option scores highest?” but also:

- how often each option wins;
- its P10–P90 outcome interval;
- how much value is lost when it is not the best choice;
- which assumptions can change the recommendation;
- whether another option dominates it on every criterion.

Everything runs locally in the browser with zero runtime dependencies.

## Highlights

- benefit and cost criteria with explicit scales and editable weights;
- per-option estimates plus standard-deviation uncertainty;
- deterministic Monte Carlo analysis with 1,000–10,000 futures;
- risk-attitude-aware robust recommendation;
- win probability, expected regret, downside P10, and stress stability;
- tornado sensitivity analysis and leave-one-criterion-out stress tests;
- pairwise head-to-head probability matrix;
- Pareto-efficiency map with selectable axes;
- minimax-regret analysis for limiting worst-case opportunity loss;
- visible weighted-score composition;
- three complete scenarios and support for custom options;
- JSON import/export with the model and full diagnostic output;
- 18 Node-native regression tests.

## Run locally

Serve the ES modules over HTTP:

```bash
python -m http.server 4173
```

Then open <http://127.0.0.1:4173>.

## Test and reproduce

Node.js 20 or newer is sufficient:

```bash
npm test
npm run example
```

The example performs 10,000 seeded simulations of the technology architecture
scenario and writes the model, options, and complete result to
[`examples/technology-decision.json`](examples/technology-decision.json).

## Project structure

```text
src/decision-engine.js       validation, utility, simulation, regret, sensitivity, Pareto
src/app.js                   browser state, editing, rendering, import/export
tests/decision-engine.test.js
scripts/generate-example.mjs
examples/technology-decision.json
docs/methodology.md
```

## Important boundary

Decision Prism is a decision-support prototype, not an oracle. The probability
of winning is conditional on the values, uncertainty ranges, scales, weights,
and independent-normal sampling assumptions entered into the model. It is not
an empirical probability that the real-world option will succeed.

Use the sensitivity and stress views to challenge assumptions, then combine the
output with domain evidence and stakeholder judgment. See
[`docs/methodology.md`](docs/methodology.md) for the formulas and limitations.

Created with AI assistance as a transparent creative-coding portfolio project.
