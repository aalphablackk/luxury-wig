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
function productCard(offer, showHeart) {
  const wig = offer.wig;
  const option = offer.first;
  const open = "showProduct(wigs[" + wigs.indexOf(wig) + "], false, '" +
    option.id + "', " + offer.exact + ")";
  const stock = offer.soldOut ? '<small class="sold">Sold out</small>' : "";
  let heart = "";

  if (showHeart) {
    const action = offer.exact ? "saveLook('" + option.id + "')" : open;
    const label = offer.exact ? "Save " + wig.name : "Choose an option to save " + wig.name;
    const key = offer.exact ? option.id : wig.id;
    heart = `
      <button class="icon favourite" data-id="${key}" aria-label="${label}"
              aria-pressed="${isSaved(key)}" onclick="${action}">
        <svg><use href="#heart"/></svg>
      </button>`;
  }

  return `
    <article class="product reveal">
      <button class="view" onclick="${open}">
        <span class="crop"><img loading="lazy" src="${photo(wig, false, option)}" alt=""></span>
        <span>${wig.name}</span>
        <small>${offer.label}</small>
        <strong>${offer.priceText}</strong>
        ${stock}
      </button>
      ${heart}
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
  let html = "";
  wigs.forEach((wig) => {
    if (group === "Wishlist") {
      wig.variants.forEach((option) => {
        if (saved.includes(option.id)) html += resultRow(offerFor(wig, [option]));
      });
      return;
    }

    let options = matchingOptions(wig, "", "", term);
    if (group === "Natural black") {
      options = options.filter((option) => option.colour === "Natural black");
    }
    if (group === "Warm tones") {
      options = options.filter((option) => option.colour !== "Natural black");
    }
    if (options.length) html += resultRow(offerFor(wig, options));
  });

  if (!html && group === "Wishlist") {
    html = "<p>Choose a wig and save your preferred colour and length here.</p>";
  }
  byId("results").innerHTML = html || "<p>No matches. Try “wave” or “black”.</p>";
}

function resultRow(offer) {
  const wig = offer.wig;
  const option = offer.first;
  return `
    <button class="result" onclick="showProduct(wigs[${wigs.indexOf(wig)}], false, '${option.id}', ${offer.exact})">
      <img src="${photo(wig, false, option)}" alt="">
      <span>${wig.name}<small>${offer.label}</small></span>
      <strong>${offer.soldOut ? "Sold out" : offer.priceText}</strong>
    </button>`;
}
