// Run from the project root using the emulator command in docs/FIREBASE.md.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const bodyWaveSample = require("./sample");
const { initializeTestEnvironment, assertFails } = require("@firebase/rules-unit-testing");
const {
  collection, doc, getDocFromServer, getDocsFromServer,
  setDoc, updateDoc, deleteDoc, setLogLevel,
} = require("firebase/firestore");

const productPath = "products/wave";
const sample = bodyWaveSample();

async function seedWave(environment, fields) {
  // Only fixture setup bypasses rules, and only in the local demo database.
  await environment.withSecurityRulesDisabled(async (context) => {
    await setDoc(doc(context.firestore(), productPath), { ...sample, ...fields });
  });
}

// Use real sample documents so a broader read rule cannot pass by accident.
async function seedOtherRecords(environment) {
  await environment.withSecurityRulesDisabled(async (context) => {
    const db = context.firestore();
    await setDoc(doc(db, "products/honey"), { name: "Honey Straight", published: true });
    await setDoc(doc(db, "products/wave/private/cost"), { cost: 100 });
    await setDoc(doc(db, "users/other"), { bag: [] });
    await setDoc(doc(db, "access/owner"), { uid: "owner", active: true });
    await setDoc(doc(db, "admins/shopper"), { active: true });
  });
}

async function checkAccess(database, role) {
  const wave = doc(database, productPath);
  const result = await getDocFromServer(wave);
  assert.equal(result.id, "wave");
  assert.deepEqual(result.data(), { ...sample, published: true });

  // Reading a single product does not grant collection or private data access.
  await assertFails(getDocsFromServer(collection(database, "products")));
  await assertFails(getDocFromServer(doc(database, "products/honey")));
  await assertFails(getDocFromServer(doc(database, "products/wave/private/cost")));
  await assertFails(getDocFromServer(doc(database, "users/other")));
  await assertFails(getDocFromServer(doc(database, "access/owner")));
  await assertFails(getDocFromServer(doc(database, "users/shopper")));

  // A hidden button would not prevent these requests. Firestore must reject them.
  await assertFails(setDoc(doc(database, "products/new"), sample));
  await assertFails(updateDoc(wave, { variants: [{ price: 1, stock: 999 }] }));
  await assertFails(updateDoc(wave, { published: false }));
  await assertFails(deleteDoc(wave));
  await assertFails(setDoc(doc(database, "admins/shopper"), { admin: true }));
  await assertFails(setDoc(doc(database, "users/other"), { bag: [] }));
  await assertFails(setDoc(doc(database, "users/shopper"), { admin: true }));
  await assertFails(setDoc(doc(database, "products/wave/private/cost"), { cost: 1 }));
  console.log("PASS", role, "can read the published product. Product writes denied.");
}

async function checkSettings(environment, guest, shopper) {
  const password = { firebase: { sign_in_provider: "password" } };
  const owner = environment.authenticatedContext("owner", password).firestore();
  const second = environment.authenticatedContext("shopper", password).firestore();
  const anonymous = environment.authenticatedContext("owner", {
    firebase: { sign_in_provider: "anonymous" },
  }).firestore();
  const published = doc(owner, "inventory/published");
  const drafts = doc(owner, "inventory/drafts");
  await setDoc(published, { items: "[]" });
  await setDoc(drafts, { items: "[]" });
  assert.equal((await getDocFromServer(doc(guest, "inventory/published"))).data().items, "[]");
  for (const visitor of [guest, shopper, anonymous, second]) {
    await assertFails(getDocFromServer(doc(visitor, "inventory/drafts")));
    await assertFails(setDoc(doc(visitor, "inventory/published"), { items: "[]" }));
    await assertFails(setDoc(doc(visitor, "inventory/drafts"), { items: "[]" }));
  }
  await assertFails(updateDoc(published, { hidden: true }));
  await assertFails(updateDoc(drafts, { items: 10 }));
  await assertFails(deleteDoc(published));
  console.log("PASS public catalogue, private drafts and unassigned writes denied");
  const brand = doc(owner, "settings/branding");
  const profile = {
    name: "Bcee Hairluxe", accent: "#64172d", announcement: "", heading: "", logo: "",
    email: "shop+info@example.com", address: "", about: "", delivery: "", returns: "", instagram: "https://instagram.com/test",
    tiktok: "", facebook: "",
  };
  await setDoc(brand, profile);
  assert.deepEqual((await getDocFromServer(doc(guest, "settings/branding"))).data(), profile);
  for (const bad of [{ email: "bad@host" }, { email: "bad..name@example.com" }, { email: "a@-bad.com" }, { name: " " }, { delivery: "a".repeat(901) }, { whatsapp: "123" },
      { logo: "javascript:bad" }, { instagram: "https://instagram.com.example.org/me" }]) {
    await assertFails(updateDoc(brand, bad));
  }
  for (const visitor of [guest, shopper, second, anonymous]) {
    await assertFails(setDoc(doc(visitor, "settings/branding"), profile));
  }
  await assertFails(deleteDoc(brand));
  console.log("PASS branding permissions, public read and invalid profile rejection");
  const grant = doc(owner, "access/owner");
  assert.equal((await getDocFromServer(grant)).data().uid, "owner");
  await assertFails(updateDoc(grant, { uid: "shopper" }));
  await assertFails(deleteDoc(grant));
  await assertFails(getDocsFromServer(collection(owner, "access")));
  const path = "settings/store";
  const settings = doc(owner, path);
  const original = { whatsapp: "12025550123" };
  await setDoc(settings, original);
  assert.deepEqual((await getDocFromServer(doc(guest, path))).data(), original);
  for (const visitor of [guest, shopper, second, anonymous]) {
    await assertFails(getDocFromServer(doc(visitor, "access/owner")));
    await assertFails(setDoc(doc(visitor, "access/owner"), { uid: "shopper", active: true }));
    await assertFails(setDoc(doc(visitor, path), { whatsapp: "12025550124" }));
    await assertFails(getDocsFromServer(collection(visitor, "settings")));
  }
  await assertFails(setDoc(settings, { ...original, password: "private" }));
  await assertFails(updateDoc(settings, { whatsapp: "123?text=x" }));
  await assertFails(updateDoc(settings, { whatsapp: "08012345678" }));
  await assertFails(deleteDoc(settings));
  await updateDoc(settings, { whatsapp: "" });
  await environment.withSecurityRulesDisabled(async (context) => {
    await updateDoc(doc(context.firestore(), "access/owner"), { active: false });
  });
  await assertFails(setDoc(settings, original));
  await assertFails(getDocFromServer(grant));
  await environment.withSecurityRulesDisabled(async (context) => {
    await updateDoc(doc(context.firestore(), "access/owner"), { uid: "shopper", active: true });
  });
  await assertFails(setDoc(settings, original));
  await setDoc(doc(second, path), original);
  console.log("PASS single owner, blocked self-promotion, revocation and ownership transfer.");
}

async function checkSecondAdmin(environment) {
  const credentials = { firebase: { sign_in_provider: "password" } };
  const admin = environment.authenticatedContext("assistant", credentials).firestore();
  const path = "access/admin";
  const grant = doc(admin, path);
  const settings = doc(admin, "settings/store");
  const original = { uid: "assistant", active: true };
  const number = { whatsapp: "12025550123" };
  await assertFails(setDoc(grant, original));
  await environment.withSecurityRulesDisabled(async (context) => {
    await setDoc(doc(context.firestore(), path), original);
  });
  assert.deepEqual((await getDocFromServer(grant)).data(), original);
  const branding = doc(admin, "settings/branding");
  const drafts = doc(admin, "inventory/drafts");
  const published = doc(admin, "inventory/published");
  await updateDoc(branding, { name: "Updated shop" });
  await updateDoc(drafts, { items: "[]" });
  await setDoc(published, { items: "[]" });
  assert.equal((await getDocFromServer(drafts)).data().items, "[]");
  await assertFails(updateDoc(branding, { whatsapp: number.whatsapp }));
  await assertFails(updateDoc(grant, { canManageCheckout: true }));
  await assertFails(setDoc(settings, number));
  await assertFails(updateDoc(settings, { whatsapp: "" }));
  await assertFails(deleteDoc(settings));

  // An older grant must never restore checkout access.
  await environment.withSecurityRulesDisabled(async (context) => {
    await updateDoc(doc(context.firestore(), path), { canManageCheckout: true });
  });
  await assertFails(updateDoc(settings, { whatsapp: "12025550124" }));
  await assertFails(updateDoc(settings, { whatsapp: "" }));
  await assertFails(getDocFromServer(doc(admin, "access/owner")));
  await assertFails(setDoc(doc(admin, "access/owner"), original));
  await environment.withSecurityRulesDisabled(async (context) => {
    await updateDoc(doc(context.firestore(), path), { active: false });
  });
  await assertFails(setDoc(settings, number));
  await assertFails(getDocFromServer(grant));
  await assertFails(getDocFromServer(drafts));
  await assertFails(updateDoc(drafts, { items: "[]" }));
  await assertFails(updateDoc(published, { items: "[]" }));
  await assertFails(updateDoc(branding, { name: "Suspended" }));
  console.log("PASS second admin edits inventory and branding, owner-only checkout and suspension.");
}

async function checkGuestPrivacy(environment, visitor, shopper) {
  const path = "users/shopper/shopping/current";
  const other = environment.authenticatedContext("other").firestore();
  const record = doc(shopper, path);
  const sample = { bag: [{ id: "wave-black-16", quantity: 2 }], saved: ["bob-black-10"] };
  await setDoc(record, sample);
  assert.deepEqual((await getDocFromServer(record)).data(), sample);
  for (const stranger of [visitor, other]) {
    await assertFails(getDocFromServer(doc(stranger, path)));
    await assertFails(setDoc(doc(stranger, path), { bag: [], saved: [] }));
    await assertFails(deleteDoc(doc(stranger, path)));
  }
  await assertFails(getDocsFromServer(collection(shopper, "users/shopper/shopping")));
  await assertFails(setDoc(record, { ...sample, admin: true }));
  await assertFails(setDoc(record, { ...sample, saved: "wrong type" }));
  await assertFails(setDoc(record, { ...sample, bag: Array(101).fill(sample.bag[0]) }));
  await setDoc(record, { bag: [], saved: [] });
  console.log("PASS private shopping lists, owner updates, record limits and cross-user denials.");
}

async function run() {
  const projectId = "demo-bceehairluxe";
  assert.equal(process.env.FIRESTORE_EMULATOR_HOST, "127.0.0.1:8080", "Local emulator required");
  assert.equal(process.env.GCLOUD_PROJECT, projectId, "Demo project required");
  setLogLevel("error");

  const environment = await initializeTestEnvironment({
    projectId,
    firestore: {
      host: "127.0.0.1",
      port: 8080,
      rules: fs.readFileSync("firestore.rules", "utf8"),
    },
  });

  try {
    const guest = environment.unauthenticatedContext().firestore();
    const shopper = environment.authenticatedContext("shopper").firestore();
    const wave = doc(guest, productPath);

    for (const fields of [{}, { published: false }, { published: "true" }]) {
      await seedWave(environment, fields);
      await assertFails(getDocFromServer(wave));
      await assertFails(getDocFromServer(doc(shopper, productPath)));
    }
    await assertFails(updateDoc(doc(shopper, productPath), { published: true }));
    console.log("PASS missing, false and text flags stay private. Shoppers cannot publish.");

    await seedOtherRecords(environment);
    await checkSettings(environment, guest, shopper);
    await checkSecondAdmin(environment);
    await checkGuestPrivacy(environment, guest, shopper);
    await seedWave(environment, { published: true });
    await checkAccess(guest, "Guest");
    await checkAccess(shopper, "Signed-in shopper");

    const after = await getDocFromServer(wave);
    assert.deepEqual(after.data().variants, sample.variants);
    await seedWave(environment, { published: false });
    await assertFails(getDocFromServer(wave));
    console.log("PASS unpublishing blocks the next server read.");
  } finally {
    await environment.cleanup();
  }
}

run().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
