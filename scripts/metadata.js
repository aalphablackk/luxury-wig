// Link preview crawlers need the title and image in the initial HTML.
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const root = path.join(__dirname, "../public");
const config = fs.readFileSync(path.join(root, "js/store.js"), "utf8");
const { store, storeProject, catalogue } = vm.runInNewContext(
  config + "\n({store, storeProject, catalogue})"
);
const origin = "https://" + storeProject + ".web.app";
const image = origin + "/images/collection.jpg";

function escapeText(value) {
  return value.replaceAll("&", "&amp;").replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}

function updatePage(file, route, heading, description) {
  const url = origin + route;
  const title = escapeText(heading + " | " + store.name);
  const summary = escapeText(description);
  const metadata = `<!-- Shop metadata -->
    <title>${title}</title>
    <meta name="description" content="${summary}" />
    <link rel="canonical" href="${url}" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="${escapeText(store.name)}" />
    <meta property="og:title" content="${title}" />
    <meta property="og:description" content="${summary}" />
    <meta property="og:url" content="${url}" />
    <meta property="og:image" content="${image}" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:alt" content="${escapeText(catalogue.collection)}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:image" content="${image}" />
    <!-- End shop metadata -->`;
  const filename = path.join(root, file);
  const html = fs.readFileSync(filename, "utf8");
  const block = /<!-- Shop metadata -->[\s\S]*?<!-- End shop metadata -->/;
  if (!block.test(html)) throw new Error("Missing metadata markers in " + file);
  const updated = html.replace(block, () => metadata);
  if (updated !== html) fs.writeFileSync(filename, updated);
}

updatePage("index.html", "/", catalogue.collection,
  `Explore featured ${catalogue.items} from ${store.name}. Compare styles, save favourites and send your order on WhatsApp without an account.`);
updatePage("catalogue.html", "/catalogue.html", "All " + catalogue.items,
  `Shop ${store.name} ${catalogue.items} by ${catalogue.groupLabel.toLowerCase()}, ${catalogue.first.label.toLowerCase()} and ${catalogue.second.label.toLowerCase()}. Compare prices and check availability before ordering on WhatsApp.`);
