// A style has one card. Every combination sold separately has its own ID.
const products = [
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
  return products.find((product) => product.id === id);
});

// The earlier preview sold exactly one option per style. Keep that exact choice.
// In particular, an old Body Wave is the 20-inch black one, even if sold out.
const previousOptions = {
  bob: "bob-black-10",
  copper: "copper-caramel-14",
  wave: "wave-black-20",
  honey: "honey-brown-22",
  deep: "deep-black-18",
  silk: "silk-black-24",
  berry: "berry-burgundy-12",
  mocha: "mocha-chestnut-20",
};
