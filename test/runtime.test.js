const assert = require("node:assert/strict")
const { spawnSync } = require("node:child_process")
const { test } = require("node:test")

test("setup stops with recovery instructions if npm is missing", () => {
  const result = spawnSync(process.execPath, ["scripts/check-runtime.js"], {
    encoding: "utf8",
    env: { ...process.env, PATH: "" },
  })
  assert.equal(result.status, 1)
  assert.match(result.stderr, /npm unavailable/)
  assert.match(result.stderr, /nvm install/)
})
