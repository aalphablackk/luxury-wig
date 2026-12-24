// Run with node tests/store.test.js. Use small stand-ins for page elements.
// This checks script order and behaviour, not CSS or real browser rendering.
const fs = require("node:fs");
const vm = require("node:vm");
const assert = require("node:assert/strict");

function element() {
  return {
    value: "", textContent: "", innerHTML: "", children: [], options: [{}],
    style: {}, dataset: {}, classList: { toggle() {}, remove() {} },
    addEventListener() {}, focus() {}, showModal() {}, querySelectorAll: () => [],
    querySelector: element,
    append(...items) { this.children.push(...items); },
    appendChild(item) { this.append(item); },
    replaceChildren() { this.children = []; },
    get childElementCount() { return this.children.length; },
    setAttribute(key, value) { this[key] = String(value); },
    insertAdjacentHTML(where, html) { this.innerHTML += html; },
  };
}

function loadPage(page, storage) {
  const html = fs.readFileSync("public/" + page + ".html", "utf8");
  const nodes = {};
  const logos = [element(), element()];
  const document = {
    baseURI: "https://shop.example/" + page + ".html",
    addEventListener() {},
    createElement: element,
    querySelectorAll: (selector) => selector === ".logo" ? logos : [],
    getElementById(id) {
      if (id === "rail" && page !== "index") return null;
      if (!nodes[id]) nodes[id] = element();
      return nodes[id];
    },
  };
  document.getElementById("views").append(element(), element());
  const context = vm.createContext({
    document, logos, assert, URL, clearTimeout, clearInterval, navigator: {},
    window: { addEventListener() {}, location: { hostname: "shop.example" } },
    localStorage: { getItem: (key) => storage[key], setItem: (key, value) => storage[key] = value },
  });
  for (const [, file] of html.matchAll(/<script src="([^"]+)" defer>/g)) {
    vm.runInContext(fs.readFileSync("public/" + file, "utf8"), context, { filename: file });
  }
  return (code) => vm.runInContext(code, context);
}

function checkShop() {
  assert.ok(document.title.includes("bcee_hairluxe"));
  assert.equal(byId("socials").hidden, true);
  assert.equal(orderNumber("08012345678"), "");
  assert.equal(orderNumber("+12025550123?text=x"), "");
  assert.equal(profileLink("TikTok", "javascript:alert(1)"), "");
  assert.equal(profileLink("Instagram", "https://instagram.com.example.org/shop"), "");
  assert.equal(shopName({name:"  "}), "Shop");

  Object.assign(store, {
    name: "Ada & Co",
    instagram: "https://www.instagram.com/example/", facebook: "http://facebook.com/example",
  });
  renderBrand(store);
  assert.ok(document.title.includes("Ada & Co"));
  assert.ok(logos.every((logo) => logo.textContent === store.name));
  assert.equal(byId("socials").children.length, 1);
  assert.equal(byId("socials").children[0].href, store.instagram);
  store.instagram = "";
  renderBrand(store);
  assert.equal(byId("socials").hidden, true);

  // Replace the stock and option definitions without modifying the shopping functions.
  catalogue.first = { key: "finish", label: "Finish", plural: "finishes" };
  catalogue.second = { key: "size", label: "Size", plural: "sizes", unit: "", symbol: "" };
  const shoe = {
    id: "shoe", name: "Trainer", variants: [
      { id: "blue-40", finish: "Blue", size: "EU 40", stock: 1, price: 12000 },
      { id: "blue-41", finish: "Blue", size: "EU 41", stock: 0, price: 13000 },
    ],
  };
  products.splice(0, products.length, shoe);
  assert.equal(offerFor(shoe).label, "Blue · Multiple sizes");
  assert.equal(matchingOptions(shoe, "Blue", "EU 40")[0].id, "blue-40");
  assert.equal(matchingOptions(shoe, "Red", "EU 40").length, 0);
  showProduct(shoe);
  const buttons = byId("lengthChoices").children;
  buttons[1].onclick();
  assert.equal(byId("add").disabled, true);
  buttons[0].onclick();
  assert.equal(byId("add").disabled, false);
  byId("orderPreview").onclick();
  assert.ok(orderLink("+12025550123", byId("message").value).startsWith("https://wa.me/12025550123?"));
  assert.ok(byId("message").value.includes("Blue · EU 40"));
  assert.ok(byId("message").value.includes("Hello Ada & Co,"));
  assert.equal(orderLink("", "draft"), "");
  previewOrder([{id:"blue-40", quantity:1}]);
  assert.equal(byId("whatsapp").hidden, true);
  addToBag("blue-40");
  store.name = "New shop name";
  renderBrand(store);
  assert.equal(restoreBag()[0].id, "blue-40");
  assert.equal(buildOrder(restoreBag()).message.includes("Hello New shop name,"), true);
}

for (const page of ["index", "catalogue"]) {
  const run = loadPage(page, {});
  run(page === "index" ? 'assert.equal(featured.length, 5)' : 'assert.equal(matches.length, 8)');
  run("(" + checkShop.toString() + ")()");
}
console.log("PASS: both pages, contact links, rebranding, shoe sizes, bag and orders");
