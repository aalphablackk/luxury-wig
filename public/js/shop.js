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

// Only catalogue data goes into the card template. Search text stays in the input.
function openOffer(key) {
  const offer = offerFromKey(key);
  if (offer) showProduct(offer.wig, false, offer.first.id, offer.exact, offer.key);
}

function productCard(offer) {
  const wig = offer.wig;
  const option = offer.first;
  const stock = offer.soldOut ? '<small class="sold">Sold out</small>' : "";
  const isSaved = savedForCard(offer.key).length > 0;

  return `
    <article class="product reveal">
      <button class="view" onclick="openOffer('${offer.key}')">
        <span class="crop"><img loading="lazy" src="${photo(wig, false, option)}" alt=""></span>
        <span>${wig.name}</span>
        <small>${offer.label}</small>
        <strong>${offer.priceText}</strong>
        ${stock}
      </button>
      <button class="icon favourite" data-id="${offer.key}"
              aria-label="${wig.name} wishlist" aria-pressed="${isSaved}"
              onclick="saveLook('${offer.key}')">
        <svg><use href="#heart"/></svg>
      </button>
    </article>`;
}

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
  if (group === "Wishlist") {
    let rows = "";
    saved.forEach((key) => {
      const offer = offerFromKey(key);
      rows += `
        <div class="saved-row">
          ${resultRow(offer)}
          <button class="link" aria-label="Remove ${offer.wig.name}, ${offer.label}"
                  onclick="removeSaved('${offer.key}')">Remove</button>
        </div>`;
    });
    byId("results").innerHTML = rows || "<p>Tap a heart to save a wig here.</p>";
    return;
  }

  let html = "";
  wigs.forEach((wig) => {
    let options = matchingOptions(wig, "", "", term);
    if (group === "Natural black") {
      options = options.filter((option) => option.colour === "Natural black");
    }
    if (group === "Warm tones") {
      options = options.filter((option) => option.colour !== "Natural black");
    }
    if (options.length) html += resultRow(offerFor(wig, options));
  });

  byId("results").innerHTML = html || "<p>No matches. Try “wave” or “black”.</p>";
}

function resultRow(offer) {
  const wig = offer.wig;
  const option = offer.first;
  return `
    <button class="result" onclick="openOffer('${offer.key}')">
      <img src="${photo(wig, false, option)}" alt="">
      <span>${wig.name}<small>${offer.label}</small></span>
      <strong>${offer.soldOut ? "Sold out" : offer.priceText}</strong>
    </button>`;
}
