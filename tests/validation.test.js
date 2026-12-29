const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const code = fs.readFileSync("public/js/validation.js", "utf8");
const { cleanEmail, emailError, passwordRules } = vm.runInNewContext(code +
  "\n({cleanEmail, emailError, passwordRules})");

assert.equal(cleanEmail("  A.B+Tag@EXAMPLE.COM "), "a.b+tag@example.com");
for (const value of ["name@example.com", " O'Brian+Shop@EXAMPLE.CO.UK ", "shop@my-brand.ng"]) {
  assert.equal(emailError(value), "");
}
for (const value of ["", "alpha", "name@localhost", "test@@example.com", "a@-example.com",
    "x@a..com", "a..b@a.co", ".a@b.com", "a.@b.com", "a b@x.org", "a@x.com,a@x.com",
    "a@x.123", "a@x.c", "a".repeat(65) + "@x.com"]) {
  assert.ok(emailError(value), value);
}
const valid = value => passwordRules.every(([, check]) => check(value));
assert.ok(valid("LongerSample8!"));
assert.ok(valid("Abc1!z"));
for (const value of ["", "Aa1!b", "LongerSample!", "LongerSample8", "LongerSample8 ", "123456789101!"]) {
  assert.ok(!valid(value));
}
console.log("PASS email syntax, normalization and password requirements");
