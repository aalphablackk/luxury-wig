// Product choices live in the drawer until the shopper saves or adds one.
let selectedProduct;
let firstChoice;
let secondChoice;
let selectedQuantity;
let currentLook;

function showProduct(product, back = false, optionId = "", exact = false, lookKey = "") {
  selectedProduct = product;
  currentLook = lookKey || offerFor(product).key;
  const startingOption = product.variants.find((option) => option.id === optionId) || product.variants[0];
  firstChoice = firstValue(startingOption);
  secondChoice = exact || product.variants.length === 1 ? secondValue(startingOption) : "";
  selectedQuantity = 1;

  openDrawer(product.name, `
    <div class="detail-head">
      <img class="detailPhoto" id="detailPhoto" alt="">
      <div>
        <span class="eyebrow">${product[catalogue.group] || ""}</span>
        <p>${product[catalogue.specification] || ""}</p>
        <strong id="optionPrice"></strong>
        <div class="angles" id="views">
          <button onclick="detailView(false)">Front</button>
          <button onclick="detailView(true)">Back</button>
        </div>
      </div>
    </div>
    <p class="note">${product.detail}</p>
    <fieldset>
      <legend>${catalogue.first.label}</legend>
      <div class="choices" id="colourChoices"></div>
    </fieldset>
    <fieldset>
      <legend>${catalogue.second.label}${catalogue.second.unit ? " in" + catalogue.second.unit : ""}</legend>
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

  buildFirstButtons();
  buildSecondButtons();
  detailView(back);
  updateDetails();
}

function matchingFirstChoice() {
  return selectedProduct.variants.filter((option) => firstValue(option) === firstChoice);
}

function detailView(back) {
  const option = findVariant(selectedProduct, firstChoice, secondChoice) || matchingFirstChoice()[0];
  const hasBack = selectedProduct.hasBack && !option.frontPhoto && !option.image;
  const useBack = Boolean(back && hasBack);
  const image = byId("detailPhoto");
  image.src = photo(selectedProduct, useBack, option);
  image.alt = selectedProduct.name + ", " + firstChoice + (useBack ? ", back" : ", front");
  byId("views").hidden = !hasBack;
  const buttons = byId("views").children;
  buttons[0].setAttribute("aria-pressed", !useBack);
  buttons[1].setAttribute("aria-pressed", useBack);
}

function buildFirstButtons() {
  const colours = [];
  selectedProduct.variants.forEach((option) => {
    if (!colours.includes(firstValue(option))) colours.push(firstValue(option));
  });
  colours.forEach((colour) => {
    const button = document.createElement("button");
    button.textContent = colour;
    button.onclick = function () {
      if (firstChoice === colour) return;
      firstChoice = colour;
      currentLook = offerFor(selectedProduct, matchingFirstChoice()).key;
      secondChoice = "";
      selectedQuantity = 1;
      buildSecondButtons();
      detailView(false);
      updateDetails();
    };
    byId("colourChoices").appendChild(button);
  });
}

function buildSecondButtons() {
  byId("lengthChoices").innerHTML = "";
  matchingFirstChoice().forEach((option) => {
    const button = document.createElement("button");
    button.value = secondValue(option);
    button.textContent = secondValue(option) + catalogue.second.symbol;
    // A sold-out length remains selectable so the shopper can see its price.
    if (option.stock === 0) {
      button.textContent += " · Sold out";
      button.className = "sold";
    }
    button.onclick = function () {
      secondChoice = button.value;
      detailView(false);
      selectedQuantity = 1;
      updateDetails();
    };
    byId("lengthChoices").appendChild(button);
  });
}

function changeQuantity(step) {
  const option = findVariant(selectedProduct, firstChoice, secondChoice);
  const next = selectedQuantity + step;
  if (!option || next < 1 || next > option.stock) return;
  selectedQuantity = next;
  updateDetails();
}

function updateDetails() {
  const option = findVariant(selectedProduct, firstChoice, secondChoice);
  const available = option && option.stock >= selectedQuantity;
  const alreadyInBag = option ? bagQuantity(option.id) : 0;

  document.querySelectorAll("#colourChoices button").forEach((button) => {
    button.setAttribute("aria-pressed", button.textContent === firstChoice);
  });
  document.querySelectorAll("#lengthChoices button").forEach((button) => {
    button.setAttribute("aria-pressed", button.value === secondChoice);
  });

  byId("optionPrice").textContent = option
    ? money(option.price)
    : offerFor(selectedProduct, matchingFirstChoice()).priceText;
  byId("quantity").textContent = selectedQuantity;
  byId("less").disabled = selectedQuantity === 1;
  byId("moreUnits").disabled = !available || selectedQuantity >= option.stock;

  let status = "Choose a " + catalogue.second.label.toLowerCase() + " to see availability.";
  if (option && option.stock === 0) status = "Sold out · Choose another option.";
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
