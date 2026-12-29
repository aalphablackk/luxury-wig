// Small catalogue. The owner and administrator can edit both lists. Drafts are private.
const bundled = catalogue.useSamples ? products.slice() : [];
if (!catalogue.useSamples) {
  products.length = featured.length = featuredIds.length = 0;
}
let catalogueVersion = "";
let catalogueOffline = false;

function inventoryPath(list) {
  return settingsUrl().replace("/settings/store", "/inventory/" + list);
}

function validText(value, max) {
  return typeof value === "string" && value.trim() && value.length <= max && !/[<>"\x00-\x1f]/.test(value);
}

function checkInventory(items) {
  if (!Array.isArray(items) || items.length > 100) throw new Error("Use at most 100 products.");
  const ids = new Set();
  function checkId(id) {
    if (typeof id !== "string" || !/^[a-z0-9-]{1,60}$/.test(id) || ids.has(id)) throw new Error("Invalid or repeated ID.");
    ids.add(id);
  }
  for (const item of items) {
    checkId(item.id);
    if (!validText(item.name, 65) || !validText(item.detail, 600) ||
        !validText(item[catalogue.group], 35) || !validText(item[catalogue.specification], 35)) {
      throw new Error("Complete all product details. Avoid angle brackets, double quotes and line breaks.");
    }
    if ((item.frontPhoto !== undefined && !cloudOfPhoto(item.frontPhoto)) ||
        (item.backPhoto !== undefined && (!item.frontPhoto || !cloudOfPhoto(item.backPhoto)))) {
      throw new Error("Choose a valid Cloudinary front photo before adding a back photo.");
    }
    if (!(item.frontPhoto && item.picture === "") && !bundled.some(sample => sample.id === item.picture)) {
      throw new Error("Choose a built-in photo or upload a front photo.");
    }
    if (typeof item.featured !== "boolean" || typeof item.published !== "boolean") throw new Error("Check product settings.");
    if (!Array.isArray(item.variants) || !item.variants.length || item.variants.length > 30) {
      throw new Error("Each product needs 1 to 30 options.");
    }
    const choices = new Set();
    for (const option of item.variants) {
      checkId(option.id);
      if (option.frontPhoto !== undefined && !cloudOfPhoto(option.frontPhoto)) {
        throw new Error("Check the variant photo URL.");
      }
      const first = option[catalogue.first.key];
      const second = option[catalogue.second.key];
      const validSecond = catalogue.second.numeric
        ? Number.isInteger(second) && second >= 1 && second <= catalogue.second.max
        : validText(second, 45);
      if (!validText(first, 45) || !validSecond ||
          !Number.isInteger(option.price) || option.price < 1 || option.price > 100000000 ||
          !Number.isInteger(option.stock) || option.stock < 0 || option.stock > 10000 ||
          (option.image !== undefined && option.image !== "wave-chestnut")) {
        throw new Error("Check each option, whole-number price and stock quantity.");
      }
      const choice = JSON.stringify([first.trim().toLowerCase(), String(second).trim().toLowerCase()]);
      if (choices.has(choice)) throw new Error("Each option combination must be unique.");
      choices.add(choice);
    }
    const source = bundled.find(sample => sample.id === item.picture);
    item.hasBack = item.frontPhoto ? Boolean(item.backPhoto) : Boolean(source.hasBack);
    item.wall = source?.wall || "#f4e6df";
  }
  if (items.filter(item => item.featured && item.published).length > 5) throw new Error("Unfeature a product before adding a sixth featured style.");
}

async function readInventory(list, token) {
  const response = await fetch(inventoryPath(list), {
    cache: "no-store", redirect: "error", signal: AbortSignal.timeout(6500),
    headers: token ? { Authorization: "Bearer " + token } : {},
  });
  if (response.status === 404) return { version: "", items: [] };
  if (!response.ok) throw new Error("Could not load inventory.");
  const record = await response.json();
  const items = JSON.parse(record.fields.items.stringValue);
  checkInventory(items);
  if (items.some(item => item.published !== (list === "published"))) throw new Error("Invalid publication status.");
  return { version: record.updateTime, items };
}

async function loadCatalogue() {
  const data = await readInventory("published");
  if (!data.version) return false;
  catalogueVersion = data.version;
  document.querySelector("footer small").textContent = "Confirm availability and delivery before payment.";
  products.splice(0, products.length, ...data.items);
  const picks = products.filter(item => item.featured);
  if (!picks.length) picks.push(...products.slice(0, 5));
  featured.splice(0, featured.length, ...picks);
  featuredIds.splice(0, featuredIds.length, ...picks.map(item => item.id));
  syncShop();
  return true;
}
