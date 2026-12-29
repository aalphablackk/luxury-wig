// Only these four records belong in a shop backup. Never accept paths from a file.
const backupPaths = {
  published: "inventory/published",
  drafts: "inventory/drafts",
  branding: "settings/branding",
  checkout: "settings/store",
};
const backupLimit = 3 * 1024 * 1024;

function checkKeys(record, keys, optional = []) {
  if (!record || typeof record !== "object" || Array.isArray(record) ||
      keys.some(key => !Object.hasOwn(record, key)) ||
      Object.keys(record).some(key => !keys.includes(key) && !optional.includes(key))) {
    throw new Error("Unexpected or missing fields. Use an original shop backup.");
  }
}

function checkBackupList(items, published) {
  if (!Array.isArray(items) || items.length > 100) {
    throw new Error("Invalid inventory list or too much data.");
  }
  for (const item of items) {
    checkKeys(item, ["id", "name", "detail", "picture", catalogue.group, catalogue.specification,
      "published", "featured", "variants"], ["wall", "hasBack", "frontPhoto", "backPhoto"]);
    if (item.published !== published || !Array.isArray(item.variants)) {
      throw new Error("Check product visibility and options.");
    }
    for (const option of item.variants) {
      checkKeys(option, ["id", catalogue.first.key, catalogue.second.key, "price", "stock"],
        ["image", "frontPhoto"]);
    }
  }
}

function checkBackupProfile(branding) {
  checkKeys(branding, profileKeys);
  for (const key of profileKeys) {
    const value = branding[key];
    const field = profileForm.elements.namedItem(key).cloneNode(true);
    if (typeof value !== "string" || (field.maxLength > 0 && value.length > field.maxLength)) {
      throw new Error("Check the business field " + key + ".");
    }
    field.value = value;
    if (field.value !== value || (key === "accent" && !value) || profileError(field)) {
      throw new Error("Invalid business field " + key + ".");
    }
  }
}

function validateBackup(data) {
  checkKeys(data, ["format", "project", "shop", "created", "published", "drafts", "branding", "whatsapp"]);
  if (data.format !== 1 || data.project !== connection.project || data.shop !== shopId) {
    throw new Error("This file is for another shop, Firebase project or backup version.");
  }
  if (typeof data.created !== "string" || !Number.isFinite(Date.parse(data.created)) ||
      new Date(data.created).toISOString() !== data.created) {
    throw new Error("Invalid backup date.");
  }
  if (data.whatsapp !== "" && (typeof data.whatsapp !== "string" ||
      orderNumber(data.whatsapp) !== data.whatsapp)) {
    throw new Error("Invalid WhatsApp number.");
  }
  checkBackupProfile(data.branding);
  checkBackupList(data.published, true);
  checkBackupList(data.drafts, false);
  // Validate stock, photos and IDs across both lists. Rebuild display-only fields.
  checkInventory([...data.published, ...data.drafts]);
  if ([data.published, data.drafts].some(items => JSON.stringify(items).length > 350000)) {
    throw new Error("The restored list would exceed the shop storage limit.");
  }
  return data;
}

function defaultBranding() {
  const profile = {};
  for (const key of profileKeys) profile[key] = store[key] || "";
  profile.accent = "#64172d";
  return profile;
}

function shopDocumentRoot() {
  return "projects/" + connection.project + "/databases/(default)/documents";
}

// Retry only reads. A restore may have committed even if its response never arrived.
async function readBackupRows(documents, ownerToken, onRetry) {
  const url = connection.database + "/v1/" + shopDocumentRoot() + ":batchGet";
  const options = {
    method: "POST",
    headers: { Authorization: "Bearer " + ownerToken, "Content-Type": "application/json" },
    body: JSON.stringify({ documents }),
    cache: "no-store", redirect: "error",
  };

  const timeouts = [25000, 45000];
  for (const [attempt, timeout] of timeouts.entries()) {
    if (attempt && onRetry && !onRetry()) throw new Error("Session ended.");
    const signal = AbortSignal.timeout(timeout);
    try {
      const response = await fetch(url, { ...options, signal });
      if (response.ok) return await response.json();
      if (response.status === 401 || response.status === 403) {
        throw new Error("Cannot read shop data. Check owner access and sign in again.");
      }
      if (![408, 500, 502, 503, 504].includes(response.status)) {
        throw new Error("Firebase rejected the backup request. Check your dashboard access.");
      }
    } catch (error) {
      if (!signal.aborted && error.name !== "TimeoutError" && !(error instanceof TypeError)) throw error;
    }
  }
  throw new Error("Could not reach Firebase after two attempts. Check your connection and try again. No shop data was changed.");
}

// Read the owner grant and the four shop documents together. Firestore may reorder them.
async function captureShop(ownerToken, uid, onRetry) {
  const root = shopDocumentRoot();
  const paths = ["access/owner", ...Object.values(backupPaths)];
  const rows = await readBackupRows(paths.map(path => root + "/" + path), ownerToken, onRetry);
  const docs = new Map();
  for (const row of rows) {
    if (row.found) docs.set(row.found.name, row.found);
    else if (row.missing) docs.set(row.missing, null);
  }
  if (paths.some(path => !docs.has(root + "/" + path))) throw new Error("Incomplete shop data.");
  const owner = docs.get(root + "/access/owner")?.fields;
  if (owner?.uid?.stringValue !== uid || !owner.active?.booleanValue) {
    throw new Error("Sign in as the active owner.");
  }

  const versions = {};
  function read(key, fallback) {
    const doc = docs.get(root + "/" + backupPaths[key]);
    if (doc && !doc.updateTime) throw new Error("Missing shop version.");
    versions[key] = doc ? { updateTime: doc.updateTime } : { exists: false };
    if (!doc) return fallback;
    const values = Object.fromEntries(Object.entries(doc.fields).map(([name, field]) => [name, field.stringValue]));
    if (key === "branding") return values;
    if (key === "checkout") {
      checkKeys(values, ["whatsapp"]);
      return values.whatsapp;
    }
    checkKeys(values, ["items"]);
    return JSON.parse(values.items);
  }

  // On first use the shop may still be displaying the bundled catalogue.
  const samples = bundled.map(item => ({
    ...item, picture: item.id, published: true, featured: featuredIds.includes(item.id),
  }));
  const data = validateBackup({
    format: 1, project: connection.project, shop: shopId, created: new Date().toISOString(),
    published: read("published", samples), drafts: read("drafts", []),
    branding: read("branding", defaultBranding()), whatsapp: read("checkout", ""),
  });
  return { data, versions };
}

// All four writes succeed together or none do. A concurrent edit cancels the restore.
async function replaceShop(data, versions, freshToken) {
  validateBackup(data);
  const root = shopDocumentRoot();
  function write(key, values) {
    const fields = {};
    for (const [name, value] of Object.entries(values)) fields[name] = { stringValue: value };
    return {
      update: { name: root + "/" + backupPaths[key], fields },
      currentDocument: versions[key],
    };
  }
  const writes = [
    write("published", { items: JSON.stringify(data.published) }),
    write("drafts", { items: JSON.stringify(data.drafts) }),
    write("branding", data.branding),
    write("checkout", { whatsapp: data.whatsapp }),
  ];
  const response = await fetch(connection.database + "/v1/" + root + ":commit", {
    method: "POST",
    headers: { Authorization: "Bearer " + freshToken, "Content-Type": "application/json" },
    body: JSON.stringify({ writes }), redirect: "error", signal: AbortSignal.timeout(20000),
  });
  if (response.status === 403) throw new Error("Restore denied. Check owner access and sign in again.");
  if (!response.ok) throw new Error("Restore rejected. Check for newer edits and start a fresh preview.");
}
