// Search and filter the complete list, then show it eight cards at a time.
const grid = byId("catalogueGrid");
const search = byId("find");
const order = byId("order");
const colour = byId("colour");
const lengthFilter = byId("lengthFilter");
const reset = byId("reset");
const more = byId("more");
const textures = document.querySelectorAll("#textures button");
const pageSize = 8;
let texture = "All";
let matches = [];

// Read each option from the same products used to make the cards.
// Like a course code, a colour or length should appear only once.
function buildFilterMenus() {
  const colours = [];
  const lengths = [];
  wigs.forEach((wig) => {
    if (!colours.includes(wig.colour)) colours.push(wig.colour);
    if (!lengths.includes(wig.inches)) lengths.push(wig.inches);
  });

  colours.sort();
  lengths.sort((a, b) => a - b);
  colours.forEach((name) => addOption(colour, name, name));
  lengths.forEach((inches) => addOption(lengthFilter, inches, inches + " inches"));
}

function addOption(menu, value, label) {
  const option = document.createElement("option");
  option.value = value;
  option.textContent = label;
  menu.appendChild(option);
}

function applyFilters() {
  const term = search.value.trim().toLowerCase();
  matches = wigs.filter((wig) => {
    const words = wig.name + " " + wig.texture + " " + description(wig);
    const textureMatches = texture === "All" || wig.texture === texture;
    const colourMatches = colour.value === "" || wig.colour === colour.value;
    // A select returns text, while the product stores inches as a number.
    const lengthMatches =
      lengthFilter.value === "" || wig.inches === Number(lengthFilter.value);
    return (
      textureMatches &&
      colourMatches &&
      lengthMatches &&
      words.toLowerCase().includes(term)
    );
  });

  sortMatches();

  reset.hidden =
    !term &&
    texture === "All" &&
    !colour.value &&
    !lengthFilter.value &&
    order.value === "featured";
  grid.innerHTML = "";
  byId("empty").hidden = matches.length !== 0;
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
  const aIsFeatured = featuredIds.includes(a.id);
  const bIsFeatured = featuredIds.includes(b.id);

  if (aIsFeatured === bIsFeatured) return 0;
  if (aIsFeatured) return -1;
  return 1;
}

function showNextBatch() {
  const start = grid.children.length;
  const batch = matches.slice(start, start + pageSize);
  const html = batch.map((wig) => productCard(wig, true)).join("");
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
  const label = matches.length === 1 ? "wig" : "wigs";
  if (more.hidden) {
    byId("count").textContent = matches.length + " " + label;
  } else {
    byId("count").textContent = shown + " of " + matches.length + " wigs";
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
textures.forEach((button) => {
  button.onclick = () => selectTexture(button.textContent);
});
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

buildFilterMenus();
applyFilters();
