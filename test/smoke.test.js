const assert = require("node:assert/strict")
const { spawn } = require("node:child_process")
const { existsSync } = require("node:fs")
const { createInterface } = require("node:readline")
const { after, before, test } = require("node:test")

const host = "127.0.0.1"
const port = "9046"
const origin = `http://${host}:${port}`

assert.ok(
  existsSync("public/index.html"),
  "Missing production build. Run npm run build first."
)

const server = spawn(
  process.execPath,
  [require.resolve("gatsby/cli.js"), "serve", "--host", host, "--port", port],
  {
    env: { ...process.env, FORCE_COLOR: "0" },
    stdio: ["ignore", "pipe", "inherit"],
    timeout: 30000,
  }
)
after(() => {
  server.kill()
})

before(async () => {
  // Only test the server we just started, even if another process owns this port.
  for await (const line of createInterface({ input: server.stdout })) {
    if (line.includes(origin)) return
    if (line.includes("already running")) break
  }
  assert.fail(
    `Gatsby could not serve ${origin}. Check port ${port} and the build output.`
  )
})

/** @param {string} path */
async function get(path) {
  const response = await fetch(origin + path, {
    redirect: "manual",
    signal: AbortSignal.timeout(5000),
  })
  assert.equal(response.status, 200, `GET ${path} returned ${response.status}`)
  return response
}

test("/ serves the homepage and its hero and project data", async () => {
  const html = await (await get("/")).text()
  assert.match(html, /<title[^>]*>Troy Gooden \| Web Developer<\/title>/)

  // The homepage initially renders an animated loader. Gatsby supplies the content as JSON.
  const page = await (await get("/page-data/index/page-data.json")).json()
  assert.equal(page.path, "/")
  assert.equal(
    page.result.data.hero.edges[0].node.frontmatter.name,
    "Troy Gooden"
  )
  assert.ok(
    page.result.data.projects.edges.length > 0,
    "Homepage has no projects"
  )
})

test("/archive/ serves a project table with at least one project", async () => {
  const html = await (await get("/archive/")).text()
  assert.match(html, /<h1[^>]*>Archive<\/h1>/)
  assert.match(html, /<tbody>.*?<td class="title">[^<]+<\/td>/s)
})
