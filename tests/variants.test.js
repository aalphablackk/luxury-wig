// Run from the project root with node tests/variants.test.js. No packages needed.
// Node's vm loads the ordinary page scripts together. These test doubles stand in
// for browser storage and the minimum document used during startup.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const files = ["store", "profile", "branding", "products", "options", "shop", "bag", "details", "order"];
const scripts = files.map((name) => fs.readFileSync("public/js/" + name + ".js", "utf8"));
const stored = {
  "luxury-bag": '["wave","bob","bob","removed",null]',
  "luxury-saved": '["wave","wave","removed"]',
};
const context = {
  assert,
  fs,
  stored,
  URL,
  localStorage: {
    getItem: (key) => stored[key],
    setItem: (key, value) => { stored[key] = value; },
  },
  window: { addEventListener() {} },
  document: {
    addEventListener() {},
    baseURI: "https://shop.example/index.html",
    getElementById: () => ({ addEventListener() {}, replaceChildren() {} }),
    querySelectorAll: () => [],
  },
};

function runChecks() {
  const wave = products.find((product) => product.id === "wave");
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

  // Start with a clean wishlist. Save Body Wave before choosing its length.
  saved = [];
  const style = offerFor(wave).key;
  const chestnut = offerFor(wave, matchingOptions(wave, "Chestnut brown")).key;
  saveLook(style);
  assert.equal(restoreWishlist()[0], style);
  assert.equal(offerFromKey(style).exact, false);
  saveLook(style);
  assert.equal(saved.length, 0);

  saveLook(style);
  saveLook(black.id);
  assert.equal(saved.length, 1);
  assert.equal(saved[0], black.id);
  assert.equal(savedForCard(chestnut).length, 0);
  saveLook(brown.id);
  assert.equal(savedForCard(style).length, 2);
  assert.equal(savedForCard(chestnut).length, 1);
  assert.equal(restoreWishlist().length, 2);
  saveLook(chestnut);
  assert.equal(saved[0], black.id);
  assert.equal(saved.length, 1);
  assert.equal(offerFromKey("missing"), undefined);
  assert.equal(offerFromKey("wave-black-18,bob-black-10"), undefined);

  // Test the same Honey Straight photo under different storefront addresses.
  const honey = [{ id: "honey-brown-22", quantity: 1 }];
  document.baseURI = "http://127.0.0.1:5500/index.html#shop";
  const local = buildOrder(honey);
  assert.ok(local.withLinks.endsWith("http://127.0.0.1:5500/images/honey.webp"));
  assert.ok(!local.message.includes("http://"));

  document.baseURI = "https://shop.example/public/catalogue.html?sort=low#home";
  assert.ok(buildOrder(honey).withLinks.endsWith("https://shop.example/public/images/honey.webp"));

  document.baseURI = "file:///C:/private/shop/index.html";
  const offline = buildOrder(honey);
  assert.equal(offline.withLinks, offline.message);
  assert.ok(!offline.message.includes("file:"));

  document.baseURI = "https://shop.example/catalogue.html";
  assert.ok(buildOrder(honey).withLinks.endsWith("https://shop.example/images/honey.webp"));
  const ids = [];
  products.forEach((product) => {
    product.variants.forEach((option) => {
      assert.ok(!ids.includes(option.id));
      ids.push(option.id);
      assert.ok(fs.existsSync("public/" + photo(product, false, option)));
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
  assert.ok(draft.withLinks.includes("/images/wave.webp"));
  assert.ok(draft.withLinks.includes("/images/wave-chestnut.webp"));
  assert.ok(!draft.message.includes("https://"));
  assert.ok(draft.withLinks.startsWith(draft.message));
  assert.equal(draft.pictures.length, 2);
  const twoLengths = buildOrder([{ id: black.id, quantity: 1 }, { id: "wave-black-16", quantity: 1 }]);
  assert.equal(twoLengths.withLinks.split("wave.webp").length - 1, 1);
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
