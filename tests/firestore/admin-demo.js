// Create a disposable owner or second admin. Both endpoints are fixed to the local emulators.
const { initializeTestEnvironment } = require("@firebase/rules-unit-testing");
const { doc, getDoc, runTransaction } = require("firebase/firestore");
const { randomUUID } = require("node:crypto");

async function createAccount() {
  const seat = process.argv[2] || "owner";
  const permission = process.argv[3];
  if (!["owner", "admin"].includes(seat) || (permission && permission !== "--checkout")) {
    throw new Error("Use owner, admin or admin --checkout");
  }
  await fetch("http://127.0.0.1:8080/", { redirect: "error", signal: AbortSignal.timeout(3000) });
  const environment = await initializeTestEnvironment({
    projectId: "demo-bceehairluxe", firestore: { host: "127.0.0.1", port: 8080 },
  });
  try {
    await environment.withSecurityRulesDisabled(async (context) => {
      const db = context.firestore();
      const grant = doc(db, "access/" + seat);
      if ((await getDoc(grant)).exists()) throw new Error("Seat already configured. No changes made.");

      const email = seat + "-" + randomUUID().slice(0, 8) + "@example.test";
      const password = randomUUID();
      const response = await fetch("http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signUp?key=demo-key", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, returnSecureToken: true }), redirect: "error",
      });
      if (!response.ok) throw new Error("Start the Auth emulator first.");
      const user = await response.json();

      // A second setup running at the same time must never replace the first grant.
      await runTransaction(db, async (transaction) => {
        if ((await transaction.get(grant)).exists()) throw new Error("Seat already configured.");
        const fields = { uid: user.localId, active: true };
        if (seat === "admin") fields.canManageCheckout = permission === "--checkout";
        transaction.set(grant, fields);
      });
      console.log("Local demo email", email);
      console.log("Temporary password", password);
    });
  } finally {
    await environment.cleanup();
  }
}

createAccount().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
