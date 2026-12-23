// Public shop details only. Never put passwords or API secrets here.
const store = {
  name: "bcee_hairluxe",
  whatsapp: "",
  instagram: "",
  tiktok: "",
  facebook: "",
};

// Keep this ID stable across name changes so customers keep their bags.
const shopId = "luxury";

// Product fields are separate from branding. Both dimensions belong to one variant.
const catalogue = {
  item: "wig",
  items: "wigs",
  collection: "The Wig Edit",
  group: "texture",
  specification: "lace",
  first: { key: "colour", label: "Colour", plural: "colours" },
  second: { key: "length", label: "Length", plural: "lengths", unit: " inches", symbol: "″" },
};

// Menu links and help text belong to the storefront, not the checkout.
const collections = [
  { title: "Natural black", photo: "bob", matches: (option) => option.colour === "Natural black" },
  { title: "Warm tones", photo: "copper", matches: (option) => option.colour !== "Natural black" },
];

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
