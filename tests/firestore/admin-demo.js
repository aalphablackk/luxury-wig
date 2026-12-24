// Create one disposable owner. Both endpoints are fixed to the local emulators.
const { initializeTestEnvironment } = require("@firebase/rules-unit-testing");
const { doc, getDoc, runTransaction } = require("firebase/firestore");
const { randomUUID } = require("node:crypto");

async function createOwner() {
  await fetch("http://127.0.0.1:8080/", { redirect: "error", signal: AbortSignal.timeout(3000) });
  const environment = await initializeTestEnvironment({
    projectId: "demo-bceehairluxe", firestore: { host: "127.0.0.1", port: 8080 },
  });
  try {
    await environment.withSecurityRulesDisabled(async (context) => {
      const db = context.firestore();
      const grant = doc(db, "access/owner");
      if ((await getDoc(grant)).exists()) throw new Error("Owner already configured. No changes made.");

      const email = "owner-" + randomUUID().slice(0, 8) + "@example.test";
      const password = randomUUID();
      const response = await fetch("http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signUp?key=demo-key", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, returnSecureToken: true }), redirect: "error",
      });
      if (!response.ok) throw new Error("Start the Auth emulator first.");
      const user = await response.json();

      // A second setup running at the same time must never replace the first grant.
      await runTransaction(db, async (transaction) => {
        if ((await transaction.get(grant)).exists()) throw new Error("Owner already configured.");
        transaction.set(grant, { uid: user.localId, active: true });
      });
      console.log("Local demo email", email);
      console.log("Temporary password", password);
    });
  } finally {
    await environment.cleanup();
  }
}

createOwner().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
