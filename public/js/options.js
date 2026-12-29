function byId(id) {
  return document.getElementById(id);
}

function money(amount) {
  return "₦" + amount.toLocaleString("en-NG");
}

function photo(product, back = false, option = product.variants[0]) {
  if (option.frontPhoto) return cloudPhoto(option.frontPhoto);
  if (product.frontPhoto) return cloudPhoto(back && product.backPhoto ? product.backPhoto : product.frontPhoto);
  const name = option.image || product.picture || product.id;
  const suffix = back && product.hasBack && !option.image ? "-back" : "";
  return "images/" + name + suffix + ".webp";
}

// HTML select values are strings. Compare both numeric lengths and text sizes as strings.
function firstValue(option) {
  return String(option[catalogue.first.key]);
}

function secondValue(option) {
  return String(option[catalogue.second.key]);
}

function description(option) {
  return firstValue(option) + " · " + secondValue(option) + catalogue.second.unit;
}

function findVariant(product, first, second) {
  return product.variants.find((option) => {
    return firstValue(option) === String(first) && secondValue(option) === String(second);
  });
}

function findItem(id) {
  for (const product of products) {
    const option = product.variants.find((variant) => variant.id === id);
    if (option) return { product, option };
  }
}

function matchingOptions(product, colour = "", length = "", term = "") {
  return product.variants.filter((option) => {
    const words = product.name + " " + product[catalogue.group] + " " + description(option);
    const colourMatches = colour === "" || firstValue(option) === String(colour);
    const lengthMatches = length === "" || secondValue(option) === String(length);
    return colourMatches && lengthMatches && words.toLowerCase().includes(term);
  });
}

// Numeric choices can use a range. Text choices such as S, M and L cannot.
function optionSummary(options, field) {
  const values = options.map((option) => option[field.key]);
  const unit = field.unit || "";
  if (values.every((value) => value === values[0])) return values[0] + unit;
  if (values.every(Number.isFinite)) {
    values.sort((a, b) => a - b);
    return values[0] + "–" + values[values.length - 1] + unit;
  }
  return "Multiple " + field.plural;
}

// Use the lowest available price. Keep sold-out matches visible for comparison.
function offerFor(product, options = product.variants) {
  const available = options.filter((option) => option.stock > 0);
  const choices = available.length ? available : options;
  const first = choices.slice().sort((a, b) => a.price - b.price)[0];
  const differentPrices = choices.find((option) => option.price !== first.price);
  const prefix = differentPrices ? "From " : "";
  let label = description(first);
  if (options.length > 1) {
    label = optionSummary(options, catalogue.first) + " · " + optionSummary(options, catalogue.second);
  }

  return {
    product,
    first,
    label,
    // A card can represent several choices until the shopper picks a length.
    key: options.map((option) => option.id).join(","),
    exact: options.length === 1,
    price: first.price,
    priceText: prefix + money(first.price),
    soldOut: available.length === 0,
  };
}

// A single ID saves an exact option. A list of IDs saves a look to choose from later.
function offerFromKey(key) {
  if (typeof key !== "string") return;
  const ids = key.split(",");
  const item = findItem(ids[0]);
  if (!item) return;

  const options = item.product.variants.filter((option) => ids.includes(option.id));
  if (options.length !== ids.length) return;
  return offerFor(item.product, options);
}
