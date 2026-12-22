// The earlier preview sold exactly one option per style. Keep that exact choice.
// In particular, an old Body Wave is the 20-inch black one, even if sold out.
const previousOptions = {
  bob: "bob-black-10",
  copper: "copper-caramel-14",
  wave: "wave-black-20",
  honey: "honey-brown-22",
  deep: "deep-black-18",
  silk: "silk-black-24",
  berry: "berry-burgundy-12",
  mocha: "mocha-chestnut-20",
};

function readList(key) {
  try {
    const data = JSON.parse(localStorage.getItem(key));
    if (Array.isArray(data)) return data;
  } catch {
    // Shopping can continue in memory when browser storage is unavailable.
  }
  return [];
}

function restoreBag() {
  const rows = [];
  readList("luxury-bag").forEach((entry) => {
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

function restoreWishlist() {
  const ids = [];
  readList("luxury-saved").forEach((key) => {
    const id = previousOptions[key] || key;
    if (findItem(id) && !ids.includes(id)) ids.push(id);
  });
  return ids;
}

let bag = restoreBag();
let saved = restoreWishlist();

function isSaved(key) {
  if (saved.includes(key)) return true;
  const wig = wigs.find((item) => item.id === key);
  if (!wig) return false;
  return Boolean(wig.variants.find((option) => saved.includes(option.id)));
}

function refreshCounts() {
  const units = bag.reduce((total, row) => total + row.quantity, 0);
  byId("savedCount").textContent = saved.length || "";
  byId("bagCount").textContent = units || "";
  document.querySelectorAll(".favourite").forEach((button) => {
    button.setAttribute("aria-pressed", isSaved(button.dataset.id));
  });
}

function saveShop() {
  refreshCounts();
  try {
    localStorage.setItem("luxury-saved", JSON.stringify(saved));
    localStorage.setItem("luxury-bag", JSON.stringify(bag));
  } catch {
    // Keep the selections for this page visit.
  }
}

function saveLook(id) {
  if (!findItem(id)) return;
  if (saved.includes(id)) saved = saved.filter((key) => key !== id);
  else saved.push(id);
  saveShop();
  if (drawer.open && byId("save")) updateDetails();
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

function showBag() {
  let rows = "";
  let total = 0;
  let available = true;

  bag.forEach((row) => {
    const { wig, option } = findItem(row.id);
    const inStock = row.quantity <= option.stock;
    const lineTotal = row.quantity * option.price;
    if (inStock) total += lineTotal;
    else available = false;

    const limit = row.quantity >= option.stock;
    const label = wig.name + ", " + description(option);
    const warning = option.stock === 0 ? "Sold out" : "Only " + option.stock + " left";
    rows += `
      <div class="result bag-row">
        <img src="${photo(wig, false, option)}" alt="">
        <div>
          ${wig.name}<small>${description(option)}</small>
          <div class="stepper">
            <button aria-label="Remove one ${label}" onclick="removeOne('${row.id}')">−</button>
            ${row.quantity}
            <button aria-label="Add one ${label}" onclick="addToBag('${row.id}')" ${limit ? "disabled" : ""}>+</button>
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
    ? '<button class="primary" onclick="previewOrder(bag)">Preview WhatsApp order</button>'
    : "";
  openDrawer("Shopping bag", `
    ${rows}${summary}${preview}
    <button class="link" onclick="drawer.close()">Continue shopping</button>`);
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
  if (!event.key || event.key === "luxury-bag" || event.key === "luxury-saved") syncShop();
});
refreshCounts();
