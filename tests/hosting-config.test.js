const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

for (const page of ["admin", "index", "catalogue"]) {
  const html = fs.readFileSync("public/" + page + ".html", "utf8");
  assert.match(html, /href="#main"/);
  if (page === "admin") {
    assert.match(html, /noindex/);
  } else {
    const route = page === "index" ? "/" : "/catalogue.html";
    const url = "https://bceehairluxe.web.app" + route;
    assert.ok(html.includes(`rel="canonical" href="${url}"`));
    assert.ok(html.includes(`property="og:url" content="${url}"`));
    assert.match(html, /property="og:image" content="https:.*collection[.]jpg"/);
    assert.match(html, /summary_large_image/);
  }
  assert.match(html, /js\/store\.js[\s\S]*js\/settings\.js/);
  assert.ok(html.includes('rel="icon" type="image/svg+xml" sizes="any" href="/favicon.svg"'));
  assert.doesNotMatch(html, /\son[a-z]+\s*=/i);
}
assert.ok(fs.existsSync("public/favicon.svg"));
assert.ok(fs.existsSync("public/images/collection.jpg"));
const headers = require("../firebase.json").hosting.headers.find(entry => entry.source === "**").headers;
const policy = headers.find(header => header.key === "Content-Security-Policy").value;
assert.match(policy, /script-src-attr 'none'/);
assert.doesNotMatch(policy, /unsafe-inline|unsafe-eval/);

function load(name, context) {
  return vm.runInContext(fs.readFileSync("public/js/" + name + ".js", "utf8"), context);
}

async function check(hostname, config, enabled) {
  const login = { hidden: true, elements: { email: {}, password: {} } };
  const elements = { login, settings: { elements: { number: {} } } };
  const requests = [];
  const context = vm.createContext({
    window: { location: new URL("https://" + hostname + "/admin") },
    document: { getElementById: id => elements[id] || {} },
    AbortSignal,
    fetch: async url => {
      requests.push(url);
      return { ok: !!config, json: async () => config };
    },
  });
  load("validation", context);
  load("store", context);
  load("settings", context);
  load("profile", context);
  await load("admin", context);
  assert.equal(login.hidden, !enabled);
  if (hostname === "other.web.app") {
    assert.deepEqual(requests, []);
    assert.equal(vm.runInContext("connection", context), undefined);
  } else {
    assert.deepEqual(requests, ["/__/firebase/init.json"]);
    assert.equal(vm.runInContext("settingsUrl()", context),
      "https://firestore.googleapis.com/v1/projects/bceehairluxe/databases/(default)/documents/settings/store");
  }
}

async function run() {
  const config = { projectId: "bceehairluxe", apiKey: "test" };
  await check("bceehairluxe.web.app", config, true);
  await check("bceehairluxe.firebaseapp.com", config, true);
  await check("other.web.app", config, false);
  await check("bceehairluxe.web.app", { ...config, projectId: "other" }, false);
  await check("bceehairluxe.web.app", { ...config, apiKey: "" }, false);
  await check("bceehairluxe.web.app", null, false);
  console.log("PASS: Hosting configuration and admin login safeguards");
}
run().catch(error => { console.error(error); process.exitCode = 1; });
