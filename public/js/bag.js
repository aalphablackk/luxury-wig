let bagKey = shopId + "-bag";
let savedKey = shopId + "-saved";

function readList(key) {
  try {
    const data = JSON.parse(localStorage.getItem(key));
    if (Array.isArray(data)) return data;
  } catch {
    // Shopping can continue in memory when browser storage is unavailable.
  }
  return [];
}

function restoreBag(entries = readList(bagKey)) {
  const rows = [];
  entries.forEach((entry) => {
    const oldFormat = typeof entry === "string";
    const id = oldFormat ? previousOptions[entry] : entry && entry.id;
    const quantity = oldFormat ? 1 : entry && entry.quantity;
    if (!findItem(id) || !Number.isSafeInteger(quantity) || quantity < 1) return;

    const existing = rows.find((row) => row.id === id);
    if (existing) existing.quantity += quantity;
    else rows.push({ id, quantity });
  });
  return rows;
}

function restoreWishlist(entries = readList(savedKey)) {
  const keys = [];
  entries.forEach((key) => {
    if (typeof key !== "string") return;
    const offer = offerFromKey(previousOptions[key] || key);
    if (offer && !keys.includes(offer.key)) keys.push(offer.key);
  });
  return keys;
}

let bag = restoreBag();
let saved = restoreWishlist();

// A saved black product should not fill the heart on a chestnut-only card.
function includesLook(cardKey, savedKey) {
  const choices = cardKey.split(",");
  return savedKey.split(",").every((id) => choices.includes(id));
}

function savedForCard(key) {
  return saved.filter((savedKey) => includesLook(key, savedKey));
}

function refreshCounts() {
  const units = bag.reduce((total, row) => total + row.quantity, 0);
  byId("savedCount").textContent = saved.length || "";
  byId("bagCount").textContent = units || "";
  document.querySelectorAll(".favourite").forEach((button) => {
    button.setAttribute("aria-pressed", savedForCard(button.dataset.id).length > 0);
  });
}

function cacheShop() {
  try {
    localStorage.setItem(savedKey, JSON.stringify(saved));
    localStorage.setItem(bagKey, JSON.stringify(bag));
  } catch {
    // Keep the selections for this page visit.
  }
}

function saveShop() {
  refreshCounts();
  cacheShop();
  if (typeof queueGuestSave === "function") queueGuestSave();
}

function saveLook(key) {
  if (!offerFromKey(key)) return;
  const matches = savedForCard(key);

  // If several choices are saved, let the shopper decide which one to remove.
  if (matches.length > 1) return showList("Wishlist");
  if (matches.length === 1) {
    saved = saved.filter((entry) => entry !== matches[0]);
  } else {
    // Replace a general bookmark when the shopper saves a more specific choice.
    saved = saved.filter((entry) => !includesLook(entry, key));
    saved.push(key);
  }
  saveShop();
  if (drawer.open && byId("save")) updateDetails();
}

function removeSaved(key) {
  saved = saved.filter((entry) => entry !== key);
  saveShop();
  displayList("Wishlist", "");
  const next = byId("results").querySelector("button");
  if (next) next.focus();
  else byId("drawerTitle").focus();
}

function bagQuantity(id) {
  const row = bag.find((item) => item.id === id);
  return row ? row.quantity : 0;
}

function addToBag(id, quantity = 1) {
  const item = findItem(id);
  if (!item || !Number.isInteger(quantity) || quantity < 1) return;
  if (bagQuantity(id) + quantity > item.option.stock) return;

  const row = bag.find((entry) => entry.id === id);
  if (row) row.quantity += quantity;
  else bag.push({ id, quantity });
  saveShop();
  showBag();
}

function removeOne(id) {
  const row = bag.find((entry) => entry.id === id);
  if (!row) return;
  row.quantity -= 1;
  if (row.quantity === 0) bag = bag.filter((entry) => entry.id !== id);
  saveShop();
  showBag();
}

async function clearCart() {
  if (!bag.length) return;
  const currentKey = bagKey;
  const contents = JSON.stringify(bag);
  const units = bag.reduce((total, row) => total + row.quantity, 0);
  const confirmed = await confirmAction(
    "Clear cart?",
    "Remove " + units + (units === 1 ? " item" : " items") + " from your bag? Your wishlist will stay the same.",
    "Clear cart"
  );
  if (!confirmed) return;
  // A different tab or account may have changed the bag during confirmation.
  if (currentKey !== bagKey || contents !== JSON.stringify(bag)) return showBag();
  bag = [];
  saveShop();
  showBag();
}

function showBag() {
  let rows = "";
  let total = 0;
  let available = true;

  bag.forEach((row) => {
    const { product, option } = findItem(row.id);
    const inStock = row.quantity <= option.stock;
    const lineTotal = row.quantity * option.price;
    if (inStock) total += lineTotal;
    else available = false;

    const limit = row.quantity >= option.stock;
    const label = product.name + ", " + description(option);
    const warning = option.stock === 0 ? "Sold out" : "Only " + option.stock + " left";
    rows += `
      <div class="result bag-row">
        <img loading="lazy" decoding="async" src="${photo(product, false, option)}" alt="">
        <div>
          ${product.name}<small>${description(option)}</small>
          <div class="stepper">
            <button aria-label="Remove one ${label}" data-action="removeOne" data-key="${row.id}">−</button>
            ${row.quantity}
            <button aria-label="Add one ${label}" data-action="addToBag" data-key="${row.id}" ${limit ? "disabled" : ""}>+</button>
          </div>
        </div>
        <strong>${inStock ? money(lineTotal) : warning}</strong>
      </div>`;
  });

  if (!rows) rows = "<p>Your bag is empty.</p>";
  const summary = available
    ? `<p class="row">Subtotal <strong>${money(total)}</strong></p>`
    : '<p class="sold">Reduce or remove unavailable options to continue.</p>';
  const preview = bag.length && available
    ? '<button class="primary" data-action="order">Preview WhatsApp order</button>'
    : "";
  openDrawer("Shopping bag", `
    ${rows}${summary}${preview}
    <div class="row">
      <button class="link" data-action="close">Continue shopping</button>
      ${bag.length ? '<button class="link" data-action="clear">Clear cart</button>' : ""}
    </div>`);
}

function syncShop() {
  bag = restoreBag();
  saved = restoreWishlist();
  refreshCounts();
  if (!drawer.open) return;
  if (byId("save")) updateDetails();
  if (byId("drawerTitle").textContent === "Shopping bag") showBag();
  if (byId("drawerTitle").textContent === "Wishlist") displayList("Wishlist", "");
}
window.addEventListener("pageshow", (event) => {
  if (event.persisted) syncShop();
});
window.addEventListener("storage", (event) => {
  if (!event.key || event.key === bagKey || event.key === savedKey) syncShop();
});
refreshCounts();
