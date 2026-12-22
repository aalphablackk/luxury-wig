// Shared sample catalogue. A unique ID also identifies the image file and saved items.
const wigs = [
  {
    id: "bob",
    texture: "Straight",
    hasBack: true,
    name: "Sleek Bob",
    colour: "Natural black",
    inches: 10,
    price: 85000,
    wall: "#f1ddc6",
    detail: "A clean, blunt bob with a centre part and a smooth finish.",
  },
  {
    id: "copper",
    texture: "Curly",
    hasBack: true,
    name: "Copper Curls",
    colour: "Caramel brown",
    inches: 14,
    price: 115000,
    wall: "#ead3c4",
    detail: "Springy shoulder-length curls with warm copper highlights.",
  },
  {
    id: "wave",
    texture: "Wavy",
    hasBack: true,
    name: "Body Wave",
    colour: "Natural black",
    inches: 20,
    price: 125000,
    wall: "#f4d4cb",
    detail:
      "Long, soft waves with a sweeping side part and plenty of movement.",
  },
  {
    id: "honey",
    texture: "Straight",
    hasBack: true,
    name: "Honey Straight",
    colour: "Honey brown",
    inches: 22,
    price: 145000,
    wall: "#eed3b4",
    detail: "A sleek centre part with darker roots and honey-toned lengths.",
  },
  {
    id: "deep",
    texture: "Curly",
    hasBack: true,
    name: "Deep Curl",
    colour: "Natural black",
    inches: 18,
    price: 110000,
    wall: "#f4d5bd",
    detail: "Full, closely defined curls with a softly swept hairline.",
  },
  {
    id: "silk",
    texture: "Straight",
    name: "Silk Press",
    colour: "Natural black",
    inches: 24,
    price: 155000,
    detail:
      "Long, sleek lengths with a centre part and a smooth, glossy finish.",
  },
  {
    id: "berry",
    texture: "Straight",
    name: "Berry Bob",
    colour: "Burgundy",
    inches: 12,
    price: 95000,
    detail: "A rich burgundy bob with dark roots and a crisp, blunt edge.",
  },
  {
    id: "mocha",
    texture: "Wavy",
    name: "Mocha Wave",
    colour: "Chestnut brown",
    inches: 20,
    price: 135000,
    detail: "Soft, loose waves in a warm chestnut shade with a centre part.",
  },
];

// Only these five styles appear on the home rail, in this exact order.
// Both pages use these five styles in the same order.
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

function photo(wig, back) {
  const suffix = back ? "-back" : "";
  return "images/" + wig.id + suffix + ".webp";
}

function description(wig) {
  return wig.colour + " · " + wig.inches + " inches";
}
