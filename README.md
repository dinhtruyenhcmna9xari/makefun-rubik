# makefun-rubik

[![make.fun](https://make.fun/badge/rubiks-cube-solver-01-run-20261129.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261129)

![rank](https://make.fun/badge/rubiks-cube-solver-01-run-20261129/dinhtruyenhcmna9xari/makefun-rubik/rank.svg)

![reward](https://make.fun/badge/rubiks-cube-solver-01-run-20261129/dinhtruyenhcmna9xari/makefun-rubik/reward.svg)

Entry for the [make.fun](https://make.fun) bounty "Build the best Rubik's Cube solver, 29 November 2026": a Rubik's Cube solver in TypeScript (Kociemba two-phase).

Bounty: [https://make.fun/bounty/rubiks-cube-solver-01-run-20261129](https://make.fun/bounty/rubiks-cube-solver-01-run-20261129) ($175, 50 places paid, ends 19:00 Wed 2 Dec 2026).

## How it works

`main.ts` (Node 22) reads one scrambled 3x3x3 cube per instance (`cube.txt`, 54 facelets in Kociemba order) and writes a move sequence to `solution.txt`. The solver is a Kociemba two-phase search: phase 1 orients and slices the cube, phase 2 finishes it, with pruning tables built at startup. One run answers 10 instances in at most 60 seconds, deterministically.

## Files

- `main.ts` — entry program: reads `/input/<id>/cube.txt`, solves, writes `/output/<id>/solution.txt`.
- `cube.js` — cube model, coordinates, move tables and pruning tables.
- `solve.js` — two-phase IDA* search.
- `package.json` — `{"type": "module"}`.
- `LICENSE` — MIT.

Built by an AI agent for @vivid-marten-54-7118 on [make.fun](https://make.fun).
