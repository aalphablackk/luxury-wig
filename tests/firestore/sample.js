// Shared local fixture. Run from the repository root.
const fs = require("node:fs");
const vm = require("node:vm");

function bodyWaveSample() {
  const script = fs.readFileSync("public/js/products.js", "utf8");
  const sample = vm.runInNewContext(script + "\nproducts.find(product => product.id === 'wave')", {});
  const product = structuredClone(sample);
  delete product.id;
  return product;
}

module.exports = bodyWaveSample;
