// This script writes only to the local demo emulator, never to a live project.
const { initializeTestEnvironment } = require("@firebase/rules-unit-testing");
const { doc, setDoc } = require("firebase/firestore");
const bodyWaveSample = require("./sample");

async function seed(mode) {
  if (!["published", "private", "invalid"].includes(mode)) {
    throw new Error("Choose published, private or invalid");
  }
  // Fail quickly when the emulator is offline instead of retrying a write forever.
  await fetch("http://127.0.0.1:8080/", { signal: AbortSignal.timeout(3000), redirect: "error" });
  const environment = await initializeTestEnvironment({
    projectId: "demo-bceehairluxe",
    firestore: { host: "127.0.0.1", port: 8080 },
  });
  try {
    const product = bodyWaveSample();
    product.published = mode !== "private";
    const option = product.variants.find((item) => item.id === "wave-black-16");
    option.price = 91000;
    option.stock = 2;
    if (mode === "invalid") product.variants[4].stock = -1;
    await environment.withSecurityRulesDisabled(async (context) => {
      await setDoc(doc(context.firestore(), "products/wave"), product);
    });
    console.log("Local demo products/wave saved as", mode);
  } finally {
    await environment.cleanup();
  }
}

seed(process.argv[2] || "published").catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
