// Both pages share one drawer for shopping and help.
const drawer = byId("drawer");
const inside = byId("inside");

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

function openGuide(topic) {
  openDrawer(guides[topic][0], "<p>" + guides[topic][1] + "</p>");
}

// Only catalogue data goes into the card template. Search text stays in the input.
function openOffer(key) {
  const offer = offerFromKey(key);
  if (offer) showProduct(offer.product, false, offer.first.id, offer.exact, offer.key);
}

function productCard(offer) {
  const product = offer.product;
  const option = offer.first;
  const stock = offer.soldOut ? '<small class="sold">Sold out</small>' : "";
  const isSaved = savedForCard(offer.key).length > 0;

  return `
    <article class="product reveal">
      <button class="view" data-action="openOffer" data-key="${offer.key}">
        <span class="crop"><img loading="lazy" src="${photo(product, false, option)}" alt=""></span>
        <span>${product.name}</span>
        <small>${offer.label}</small>
        <strong>${offer.priceText}</strong>
        ${stock}
      </button>
      <button class="icon favourite" data-id="${offer.key}"
              aria-label="${product.name} wishlist" aria-pressed="${isSaved}"
              data-action="saveLook" data-key="${offer.key}">
        <svg><use href="#heart"/></svg>
      </button>
    </article>`;
}

function showList(group) {
  let searchBox = "";
  if (group === "Search") {
    searchBox = `<input type="search" id="query"
      aria-label="Search products" placeholder="Search products">`;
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
  if (group === "Wishlist") {
    let rows = "";
    saved.forEach((key) => {
      const offer = offerFromKey(key);
      rows += `
        <div class="saved-row">
          ${resultRow(offer)}
          <button class="link" aria-label="Remove ${offer.product.name}, ${offer.label}"
                  data-action="removeSaved" data-key="${offer.key}">Remove</button>
        </div>`;
    });
    byId("results").innerHTML = rows || "<p>Tap a heart to save an item here.</p>";
    return;
  }

  let html = "";
  products.forEach((product) => {
    let options = matchingOptions(product, "", "", term);
    const collection = collections.find((entry) => entry.title === group);
    if (collection) options = options.filter(collection.matches);
    if (options.length) html += resultRow(offerFor(product, options));
  });

  byId("results").innerHTML = html || "<p>No matches. Try another search.</p>";
}

function resultRow(offer) {
  const product = offer.product;
  const option = offer.first;
  return `
    <button class="result" data-action="openOffer" data-key="${offer.key}">
      <img loading="lazy" decoding="async" src="${photo(product, false, option)}" alt="">
      <span>${product.name}<small>${offer.label}</small></span>
      <strong>${offer.soldOut ? "Sold out" : offer.priceText}</strong>
    </button>`;
}

// Bind one handler for both static controls and dynamically rendered cards.
// Attribute values are data. Only the actions below can run.
document.addEventListener("click", event => {
  const button = event.target.closest("button[data-action]");
  if (!button || button.disabled) return;
  const key = button.dataset.key;
  switch (button.dataset.action) {
    case "search": return showList("Search");
    case "wishlist": return showList("Wishlist");
    case "bag": return showBag();
    case "close": return drawer.close();
    case "previous": return move(-1);
    case "next": return move(1);
    case "front": return turn(false);
    case "back": return turn(true);
    case "current": return showProduct(featured[current], showingBack);
    case "guide": return openGuide(Object.keys(guides)[0]);
    case "clear": return clearCart();
    case "order": return previewOrder(bag);
    case "detailFront": return detailView(false);
    case "detailBack": return detailView(true);
    case "less": return changeQuantity(-1);
    case "more": return changeQuantity(1);
    case "choose": return choose(Number(key));
    case "openOffer": return openOffer(key);
    case "saveLook": return saveLook(key);
    case "removeSaved": return removeSaved(key);
    case "addToBag": return addToBag(key);
    case "removeOne": return removeOne(key);
  }
});
