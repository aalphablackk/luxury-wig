// A style has one card. Every combination sold separately has its own ID.
const wigs = [
  {
    id: "bob",
    name: "Sleek Bob",
    texture: "Straight",
    wall: "#f1ddc6",
    hasBack: true,
    detail: "A clean, blunt bob with a centre part and a smooth finish.",
    lace: "Closure",
    variants: [
      { id: "bob-black-10", colour: "Natural black", length: 10, price: 85000, stock: 4 },
    ],
  },
  {
    id: "copper",
    name: "Copper Curls",
    texture: "Curly",
    wall: "#ead3c4",
    hasBack: true,
    detail: "Springy shoulder-length curls with warm copper highlights.",
    lace: "Lace front",
    variants: [
      { id: "copper-caramel-14", colour: "Caramel brown", length: 14, price: 115000, stock: 2 },
    ],
  },
  {
    id: "wave",
    name: "Body Wave",
    texture: "Wavy",
    wall: "#f4d4cb",
    hasBack: true,
    detail: "Long, soft waves with a sweeping side part and plenty of movement.",
    lace: "Lace front",
    variants: [
      { id: "wave-black-16", colour: "Natural black", length: 16, price: 85000, stock: 5 },
      { id: "wave-black-18", colour: "Natural black", length: 18, price: 105000, stock: 3 },
      { id: "wave-black-20", colour: "Natural black", length: 20, price: 125000, stock: 0 },
      { id: "wave-chestnut-18", colour: "Chestnut brown", length: 18, price: 115000, stock: 2, image: "wave-chestnut" },
      { id: "wave-chestnut-22", colour: "Chestnut brown", length: 22, price: 145000, stock: 1, image: "wave-chestnut" },
    ],
  },
  {
    id: "honey",
    name: "Honey Straight",
    texture: "Straight",
    wall: "#eed3b4",
    hasBack: true,
    detail: "A sleek centre part with darker roots and honey-toned lengths.",
    lace: "Lace front",
    variants: [
      { id: "honey-brown-22", colour: "Honey brown", length: 22, price: 145000, stock: 3 },
    ],
  },
  {
    id: "deep",
    name: "Deep Curl",
    texture: "Curly",
    wall: "#f4d5bd",
    hasBack: true,
    detail: "Full, closely defined curls with a softly swept hairline.",
    lace: "Closure",
    variants: [
      { id: "deep-black-18", colour: "Natural black", length: 18, price: 110000, stock: 4 },
    ],
  },
  {
    id: "silk",
    name: "Silk Press",
    texture: "Straight",
    detail: "Long, sleek lengths with a centre part and a smooth, glossy finish.",
    lace: "Lace front",
    variants: [
      { id: "silk-black-24", colour: "Natural black", length: 24, price: 155000, stock: 3 },
    ],
  },
  {
    id: "berry",
    name: "Berry Bob",
    texture: "Straight",
    detail: "A rich burgundy bob with dark roots and a crisp, blunt edge.",
    lace: "Closure",
    variants: [
      { id: "berry-burgundy-12", colour: "Burgundy", length: 12, price: 95000, stock: 1 },
    ],
  },
  {
    id: "mocha",
    name: "Mocha Wave",
    texture: "Wavy",
    detail: "Soft, loose waves in a warm chestnut shade with a centre part.",
    lace: "Closure",
    variants: [
      { id: "mocha-chestnut-20", colour: "Chestnut brown", length: 20, price: 135000, stock: 2 },
    ],
  },
];

// Only these five styles appear on the home rail, in this exact order.
const featuredIds = ["bob", "copper", "wave", "honey", "deep"];
const featured = featuredIds.map((id) => {
  return wigs.find((wig) => wig.id === id);
});

function byId(id) {
  return document.getElementById(id);
}

function money(amount) {
  return "₦" + amount.toLocaleString("en-NG");
}

function photo(wig, back = false, option = wig.variants[0]) {
  const name = option.image || wig.id;
  const suffix = back ? "-back" : "";
  return "images/" + name + suffix + ".webp";
}

function description(option) {
  return option.colour + " · " + option.length + " inches";
}

// A colour and a length must belong to the same option.
function findVariant(wig, colour, length) {
  return wig.variants.find((option) => {
    return option.colour === colour && option.length === Number(length);
  });
}

function findItem(id) {
  for (const wig of wigs) {
    const option = wig.variants.find((variant) => variant.id === id);
    if (option) return { wig, option };
  }
}

function matchingOptions(wig, colour = "", length = "", term = "") {
  return wig.variants.filter((option) => {
    const words = wig.name + " " + wig.texture + " " + description(option);
    const colourMatches = colour === "" || option.colour === colour;
    const lengthMatches = length === "" || option.length === Number(length);
    return colourMatches && lengthMatches && words.toLowerCase().includes(term);
  });
}

// Use the lowest available price. Keep sold-out matches visible for comparison.
function offerFor(wig, options = wig.variants) {
  const available = options.filter((option) => option.stock > 0);
  const choices = available.length ? available : options;
  const first = choices.slice().sort((a, b) => a.price - b.price)[0];
  const differentPrices = choices.find((option) => option.price !== first.price);
  const prefix = differentPrices ? "From " : "";
  let label = description(first);
  if (options.length > 1) {
    const severalColours = options.find((option) => option.colour !== first.colour);
    const colourLabel = severalColours ? "Multiple colours" : first.colour;
    const lengths = options.map((option) => option.length).sort((a, b) => a - b);
    const min = lengths[0];
    const max = lengths[lengths.length - 1];
    const range = min === max ? min : min + "–" + max;
    label = colourLabel + " · " + range + " inches";
  }

  return {
    wig,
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

  const options = item.wig.variants.filter((option) => ids.includes(option.id));
  if (options.length !== ids.length) return;
  return offerFor(item.wig, options);
}
