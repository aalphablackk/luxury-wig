// Search and filter the complete list, then show it eight cards at a time.
const grid = byId("catalogueGrid");
const search = byId("find");
const order = byId("order");
const colour = byId("colour");
const lengthFilter = byId("lengthFilter");
const reset = byId("reset");
const more = byId("more");
// Build the category buttons from the current collection.
const groups = byId("textures");
groups.setAttribute("aria-label", "Filter by " + catalogue.group);
let textures;
function buildTextures() {
  const groupNames = [];
  for (const product of products) {
    const name = product[catalogue.group];
    if (!name || groupNames.includes(name)) continue;
    groupNames.push(name);
    const button = document.createElement("button");
    button.textContent = name;
    button.setAttribute("aria-pressed", "false");
    groups.appendChild(button);
  }
  textures = document.querySelectorAll("#textures button");
  textures.forEach(button => { button.onclick = () => selectTexture(button.textContent); });
}
const pageSize = 8;
let texture = "All";
let matches = [];

function buildFilter(menu, field) {
  menu.setAttribute("aria-label", "Filter by " + field.label.toLowerCase());
  menu.options[0].textContent = "All " + field.plural;
  const values = [];
  for (const product of products) {
    for (const option of product.variants) {
      const value = option[field.key];
      if (!values.includes(value)) values.push(value);
    }
  }
  if (values.every(Number.isFinite)) values.sort((a, b) => a - b);
  else if (field === catalogue.first) values.sort();
  values.forEach((value) => addOption(menu, value, value + (field.unit || "")));
}

function addOption(menu, value, label) {
  const option = document.createElement("option");
  option.value = value;
  option.textContent = label;
  menu.appendChild(option);
}

function applyFilters() {
  const term = search.value.trim().toLowerCase();
  matches = [];

  products.forEach((product) => {
    if (texture !== "All" && texture !== product[catalogue.group]) return;
    const options = matchingOptions(product, colour.value, lengthFilter.value, term);
    if (options.length > 0) {
      matches.push(offerFor(product, options));
    }
  });

  sortMatches();

  reset.hidden =
    !term &&
    texture === "All" &&
    !colour.value &&
    !lengthFilter.value &&
    order.value === "featured";
  grid.innerHTML = "";
  byId("empty").hidden = matches.length !== 0 || catalogueOffline;
  showNextBatch();
}

// Sort the filtered copy so the original product list stays in its initial order.
function sortMatches() {
  if (order.value === "low") {
    matches.sort((a, b) => a.price - b.price);
  } else if (order.value === "high") {
    matches.sort((a, b) => b.price - a.price);
  } else {
    matches.sort(featuredFirst);
  }
}

// Equal groups keep their original order. A negative result puts a first.
function featuredFirst(a, b) {
  const aIsFeatured = featuredIds.includes(a.product.id);
  const bIsFeatured = featuredIds.includes(b.product.id);

  if (aIsFeatured === bIsFeatured) return 0;
  if (aIsFeatured) return -1;
  return 1;
}

function showNextBatch() {
  const start = grid.children.length;
  const batch = matches.slice(start, start + pageSize);
  const html = batch.map(productCard).join("");
  grid.insertAdjacentHTML("beforeend", html);
  updateResultCount();
  watchReveals();

  // Keep keyboard focus on the first new card after Show more.
  if (start > 0 && batch.length > 0) {
    grid.children[start].querySelector("button").focus();
  }
}

function updateResultCount() {
  const shown = grid.children.length;
  more.hidden = shown >= matches.length;
  const label = matches.length === 1 ? catalogue.item : catalogue.items;
  if (more.hidden) {
    byId("count").textContent = matches.length + " " + label;
  } else {
    byId("count").textContent = shown + " of " + matches.length + " " + catalogue.items;
  }
}

function selectTexture(name) {
  texture = name;
  textures.forEach((button) =>
    button.setAttribute("aria-pressed", button.textContent === name),
  );
  applyFilters();
}

// Connect the controls to the functions above.

search.oninput = applyFilters;
colour.onchange = applyFilters;
lengthFilter.onchange = applyFilters;
order.onchange = applyFilters;
more.onclick = showNextBatch;
reset.onclick = function () {
  colour.value = "";
  lengthFilter.value = "";
  search.value = "";
  order.value = "featured";
  selectTexture("All");
  search.focus();
};

startShop(function () {
  buildStyleLinks();
  if (!products.length) {
    document.querySelector(".tools").hidden = true;
    document.querySelector(".filter-bar").hidden = true;
    if (!catalogueOffline) grid.textContent = "No products available yet.";
    return;
  }
  buildTextures();
  buildFilter(colour, catalogue.first);
  buildFilter(lengthFilter, catalogue.second);
  applyFilters();
});
