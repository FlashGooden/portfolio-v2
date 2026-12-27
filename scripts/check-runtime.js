const { spawnSync } = require("child_process")
const { readFileSync } = require("fs")
const { join } = require("path")
const { packageManager } = require("../package.json")

const expectedNode = readFileSync(join(__dirname, "../.nvmrc"), "utf8").trim()
const expectedNpm = packageManager.split("@")[1]
const npm = spawnSync("npm --version", { shell: true, encoding: "utf8" })
const actualNpm = npm.status === 0 ? npm.stdout.trim() : "unavailable"

if (process.versions.node !== expectedNode || actualNpm !== expectedNpm) {
  console.error(`Expected Node ${expectedNode} and npm ${expectedNpm}.`)
  console.error(`Found Node ${process.versions.node} and npm ${actualNpm}.`)
  console.error(
    "Run nvm install && nvm use in the repository root and check your PATH."
  )
  console.error(
    `If only npm differs, run npm install -g npm@${expectedNpm}. nvm does not reset it.`
  )
  process.exitCode = 1
}
