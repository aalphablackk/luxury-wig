// Exercise the same anonymous REST request as the page, against the real emulator.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const { execFileSync } = require("node:child_process");

async function checkPreview() {
  assert.equal(process.env.GCLOUD_PROJECT, "demo-bceehairluxe");
  assert.equal(process.env.FIRESTORE_EMULATOR_HOST, "127.0.0.1:8080");
  const location = new URL("http://localhost:5000/?emulator=1");
  const notice = {};
  const document = { body: {}, getElementById: () => notice, querySelectorAll: () => [] };
  const context = vm.createContext({
    window: { location }, document, URLSearchParams, fetch, AbortController, setTimeout, clearTimeout,
  });
  for (const file of ["products", "options", "firestore-preview"]) {
    vm.runInContext(fs.readFileSync("public/js/" + file + ".js", "utf8"), context);
  }
  const products = vm.runInContext("products", context);
  const original = JSON.stringify(products);
  const expected = JSON.parse(original);
  const wave = expected.find((item) => item.id === "wave");
  wave.variants[0].price = 91000;
  wave.variants[0].stock = 2;

  for (const address of ["https://shop.example/?emulator=1", "http://localhost:5000/"]) {
    assert.equal(context.previewEnabled(new URL(address)), false);
  }
  for (const [mode, message] of [
    ["private", /Access denied/], ["invalid", /Unexpected product/], ["published", /loaded/],
  ]) {
    execFileSync(process.execPath, ["tests/firestore/seed.js", mode], { timeout: 20000 });
    let renders = 0;
    await context.startShop(() => { renders += 1; });
    assert.equal(renders, 1);
    assert.equal(document.body.inert, false);
    assert.match(notice.textContent, message);
    assert.equal(JSON.stringify(products), mode === "published" ? JSON.stringify(expected) : original);
    console.log("PASS", mode, "preview and all eight products");
  }
}

checkPreview().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
