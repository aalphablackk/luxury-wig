// Run from the project root using the emulator command in docs/FIREBASE.md.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const { initializeTestEnvironment, assertFails } = require("@firebase/rules-unit-testing");
const {
  collection, doc, getDocFromServer, getDocsFromServer,
  setDoc, updateDoc, deleteDoc, setLogLevel,
} = require("firebase/firestore");

// Reuse the five shop options. Firestore stores the style ID in the document path.
function bodyWaveSample() {
  const script = fs.readFileSync("public/js/products.js", "utf8");
  const sample = vm.runInNewContext(script + "\nwigs.find(wig => wig.id === 'wave')", {});
  const product = structuredClone(sample);
  delete product.id;
  return product;
}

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
    await setDoc(doc(db, "admins/owner"), { active: true });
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
  await assertFails(getDocFromServer(doc(database, "admins/owner")));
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
  console.log("PASS", role, "can read the published sample only. Writes denied.");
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
