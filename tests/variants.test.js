// Run from the project root with node tests/variants.test.js. No packages needed.
// Node's vm loads the ordinary page scripts together. These test doubles stand in
// for browser storage and the minimum document used during startup.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const files = ["products", "shop", "bag", "details", "order"];
const scripts = files.map((name) => fs.readFileSync("public/js/" + name + ".js", "utf8"));
const stored = {
  "luxury-bag": '["wave","bob","bob","removed",null]',
  "luxury-saved": '["wave","wave","removed"]',
};
const context = {
  assert,
  fs,
  stored,
  localStorage: {
    getItem: (key) => stored[key],
    setItem: (key, value) => { stored[key] = value; },
  },
  window: { addEventListener() {} },
  document: {
    getElementById: () => ({ addEventListener() {} }),
    querySelectorAll: () => [],
  },
};

function runChecks() {
  const wave = wigs.find((wig) => wig.id === "wave");
  const black = findVariant(wave, "Natural black", "18");
  const brown = findVariant(wave, "Chestnut brown", 18);
  const sold = findVariant(wave, "Natural black", 20);
  assert.equal(black.price, 105000);
  assert.equal(brown.price, 115000);
  assert.equal(sold.stock, 0);
  assert.equal(matchingOptions(wave, "Chestnut brown", "20").length, 0);
  assert.equal(matchingOptions(wave, "Natural black", "22").length, 0);
  assert.equal(offerFor(wave).price, 85000);
  assert.equal(offerFor(wave, [sold]).soldOut, true);
  assert.equal(bagQuantity("bob-black-10"), 2);
  assert.equal(bagQuantity(sold.id), 1);
  assert.equal(saved.length, 1);
  assert.equal(buildOrder(bag), undefined);

  const ids = [];
  wigs.forEach((wig) => {
    wig.variants.forEach((option) => {
      assert.ok(!ids.includes(option.id));
      ids.push(option.id);
      assert.ok(fs.existsSync("public/" + photo(wig, false, option)));
      assert.ok(Number.isInteger(option.stock) && option.stock >= 0);
      assert.ok(Number.isFinite(option.price) && option.price > 0);
    });
  });

  // Skip rendering while testing the real quantity and persistence functions.
  showBag = function () {};
  bag = [];
  addToBag(black.id, 2);
  addToBag(brown.id);
  addToBag(black.id, 2);
  addToBag(sold.id);
  assert.equal(bag.length, 2);
  assert.equal(bagQuantity(black.id), 2);
  const draft = buildOrder(bag);
  assert.ok(draft.message.startsWith("Hello bcee_hairluxe,"));
  assert.ok(draft.message.includes("₦325,000"));
  assert.ok(draft.message.includes("/images/wave.webp"));
  assert.ok(draft.message.includes("/images/wave-chestnut.webp"));
  assert.equal(draft.pictures.length, 2);
  assert.ok(!draft.message.includes("localhost"));
  assert.equal(buildOrder([{ id: brown.id, quantity: -1 }]), undefined);
  assert.equal(buildOrder([{ id: brown.id, quantity: 3 }]), undefined);
  assert.equal(buildOrder([{ id: "missing", quantity: 1 }]), undefined);

  black.price = 110000;
  assert.ok(buildOrder(restoreBag()).message.includes("₦335,000"));
  black.stock = 1;
  assert.equal(buildOrder(restoreBag()), undefined);
  removeOne(black.id);
  removeOne(black.id);
  assert.equal(bag.length, 1);
  assert.equal(bag[0].id, brown.id);
  assert.deepEqual(Object.keys(bag[0]), ["id", "quantity"]);
  stored["luxury-bag"] = "invalid JSON";
  assert.equal(restoreBag().length, 0);
}

vm.runInNewContext(scripts.join("\n") + "\n(" + runChecks.toString() + ")()", context);
console.log("PASS: photos, filters, variants, saved data, stock, prices and order drafts");
