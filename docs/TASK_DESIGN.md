# Designing a došašće++ task

A task is an NP-hard optimisation problem in Croatian Christmas dress. Everyone gets the same input file and submits a text answer in a specified format. A public formula scores it: invalid = 0, valid = 1 to 100,000. Easy to start, impossible to finish.

Statement template: [TASK_SKELETON.md](TASK_SKELETON.md).

## Rules

1. **NP-hard core, no near-exact method.** If CP-SAT, Gurobi, LKH or a PTAS gets close, it's not our task.
2. **Total vs worst case.** Pair an easy total (total happiness) with a bottleneck (unhappiest pair). The total is easy and the worst case breaks greedy.
3. **Every well-formed answer is valid.** A permutation, a string of letters. No capacity, budget or coverage rules. Make them penalties instead.
4. **Exact, not too complex format.** Input and output are fully specified: lines, separators, value ranges. Nesting is fine if a beginner can still parse and write it in a few lines of code.
5. **Beginners score in 10 minutes.** Identity permutation or majority letter already earns real points.
6. **Cheap local moves.** A swap is re-scored in O(1)–O(n), so simulated annealing runs millions of moves and the leaderboard keeps moving.
7. **Primary-school maths.** Floats are fine, but every intermediate step is rounded to 4 decimals. The statement says so and the tester does exactly that.

## Reference tasks

- **Prioritetne liste želja (2024).** 1000 wish lists of 100 letters, write one list closest to all of them. Majority letter solves the total instantly. The worst-served child is genuinely hard.
- **Božićna fotografija patuljaka (2025).** 1000 elves on a 10×100 grid, asymmetric 0–100 liking. Quadratic assignment: hard even to approximate. A swap only touches neighbours.

## Failures

| Task | What went wrong |
|---|---|
| Djedove saonice 2025/2 | Single objective, bound nearly reachable, swap search hits 99.5% in seconds. Greedy and valid answers scored 0. |
| Vilenjaci 2024/3 | Single objective, near-formula optimum, top 3 within 0.25%. |
| Dostava poklona 2025/3 | Balance term maxed for free. Overfilled sleigh = 0. |
| Advent u Zagrebu 2024/2 | No public formula or checker. 11 finishers. |
| Liste želja 2024/1 | "70/30" weights, but 1 unit of worst-case = 700 pts and the whole total range = 964 pts. Resized mid-contest. |

## Good cores

| Use | Avoid |
|---|---|
| Layouts on a grid/graph (QAP) | Partition, knapsack, subset sum |
| TSP/VRP plus a twist solvers ignore | Plain TSP/VRP |
| Soft-conflict colouring/assignment | Matching, flow, shortest path |
| Spin glass, max-cut | Greedy-optimal problems |
| Scheduling with set-up times | Objectives separable per element |
| Designing guesses/tests | Anything a solver finishes unmodified |

## Scoring

- `score = 1 + 99999 * Σ wᵢ·qᵢ`, each `qᵢ ∈ [0,1]` (larger is better), `Σ wᵢ = 1`.
- Normalisation bounds come from a script shipped with the task. State which are proven. Never cap at the author's best.
- Write down the exchange rate `wᵢ / rangeᵢ`, e.g. "1 min-happiness = 945 total-happiness". Confirm it's what you want.
- The smallest meaningful improvement must change the score at 2 decimals. Ties go to the earlier submission.

## Hardness evidence

A huge search space only rules out brute force: Saonice had 10^571 answers and was still solved. Test the actual file. Put this in your author notes:

```text
Problem:       maximise f(x) over x ∈ F(I)
Search space:  |F(I)| ≈ 10^…
Upper bound:   … (how proven)
Best found:    … (method, hours)
Gap:           …%
Exact solver:  CP-SAT/Gurobi, … hours, gap not closed
```

## Calibration

Fill this in for the official input:

| Method | Raw objectives | Points per term | Total | CPU time |
|---|---|---|---|---|
| Trivial valid | | | | |
| Greedy | | | | |
| Greedy per objective alone | | | | |
| SA / local search | | | | |
| Author's best | | | | |

Pass when: trivial > 1 pt, each row clearly beats the previous one, the author's best stays well below 100,000, single-objective methods lose to combined ones, and the worst-case term still moves among strong answers.

## Deliverables

- `dosasce-backend/problem/{year}/{n}/`: `input.txt`, `tester.py` (input from cwd, answer from stdin, **fully validates**, prints `.2f`, non-zero exit on invalid, < 1 s), `sanitize.py` (`sanitize(s)` raises `Exception(msg)`, limits read from `input.txt`).
- `public/problem-assets/{year}/{n}/`: `cover.png`, `input.txt`, the same `tester.py`.
- `src/config/data.ts` TS sanitize, `page.mdx` from [TASK_SKELETON.md](TASK_SKELETON.md), DB row with `starts_at`/`ends_at`.
- Author notes: `generator.py` + seed, bounds script, calibration table.

## Release

- [ ] Prototype: generator, scorer, trivial + greedy + SA.
- [ ] Spend an evening attacking it with a solver. If it nears the bound, change the task.
- [ ] Calibration passes.
- [ ] Someone who hasn't seen the drafts builds a valid answer from the statement alone.
- [ ] Worked example matches `tester.py`.
- [ ] ~1k mutated answers: TS sanitize, `sanitize.py` and `tester.py` agree.
- [ ] Input, formula and tester frozen before start. Any fix is announced and everything is rejudged.
