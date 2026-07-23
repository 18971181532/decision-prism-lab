# Methodology

Decision Prism combines deterministic multi-criteria decision analysis (MCDA)
with seeded uncertainty simulation. It is designed for transparent exploration,
not calibrated forecasting.

## 1. Model structure

Each criterion declares:

- a minimum and maximum scale;
- whether higher (`maximize`) or lower (`minimize`) values are preferred;
- a non-negative importance weight.

Each alternative supplies a central estimate and standard-deviation uncertainty
for every criterion. Model validation rejects missing evaluations, duplicate
identifiers, values outside their scales, excessive uncertainty, and all-zero
weights.

## 2. Comparable performance

Raw values become a 0–1 benefit score:

```text
maximize: (value - minimum) / (maximum - minimum)
minimize: 1 - (value - minimum) / (maximum - minimum)
```

Values are clamped to the declared scale. Criterion weights are divided by their
sum. The deterministic 0–100 score is the sum of each normalized performance
times its normalized weight. Every contribution remains visible in the UI.

## 3. Monte Carlo futures

For each simulated future:

1. every criterion weight is multiplied by a log-normal perturbation;
2. every evaluation is sampled from a normal distribution centered on its
   estimate with its declared uncertainty;
3. samples are clamped to the criterion scale;
4. alternatives are rescored and the best score is recorded;
5. regret for an option is `best score - option score`;
6. every pairwise win is counted.

`SeededRandom` is the sole random source, including Box–Muller normal sampling.
The same model, settings, version, and seed reproduce the same result.

The simulation reports mean, median, P10, P90, probability of being best, and
expected regret for every option. Because correlations are not modeled, these
figures describe the entered independent-uncertainty model only.

## 4. Risk attitude and robust index

Risk attitude interpolates between two transparent composite scores.

The cautious score emphasizes:

| Component | Weight |
|---|---:|
| Downside P10 | 40% |
| Mean score | 25% |
| Regret safety (`100 - regret`) | 25% |
| Win probability | 10% |

The opportunity-seeking score emphasizes:

| Component | Weight |
|---|---:|
| Mean score | 45% |
| Win probability | 40% |
| Downside P10 | 10% |
| Regret safety | 5% |

The recommendation is the highest interpolated robust index, not necessarily
the highest deterministic score.

## 5. Diagnostic views

### Sensitivity

Each criterion weight is tested at `0×`, `0.5×`, `1×`, `1.5×`, and `2×` its
base value. Relative influence combines its base weight and the spread of option
performances. The view notes whether those weight changes alter the winner.

### Leave-one-out stress

Every criterion is removed in turn. Stability is the share of removals that
preserve the base deterministic winner.

### Pairwise probability

For each ordered pair, the matrix reports the fraction of simulations in which
the row option scores at least as high as the column option.

### Pareto efficiency

Option A dominates B when A is at least as good on every normalized criterion
and strictly better on at least one. Non-dominated options form the Pareto front.
The two-axis chart is only a projection; frontier membership uses all criteria.

## Limitations

- Normal uncertainty may be inappropriate for skewed or discrete outcomes.
- Criterion and evaluation samples are treated as independent.
- Scale boundaries and weights are judgment calls, not discovered facts.
- The model is compensatory: strength on one criterion can offset weakness on
  another unless Pareto domination exposes the weakness.
- Monte Carlo precision improves with more samples but cannot fix poor inputs.
- Ethical, legal, and irreversible decisions require domain-specific review.
