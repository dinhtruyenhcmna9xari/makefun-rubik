// main.ts - entry program: solve 10 cube instances in one run (at most 60 s).
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { buildTables } from "./cube.js";
import { solveCube } from "./solve.js";
const inputDir = process.env.MAKEFUN_INPUT_DIR || "/input";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
buildTables();
const deadline = Date.now() + 54000;
for (let n = 1; n <= 10; n++) {
  const id = "i" + String(n).padStart(3, "0");
  mkdirSync(`${outputDir}/${id}`, { recursive: true });
  let cube = "";
  try { cube = readFileSync(`${inputDir}/${id}/cube.txt`, "utf8").trim(); } catch { cube = ""; }
  let sol = "";
  if (cube) {
    const remain = 11 - n;
    const budget = Math.max(800, Math.min(6000, Math.floor((deadline - Date.now()) / remain)));
    try { sol = solveCube(cube, Date.now() + budget) || ""; } catch { sol = ""; }
  }
  writeFileSync(`${outputDir}/${id}/solution.txt`, sol ? sol + "\n" : "");
}
