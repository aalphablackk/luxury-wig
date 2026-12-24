// Create a disposable owner only on the local demo emulators.
const { initializeTestEnvironment } = require("@firebase/rules-unit-testing");
const { setDoc, doc } = require("firebase/firestore");
const { randomUUID } = require("node:crypto");

async function createOwner() {
  const email = "owner-" + randomUUID().slice(0, 8) + "@example.test";
  const password = randomUUID();
  const response = await fetch("http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signUp?key=demo-key", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password, returnSecureToken: true }), redirect: "error",
  });
  if (!response.ok) throw new Error("Start the Auth emulator first.");
  const user = await response.json();
  await fetch("http://127.0.0.1:8080/", { redirect: "error" });
  const environment = await initializeTestEnvironment({
    projectId: "demo-bceehairluxe", firestore: { host: "127.0.0.1", port: 8080 },
  });
  try {
    await environment.withSecurityRulesDisabled(async (context) => {
      await setDoc(doc(context.firestore(), "admins", user.localId), { active: true });
    });
    console.log("Local demo email", email);
    console.log("Temporary password", password);
  } finally {
    await environment.cleanup();
  }
}

createOwner().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
