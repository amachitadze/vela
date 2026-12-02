// Adds a random SESSION_SECRET to the Vercel project (Production + Preview).
// Works on Windows without PowerShell script permissions (uses npx.cmd).
// Usage (in the project folder): node scripts/add-session-secret.mjs
import { randomBytes } from "node:crypto"
import { spawnSync } from "node:child_process"

const npx = process.platform === "win32" ? "npx.cmd" : "npx"
const secret = randomBytes(32).toString("hex")

for (const env of ["production", "preview"]) {
  const r = spawnSync(npx, ["--yes", "vercel@latest", "env", "add", "SESSION_SECRET", env, "--force"], {
    input: secret,
    encoding: "utf8",
    shell: process.platform === "win32",
  })
  const out = (r.stdout || "") + (r.stderr || "")
  const ok = r.status === 0
  console.log(`${ok ? "✓" : "✗"} SESSION_SECRET -> ${env}${ok ? "" : "\n" + out.split("\n").slice(-6).join("\n")}`)
}
console.log("\nDone. The secret was not shown or saved anywhere else.")
