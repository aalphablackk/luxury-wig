// Run inside the Firebase Hosting emulator from the repository root.
// This script checks only the local server. It never publishes the shop.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const address = "http://127.0.0.1:5000";

async function checkFile(url, file) {
  const response = await fetch(address + url);
  assert.equal(response.status, 200, url);
  const received = Buffer.from(await response.arrayBuffer());
  const expected = fs.readFileSync(path.join("public", file));
  assert.ok(received.equals(expected), "Unexpected content for " + url);
}

async function checkHosting() {
  await checkFile("/", "index.html");
  for (const route of ["/admin", "/admin/", "/admin.html?emulator=1"]) {
    await checkFile(route, "admin.html");
  }
  console.log("PASS: admin routes and existing bookmark");
  const files = fs.readdirSync("public", { recursive: true });
  let count = 0;
  for (const file of files) {
    if (!fs.statSync(path.join("public", file)).isFile()) continue;
    const url = "/" + file.split(path.sep).join("/");
    await checkFile(url, file);
    count += 1;
  }
  console.log("PASS: homepage and " + count + " storefront files");

  // A missing path must not silently return the homepage.
  for (const url of ["/docs/HANDOFF.md", "/tests/variants.test.js", "/firebase.json", "/firestore.rules", "/tests/firestore/rules.test.js", "/missing.html", "/admin/missing"]) {
    const response = await fetch(address + url);
    assert.equal(response.status, 404, url);
  }
  console.log("PASS: documentation, tests, config and unknown pages return 404");
}

checkHosting().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
