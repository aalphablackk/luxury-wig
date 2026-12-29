// The single-product preview is only for the local demo.
const demoPath = "projects/demo-bceehairluxe/databases/(default)/documents/products/wave";

function previewEnabled(location) {
  const local = location.hostname === "127.0.0.1" || location.hostname === "localhost";
  return local && location.protocol === "http:" &&
    new URLSearchParams(location.search).get("emulator") === "1";
}

// Firestore REST sends integers as strings. Keep prices and stock as whole numbers.
function readAmount(field, minimum) {
  const value = field?.integerValue;
  if (typeof value !== "string" || !/^\d+$/.test(value)) throw new Error("Expected an integer");
  const number = Number(value);
  if (!Number.isSafeInteger(number) || number < minimum) throw new Error("Invalid amount");
  return number;
}

// Match the five options by ID, even if Firestore returns them in another order.
// Keep trusted local descriptions and photos. Import only validated prices and stock.
function readWave(record, product) {
  const fields = record.fields;
  const rows = fields?.variants?.arrayValue?.values;
  if (record.name !== demoPath || fields?.published?.booleanValue !== true ||
      fields.name?.stringValue !== product.name || !Array.isArray(rows) ||
      rows.length !== product.variants.length) {
    throw new Error("Unexpected Body Wave document");
  }

  return product.variants.map((option) => {
    const row = rows.find((entry) => entry.mapValue?.fields?.id?.stringValue === option.id);
    const data = row?.mapValue?.fields;
    if (data?.colour?.stringValue !== option.colour ||
        readAmount(data.length, 1) !== option.length ||
        data.image?.stringValue !== option.image) {
      throw new Error("Unexpected variant " + option.id);
    }
    return { ...option, price: readAmount(data.price, 1), stock: readAmount(data.stock, 0) };
  });
}

async function loadWave(product) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 4000);
  try {
    const response = await fetch("http://127.0.0.1:8080/v1/" + demoPath, {
      signal: controller.signal, cache: "no-store", redirect: "error", credentials: "omit",
    });
    if (response.status === 403) return "Access denied. Showing local samples.";
    if (response.status === 404) return "Body Wave is missing. Showing local samples.";
    if (!response.ok) return "Emulator unavailable. Showing local samples.";
    const record = await response.json();
    // Update only after the entire list passes. The featured rail shares this object.
    product.variants = readWave(record, product);
    return "Body Wave prices and stock loaded from the emulator. Seven other styles use local samples.";
  } catch (error) {
    if (error.name === "AbortError") return "Emulator timed out. Showing local samples.";
    if (error instanceof TypeError) return "Emulator unreachable. Showing local samples.";
    return "Unexpected product data. Showing local samples.";
  } finally {
    clearTimeout(timer);
  }
}

// Keep the status outside the disabled controls so it can be announced.
function loadingShop(loading) {
  document.querySelector("header").inert = loading;
  const main = byId("main");
  main.inert = loading;
  main.setAttribute("aria-busy", String(loading));
}

function stockUnavailable() {
  catalogueOffline = true;
  products.length = featured.length = 0;
  // Keep the saved lists intact until stock can be checked again.
  bag = [];
  saved = [];
  refreshCounts();
  byId("previewStatus").textContent = "We couldn't check stock. Check your connection and try again.";
  const retry = byId("retryStock");
  retry.hidden = false;
  retry.onclick = () => window.location.reload();
}

async function startShop(render) {
  const demo = previewEnabled(window.location);
  if (!demo && (typeof connection === "undefined" || !connection)) return render();
  if (typeof loadCatalogue === "function") {
    const status = byId("previewStatus");
    loadingShop(true);
    status.hidden = false;
    status.textContent = "Loading the collection…";
    let published;
    try {
      published = await loadCatalogue();
    } catch {
      stockUnavailable();
      loadingShop(false);
      return render();
    }
    if (!demo || published) {
      if (demo) keepPreviewLinks();
      status.textContent = "Restoring your bag and wishlist…";
      try {
        await startGuest();
      } finally {
        status.hidden = true;
        loadingShop(false);
      }
      return render();
    }
    loadingShop(false);
  }

  const notice = byId("previewStatus");
  notice.hidden = false;
  notice.textContent = "Checking Body Wave in the local emulator…";
  keepPreviewLinks();
  const product = products.find((item) => item.id === "wave");
  document.body.inert = true;
  try {
    const inventory = product ? loadWave(product) : "No Body Wave sample in this shop.";
    const guest = typeof startGuest === "function" ? startGuest() : null;
    const [message] = await Promise.all([inventory, guest]);
    notice.textContent = message;
  } finally {
    document.body.inert = false;
    render();
  }
}

function keepPreviewLinks() {
  // Carry preview mode to the other page without changing photo or external links.
  document.querySelectorAll('a[href="index.html"], a[href="catalogue.html"]').forEach((link) => {
    link.search = "?emulator=1";
  });
}
