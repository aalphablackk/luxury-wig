// Copy only the pinned browser libraries needed by the shop and emulator.
const fs = require("node:fs");
const path = require("node:path");
const target = path.resolve(__dirname, "../../public/demo-sdk");
fs.mkdirSync(target, { recursive: true });
for (const part of ["app", "auth", "firestore"]) {
  const file = "firebase-" + part + "-compat.js";
  fs.copyFileSync(path.join(__dirname, "node_modules/firebase", file), path.join(target, file));
}
console.log("Firebase browser libraries ready.");
