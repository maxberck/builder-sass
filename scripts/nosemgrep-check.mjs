// Fails on a semgrep suppression without a rule id and a reason: only `nosemgrep: <rule-id> -- <reason>` is allowed.
// A bare `nosemgrep` silences every rule on its line, including the ones added later.
import { execFileSync } from "node:child_process";

let out = "";
try {
  out = execFileSync("git", ["grep", "-nIE", "(//|#|/\\*)[[:space:]]*nosemgrep", "--", ".", ":!.semgrep/", ":!.claude/"], { encoding: "utf8" });
} catch (e) {
  if (e.status !== 1) throw e; // 1 = no match
}
const bad = out.split("\n").filter((line) => line && !/nosemgrep:\s*[\w.-]+(,\s*[\w.-]+)*\s+--\s+\S/.test(line));
if (bad.length) {
  console.error(`nosemgrep without "<rule-id> -- <reason>":\n${bad.join("\n")}`);
  process.exit(1);
}
console.log("nosemgrep ok");
