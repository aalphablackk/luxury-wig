// Product choices live in the drawer until the shopper saves or adds one.
let selectedWig;
let selectedColour;
let selectedLength;
let selectedQuantity;
let currentLook;

function showProduct(wig, back = false, optionId = "", exact = false, lookKey = "") {
  selectedWig = wig;
  currentLook = lookKey || offerFor(wig).key;
  const startingOption = wig.variants.find((option) => option.id === optionId) || wig.variants[0];
  selectedColour = startingOption.colour;
  selectedLength = exact || wig.variants.length === 1 ? startingOption.length : "";
  selectedQuantity = 1;

  openDrawer(wig.name, `
    <div class="detail-head">
      <img class="detailPhoto" id="detailPhoto" alt="">
      <div>
        <span class="eyebrow">${wig.texture}</span>
        <p>${wig.lace}</p>
        <strong id="optionPrice"></strong>
        <div class="angles" id="views">
          <button onclick="detailView(false)">Front</button>
          <button onclick="detailView(true)">Back</button>
        </div>
      </div>
    </div>
    <p class="note">${wig.detail}</p>
    <fieldset>
      <legend>Colour</legend>
      <div class="choices" id="colourChoices"></div>
    </fieldset>
    <fieldset>
      <legend>Length in inches</legend>
      <div class="choices" id="lengthChoices"></div>
    </fieldset>
    <div class="row">
      <span>Quantity</span>
      <div class="stepper">
        <button id="less" aria-label="Decrease quantity" onclick="changeQuantity(-1)">−</button>
        <span id="quantity"></span>
        <button id="moreUnits" aria-label="Increase quantity" onclick="changeQuantity(1)">+</button>
      </div>
    </div>
    <p id="availability" role="status"></p>
    <button class="primary" id="add">Add to bag</button>
    <button class="secondary" id="orderPreview">Preview WhatsApp order</button>
    <button class="link" id="save">Save to wishlist</button>
    <p class="note">Preview only · Sample photos, specifications and stock</p>`);

  buildColourButtons();
  buildLengthButtons();
  detailView(back);
  updateDetails();
}

function optionsForColour() {
  return selectedWig.variants.filter((option) => option.colour === selectedColour);
}

function detailView(back) {
  const option = optionsForColour()[0];
  const hasBack = selectedWig.hasBack && !option.image;
  const useBack = Boolean(back && hasBack);
  const image = byId("detailPhoto");
  image.src = photo(selectedWig, useBack, option);
  image.alt = selectedWig.name + ", " + selectedColour + (useBack ? ", back" : ", front");
  byId("views").hidden = !hasBack;
  const buttons = byId("views").children;
  buttons[0].setAttribute("aria-pressed", !useBack);
  buttons[1].setAttribute("aria-pressed", useBack);
}

function buildColourButtons() {
  const colours = [];
  selectedWig.variants.forEach((option) => {
    if (!colours.includes(option.colour)) colours.push(option.colour);
  });
  colours.forEach((colour) => {
    const button = document.createElement("button");
    button.textContent = colour;
    button.onclick = function () {
      if (selectedColour === colour) return;
      selectedColour = colour;
      currentLook = offerFor(selectedWig, optionsForColour()).key;
      selectedLength = "";
      selectedQuantity = 1;
      buildLengthButtons();
      detailView(false);
      updateDetails();
    };
    byId("colourChoices").appendChild(button);
  });
}

function buildLengthButtons() {
  byId("lengthChoices").innerHTML = "";
  optionsForColour().forEach((option) => {
    const button = document.createElement("button");
    button.value = option.length;
    button.textContent = option.length + "″";
    // A sold-out length remains selectable so the shopper can see its price.
    if (option.stock === 0) {
      button.textContent += " · Sold out";
      button.className = "sold";
    }
    button.onclick = function () {
      selectedLength = Number(button.value);
      selectedQuantity = 1;
      updateDetails();
    };
    byId("lengthChoices").appendChild(button);
  });
}

function changeQuantity(step) {
  const option = findVariant(selectedWig, selectedColour, selectedLength);
  const next = selectedQuantity + step;
  if (!option || next < 1 || next > option.stock) return;
  selectedQuantity = next;
  updateDetails();
}

function updateDetails() {
  const option = findVariant(selectedWig, selectedColour, selectedLength);
  const available = option && option.stock >= selectedQuantity;
  const alreadyInBag = option ? bagQuantity(option.id) : 0;

  document.querySelectorAll("#colourChoices button").forEach((button) => {
    button.setAttribute("aria-pressed", button.textContent === selectedColour);
  });
  document.querySelectorAll("#lengthChoices button").forEach((button) => {
    button.setAttribute("aria-pressed", Number(button.value) === selectedLength);
  });

  byId("optionPrice").textContent = option
    ? money(option.price)
    : offerFor(selectedWig, optionsForColour()).priceText;
  byId("quantity").textContent = selectedQuantity;
  byId("less").disabled = selectedQuantity === 1;
  byId("moreUnits").disabled = !available || selectedQuantity >= option.stock;

  let status = "Choose a length to see availability.";
  if (option && option.stock === 0) status = "Sold out · Choose another length or colour.";
  if (available) {
    status = option.stock + " in stock · " + money(option.price * selectedQuantity) + " total";
    if (alreadyInBag) status += " · " + alreadyInBag + " in bag";
  }
  byId("availability").textContent = status;
  byId("add").disabled = !available || alreadyInBag + selectedQuantity > option.stock;
  byId("add").textContent = available && byId("add").disabled ? "Bag limit reached" : "Add to bag";
  byId("orderPreview").disabled = !available;

  // A shopper can bookmark a look before choosing a length.
  const key = option ? option.id : currentLook;
  const matches = savedForCard(key);
  let label = option ? "Save to wishlist" : "Save this look to wishlist";
  if (matches.length === 1) label = "Remove from wishlist";
  const review = matches.length > 0 && !saved.includes(key);
  if (review) label = "View saved choices";
  byId("save").textContent = label;
  byId("save").onclick = function () {
    if (review) showList("Wishlist");
    else saveLook(key);
  };

  byId("add").onclick = () => addToBag(option.id, selectedQuantity);
  byId("orderPreview").onclick = () => previewOrder([{ id: option.id, quantity: selectedQuantity }]);
}
