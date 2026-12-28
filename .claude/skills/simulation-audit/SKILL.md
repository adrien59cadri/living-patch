---
name: simulation-audit
description: Use to reproduce, compare or investigate LivingPatch simulation outcomes and performance across versions. Use game-balancing for tuning decisions and game-development for rule edits.
---

# Audit a simulation change

State one falsifiable expectation. Record commit, rules, enabled packs, sample size and runtime. From the root, use distinct output paths for each revision.

```sh
SAMPLES=1 npm run --silent audit:simulation > /tmp/patch-smoke.json
node app/sim/audit/report.mjs < /tmp/patch-smoke.json
```

Start with the smoke sample. For broader claims remove the override and use the same sample on both revisions. For timing or food web experiments run `npm run --silent audit:probes` separately on an idle machine. See [baseline limitations](../../../docs/simulation-audit.md).

- Pair runs by place, mode, seed and policy. Report missing pairs, rules changes and changed starting deals. Check that the compared policies still take equivalent actions. A seed alone cannot guarantee that.
- Report denominators, per-place changes and the largest regressions. Separate measured outcomes, likely causes and open questions. Use [balance guidance](../game-balancing/SKILL.md) for strategy comparisons.
- Give one reproduction with seed, policy, mode, place, rules, turn and expected versus observed result. Include a verified [replay code](../../../docs/simulation.md#reading-a-debug-log) when available. The audit summary alone cannot reconstruct arbitrary player moves.
- Reduce a confirmed defect to a focused test when fixing it. Keep generated runs outside the commit.
