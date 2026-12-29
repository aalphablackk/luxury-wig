// The two version stamps protect unsaved work in other dashboard tabs.
const stockPanel = document.getElementById("stockPanel");
const stockMessage = document.getElementById("stockMessage");
const stockList = document.getElementById("stockList");
const itemForm = document.getElementById("itemForm");
const variantList = document.getElementById("variantList");
const pictureMenu = itemForm.elements.picture;
let stockVersions;
let stockItems = [];
let editing;

// Field names and labels are shared by the editor, inventory checks and shop.
const itemKeys = ["name", catalogue.group, catalogue.specification, "detail", "picture"];
for (const field of ["group", "specification"]) {
  const label = document.getElementById(field + "Label");
  label.textContent = catalogue[field + "Label"];
  label.nextElementSibling.name = catalogue[field];
}
pictureMenu.closest("label").hidden = !catalogue.useSamples;
profileForm.elements.heading.placeholder = "Featured " + catalogue.items;

for (const sample of bundled) pictureMenu.add(new Option(sample.name, sample.id));
pictureMenu.onchange = () => {
  const image = document.getElementById("stockPicture");
  image.hidden = pictureMenu.disabled || !pictureMenu.value;
  if (pictureMenu.value) image.src = "/images/" + pictureMenu.value + ".webp";
};

async function openInventory(owner) {
  const session = token;
  stockPanel.hidden = !owner;
  itemForm.hidden = true;
  stockList.replaceChildren();
  stockMessage.textContent = "Loading products…";
  document.getElementById("newItem").disabled = true;
  try {
    const [published, drafts] = await Promise.all([
      readInventory("published"), owner ? readInventory("drafts", session) : { items: [] },
    ]);
    if (session !== token) return;
    stockVersions = { published: published.version, drafts: drafts.version };
    const initial = bundled.map(item => ({
      ...item, picture: item.id, published: true, featured: featuredIds.includes(item.id),
    }));
    stockItems = [...(published.version ? published.items : initial), ...drafts.items];
    checkInventory(stockItems);
    renderStock();
    document.getElementById("newItem").disabled = false;
    stockMessage.textContent = published.version || !catalogue.useSamples ? "" : "The first save imports the current sample catalogue. Review the sample stock and prices before accepting orders.";
  } catch {
    if (session !== token) return;
    stockMessage.textContent = "Inventory unavailable. Check the rules and reload before editing.";
    document.getElementById("stock").hidden = true;
  }
}

function renderStock() {
  document.getElementById("stock").hidden = false;
  showStock(stockItems.filter(item => item.published));
  stockList.replaceChildren();
  for (const item of stockItems) {
    const row = document.createElement("div");
    row.className = "stockRow";
    const image = document.createElement("img");
    image.loading = "lazy";
    image.decoding = "async";
    image.src = cloudPhoto(item.frontPhoto) || "/images/" + item.picture + ".webp";
    image.alt = "";
    const info = document.createElement("div");
    info.textContent = item.name;
    const note = document.createElement("small");
    const quantity = item.variants.reduce((total, option) => total + option.stock, 0);
    const price = Math.min(...item.variants.map(option => option.price));
    note.textContent = (item.published ? "Published" : "Draft") + (item.featured ? " · Featured" : "") +
      " · " + quantity + " units · From " + formatPrice(price);
    info.append(note);
    const edit = document.createElement("button");
    edit.className = "link";
    edit.textContent = "Edit";
    edit.setAttribute("aria-label", "Edit " + item.name);
    edit.onclick = () => editItem(item);
    row.append(image, info, edit);
    stockList.append(row);
  }
}

function addOption(option = {}) {
  const row = document.createElement("fieldset");
  row.dataset.id = option.id || crypto.randomUUID();
  if (option.image) row.dataset.image = option.image;
  row.innerHTML = `
    <legend>Variant</legend>
    <label>${catalogue.first.label}<input name="${catalogue.first.key}" maxlength="45" required></label>
    <label>${catalogue.second.label} ${catalogue.second.symbol}<input name="${catalogue.second.key}" maxlength="45" required></label>
    <label>Price (${currencySymbol})<input name="price" type="number" min="1" max="100000000" required></label>
    <label>Stock<input name="stock" type="number" min="0" max="10000" required></label>
    <button type="button" class="link">Remove option</button>`;
  row.querySelectorAll("input").forEach(input => {
    if (input.name === catalogue.second.key && catalogue.second.numeric) {
      input.type = "number";
      input.min = 1;
      input.max = catalogue.second.max;
    }
    input.value = option[input.name] ?? "";
  });
  row.querySelector("button").onclick = async () => {
    if (variantList.childElementCount === 1) return confirmAction("One option required", "Edit the remaining option or add another first.");
    if (await confirmAction("Remove option?", "Save the product to apply this change.", "Remove")) row.remove();
  };
  row.append(photoField("Option photo (optional)", "frontPhoto", option.frontPhoto));
  variantList.append(row);
}

function editItem(item) {
  editing = item;
  itemForm.reset();
  for (const key of itemKeys) {
    itemForm.elements.namedItem(key).value = item?.[key] || "";
  }
  editPhotos(item);
  for (const key of ["published", "featured"]) itemForm.elements[key].checked = Boolean(item?.[key]);
  variantList.replaceChildren();
  (item?.variants || [{}]).forEach(addOption);
  document.getElementById("deleteItem").hidden = !item;
  document.getElementById("itemTitle").textContent = item ? "Edit product" : "New product";
  stockList.hidden = true;
  document.getElementById("newItem").hidden = true;
  itemForm.hidden = false;
  itemForm.elements.namedItem("name").focus();
}

function closeItem() {
  activePicker = null;
  library?.hide?.();
  mainPhotos.replaceChildren();
  itemForm.hidden = true;
  document.getElementById("newItem").hidden = false;
  stockList.hidden = false;
  editing = null;
}

async function commitInventory(next, title, message, action) {
  try { checkInventory(next); } catch (error) {
    return confirmAction("Check product", error.message);
  }
  if (!stockVersions.published && catalogue.useSamples) message += " This also imports the current shop catalogue.";
  if (!await confirmAction(title, message, action) || !token) return;
  const root = "projects/" + connection.project + "/databases/(default)/documents";
  const lists = ["published", "drafts"];
  const writes = lists.map(list => {
    const items = next.filter(item => item.published === (list === "published"));
    const version = stockVersions[list];
    return {
      update: { name: root + "/inventory/" + list, fields: { items: { stringValue: JSON.stringify(items) } } },
      currentDocument: version ? { updateTime: version } : { exists: false },
    };
  });
  document.querySelector("main").inert = true;
  try {
    const result = await fetch(connection.database + "/v1/" + root + ":commit", {
      method: "POST", headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" },
      body: JSON.stringify({ writes }), signal: AbortSignal.timeout(10000), redirect: "error",
    });
    if (result.status === 401 || result.status === 403) {
      signOut();
      return confirmAction("Save denied", "Sign in again with the owner account.");
    }
    if (!result.ok) throw new Error();
    const data = await result.json();
    lists.forEach((list, index) => { stockVersions[list] = data.writeResults[index].updateTime; });
    stockItems = next;
    closeItem();
    renderStock();
    stockMessage.textContent = "Saved. Refresh the shop to see the published catalogue.";
    confirmAction("Inventory saved", "Only published products appear in the shop.");
  } catch {
    confirmAction("Save unconfirmed", "Another tab may have changed the catalogue. Reload and check your inventory before retrying.");
  } finally {
    document.querySelector("main").inert = false;
  }
}

itemForm.onsubmit = event => {
  event.preventDefault();
  const item = { id: editing?.id || crypto.randomUUID() };
  for (const key of itemKeys) {
    item[key] = itemForm.elements.namedItem(key).value.trim();
  }
  for (const input of itemForm.querySelectorAll("[data-photo]")) {
    if (input.value.trim() !== input.dataset.ready) {
      input.focus();
      return confirmAction("Check photo", "Wait for the preview or remove the unavailable photo before saving.");
    }
  }
  for (const input of mainPhotos.querySelectorAll("[data-photo]")) {
    if (input.dataset.ready) item[input.dataset.photo] = input.dataset.ready;
  }
  if (item.frontPhoto) item.picture = "";
  item.published = itemForm.elements.published.checked;
  item.featured = itemForm.elements.featured.checked;
  item.variants = Array.from(variantList.children, row => {
    const option = { id: row.dataset.id };
    for (const input of row.querySelectorAll("input[name]")) {
      option[input.name] = input.type === "number" ? input.valueAsNumber : input.value.trim();
    }
    const customPhoto = row.querySelector("[data-photo]").dataset.ready;
    if (customPhoto) option.frontPhoto = customPhoto;
    else if (!item.frontPhoto && row.dataset.image && item.picture === editing?.picture) option.image = row.dataset.image;
    return option;
  });
  const next = editing ? stockItems.map(old => old.id === item.id ? item : old) : [...stockItems, item];
  const status = item.published ? " will be visible to customers." : " will be saved privately as a draft.";
  commitInventory(next, "Save product?", item.name + status, "Save product");
};

document.getElementById("newItem").onclick = () => editItem(null);
document.getElementById("addOption").onclick = () => addOption();
document.getElementById("cancelItem").onclick = closeItem;
document.getElementById("deleteItem").onclick = () => {
  commitInventory(stockItems.filter(item => item.id !== editing.id), "Delete product?",
    editing.name + " and all its options will be permanently removed. Uncheck Published to keep a draft instead.", "Delete product");
};
