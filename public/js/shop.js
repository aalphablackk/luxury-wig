// Small preview of the shopping flow. Only IDs are stored, never customer details.
const drawer = byId("drawer");
const inside = byId("inside");

// 1. Restore only IDs that still exist in the catalogue.
function readIds(key) {
  try {
    const ids = JSON.parse(localStorage.getItem(key)) || [];
    return ids.filter((id) => wigs.find((wig) => wig.id === id));
  } catch {
    return [];
  }
}

let saved = readIds("luxury-saved");
let bag = readIds("luxury-bag");

function refreshCounts() {
  byId("savedCount").textContent = saved.length || "";
  byId("bagCount").textContent = bag.length || "";
}

function saveShop() {
  refreshCounts();
  try {
    localStorage.setItem("luxury-saved", JSON.stringify(saved));
    localStorage.setItem("luxury-bag", JSON.stringify(bag));
  } catch {
    // The controls still work for this visit if local storage is unavailable.
  }
}

// 2. Product details, search, the bag and guides share this dialog.
function openDrawer(title, html) {
  if (byId("rail")) stopShow();
  closeMenus();
  byId("drawerTitle").textContent = title;
  inside.innerHTML = html;
  if (!drawer.open) drawer.showModal();
  drawer.scrollTop = 0;
  byId("drawerTitle").focus();
}

drawer.addEventListener("click", (event) => {
  const leftEdge = drawer.getBoundingClientRect().left;
  if (event.target === drawer && event.clientX < leftEdge) {
    drawer.close();
  }
});

function showProduct(wig, back = false) {
  const index = wigs.indexOf(wig);
  const viewName = back ? "back" : "front";
  let viewButtons = "";

  if (wig.hasBack) {
    viewButtons = `
      <div class="angles">
        <button aria-pressed="${!back}" onclick="detailView(${index}, false)">Front</button>
        <button aria-pressed="${back}" onclick="detailView(${index}, true)">Back</button>
      </div>`;
  }

  const details = `
    <img class="detailPhoto" id="detailPhoto"
         src="${photo(wig, back)}" alt="${wig.name} ${viewName}">
    ${viewButtons}
    <p>${wig.detail}</p>
    <div class="row">
      <span>${description(wig)}</span>
      <strong>${money(wig.price)}</strong>
    </div>
    <button class="primary" onclick="addToBag(${index})">Add to bag</button>
    <button class="link" id="save" onclick="saveLook(${index})">${saveLabel(wig)}</button>
    <p class="note">Preview only · Sample prices and imagery</p>`;

  openDrawer(wig.name, details);
}

function detailView(index, back) {
  const wig = wigs[index];
  const image = byId("detailPhoto");
  image.src = photo(wig, back);
  image.alt = wig.name + (back ? " back" : " front");

  const buttons = inside.querySelectorAll(".angles button");
  buttons[0].setAttribute("aria-pressed", !back);
  buttons[1].setAttribute("aria-pressed", back);
}

// 3. A wishlist can contain each product only once.
function saveLabel(wig) {
  return saved.includes(wig.id) ? "Remove from wishlist" : "Save to wishlist";
}

function saveLook(index) {
  const wig = wigs[index];
  if (saved.includes(wig.id)) {
    saved = saved.filter((id) => id !== wig.id);
  } else {
    saved.push(wig.id);
  }

  saveShop();
  if (byId("save")) byId("save").textContent = saveLabel(wig);
  updateHearts();
}

// The header opens a short list. The All wigs page has its own filters.
function showList(group) {
  let searchBox = "";
  if (group === "Search") {
    searchBox = `<input type="search" id="query"
      aria-label="Search by style or colour" placeholder="Search by style or colour">`;
  }

  openDrawer(group, searchBox + '<div id="results" aria-live="polite"></div>');

  if (group === "Search") {
    const input = byId("query");
    input.oninput = function () {
      displayList(group, input.value.trim().toLowerCase());
    };
    input.focus();
  }
  displayList(group, "");
}

function displayList(group, term) {
  let html = "";

  wigs.forEach((wig, index) => {
    if (group === "Wishlist" && !saved.includes(wig.id)) return;
    if (group === "Natural black" && wig.colour !== group) return;
    if (group === "Warm tones" && wig.colour === "Natural black") return;

    const words = (wig.name + " " + description(wig)).toLowerCase();
    if (group === "Search" && !words.includes(term)) return;

    html += `
      <button class="result" onclick="showProduct(wigs[${index}])">
        <img src="${photo(wig)}" alt="">
        <span>${wig.name}<small>${description(wig)}</small></span>
        <strong>${money(wig.price)}</strong>
      </button>`;
  });

  if (!html && group === "Wishlist") {
    html = "<p>Open a look and select Save to wishlist to keep it here.</p>";
  }
  byId("results").innerHTML = html || "<p>No matches. Try “wave” or “black”.</p>";
}

// 4. The bag stores one copy of the product ID for every unit.
function addToBag(index) {
  bag.push(wigs[index].id);
  saveShop();
  showBag();
}

function removeOne(index) {
  const position = bag.indexOf(wigs[index].id);
  if (position !== -1) bag.splice(position, 1);
  saveShop();
  showBag();
}

function showBag() {
  let rows = "";
  let total = 0;

  wigs.forEach((wig, index) => {
    const quantity = bag.filter((id) => id === wig.id).length;
    if (quantity === 0) return;

    const lineTotal = quantity * wig.price;
    total += lineTotal;
    rows += `
      <div class="result">
        <img src="${photo(wig)}" alt="">
        <div>
          ${wig.name}<small>${wig.inches} inches</small>
          <button aria-label="Remove one ${wig.name}" onclick="removeOne(${index})">−</button>
          ${quantity}
          <button aria-label="Add one ${wig.name}" onclick="addToBag(${index})">+</button>
        </div>
        <strong>${money(lineTotal)}</strong>
      </div>`;
  });

  if (rows === "") rows = "<p>Your bag is empty.</p>";
  openDrawer("Shopping bag", `
    ${rows}
    <p class="row">Subtotal <strong>${money(total)}</strong></p>
    <p class="note">This is a preview. Ordering and payment are unavailable.</p>
    <button class="primary" onclick="drawer.close()">Continue shopping</button>`);
}

function openGuide(topic) {
  const guides = {
    length: [
      "Choosing a length",
      "Use a tape measure from the crown of your head down to where you want the ends to fall. Curls can sit higher than straight hair of the same stretched length.",
    ],
    texture: [
      "Understanding textures",
      "Choose Sleek Bob for a sharp edge or Honey Straight for a longer silhouette. Body Wave gives a soft bend. Deep Curl and Copper Curls have more volume.",
    ],
    care: [
      "Caring for your wig",
      "Check the fibre and care label first. Gently detangle from the ends upwards, keep the lace free from tension and store the wig on a stand.",
    ],
  };
  openDrawer(guides[topic][0], "<p>" + guides[topic][1] + "</p>");
}

// 5. The homepage and catalogue use the same card.
// A sorted card still needs its position in the original product list.
function productCard(wig, showHeart) {
  const index = wigs.indexOf(wig);
  let heart = "";

  if (showHeart) {
    heart = `
      <button class="icon favourite" data-id="${wig.id}"
              aria-label="Save ${wig.name}" aria-pressed="${saved.includes(wig.id)}"
              onclick="saveLook(${index})">
        <svg><use href="#heart"/></svg>
      </button>`;
  }

  return `
    <article class="product reveal">
      <button class="view" onclick="showProduct(wigs[${index}])">
        <span class="crop"><img loading="lazy" src="${photo(wig)}" alt=""></span>
        <span>${wig.name}</span>
        <small>${description(wig)}</small>
        <strong>${money(wig.price)}</strong>
      </button>
      ${heart}
    </article>`;
}

function updateHearts() {
  document.querySelectorAll(".favourite").forEach((button) => {
    button.setAttribute("aria-pressed", saved.includes(button.dataset.id));
  });
}

// Reload saved items when Back restores an older copy of either page.
function syncShop() {
  saved = readIds("luxury-saved");
  bag = readIds("luxury-bag");
  refreshCounts();
  updateHearts();
}
window.addEventListener("pageshow", (event) => {
  if (event.persisted) syncShop();
});
window.addEventListener("storage", syncShop);
refreshCounts();
