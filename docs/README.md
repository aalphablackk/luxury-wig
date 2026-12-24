# bcee_hairluxe technical README

[Product overview](../README.md) · [Current handoff](HANDOFF.md) · [Workflow](WORKFLOW.md) · [Roadmap](ROADMAP.md)

The preview is a static two-page website. It uses HTML, CSS and plain JavaScript. It runs without a package manager, build step, Firebase credentials or a WhatsApp number. Only the files inside `public/` belong in the hosted storefront.

## Open the right version

For a fresh checkout, run the following from a parent folder.

```sh
git clone --branch feature/firebase-integration https://github.com/aalphablackk/luxury-wig.git
cd luxury-wig
```

For an existing clone, check `git status` first. Preserve any local edits before switching branches. From a clean checkout, run the following.

```sh
git fetch origin
git switch feature/firebase-integration
git pull --ff-only origin feature/firebase-integration
```

Open `public/index.html` with Live Server. The tab should read **bcee_hairluxe — The Wig Edit**. Older root-level copies can show a different storefront. Keep both pages on the same address and port for shared wishlist and bag tests. No package installation is required. Older downloadable previews are snapshots. Use the files in this branch for current study and edits.

## Confirm the starting point

1. The homepage opens on **Body Wave** with five portraits and **From ₦85,000**. Try Back, Front and Shop this look.
2. Choose 20 inches in Natural black. Both purchase actions are disabled. Switch to 18 inches. Two units total ₦210,000. Switch to Chestnut brown, choose 18 and preview the photo and ₦115,000 price.
3. **Explore all wigs** opens eight styles. Select Natural black, then 20 inches. Expect four styles and then only the sold-out Body Wave. Swap to Chestnut brown for Mocha Wave. Choose Curly for no matches. Reset and check sorting.

## Where the work lives

| Area | Files and current behaviour |
| --- | --- |
| Landing page | [index.html](../public/index.html) and [index.js](../public/js/index.js) display the five portraits, featured cards and length guide. |
| Catalogue | [catalogue.html](../public/catalogue.html) and [catalogue.js](../public/js/catalogue.js) search, filter and sort before showing batches of eight. |
| Shop settings | [Reuse guide](REUSE.md) covers public contacts, product attributes and the visual theme. |
| Product data | [products.js](../public/js/products.js) supplies both pages. It holds the sample products, five featured IDs and the old ID mapping. [options.js](../public/js/options.js) handles choices, photos and naira prices. |
| Shared interface | [shop.js](../public/js/shop.js) draws cards, opens the drawer and displays guide, search and wishlist results. |
| Options | [details.js](../public/js/details.js) handles colour, length, photo, quantity and availability. |
| Saved selections | [bag.js](../public/js/bag.js) saves individual or grouped variant IDs in `luxury-saved` and rows of `{ id, quantity }` in `luxury-bag`. |
| Order draft | [order.js](../public/js/order.js) validates rows, totals prices, displays the photos and prepares copying, saving and optional sharing. |
| Shared presentation | [navigation.js](../public/js/navigation.js), [reveal.js](../public/js/reveal.js) and [style.css](../public/css/style.css) handle menus, entrance effects and responsive styling. |

The Hosting branch starts from the tested `preview/luxury-portrait-rail` storefront. See the [Firebase guide](FIREBASE.md#first-preview) for local and hosted preview commands. The storage keys stay the same so returning shoppers can retrieve earlier selections on the same origin.

## How a page starts

Both pages use deferred scripts. The browser finishes parsing the HTML, then runs the files in the order listed in each page. The shared scripts provide data, menus, shopping controls and scroll effects. The last script builds the homepage or catalogue.

Load `store.js`, `branding.js`, `products.js`, `options.js`, `navigation.js`, `shop.js`, `bag.js`, `order.js`, `details.js` and `reveal.js` before `index.js` or `catalogue.js`. Event handlers run after setup. Both pages use the same [variants](WORKFLOW.md#products-and-variants). A saved ID is looked up again for its current price and stock.

## Wishlist and exact choices

A card’s key contains the IDs of its matching options, separated by commas. IDs cannot contain commas. `offerFromKey()` checks the IDs against one style before rendering a saved entry. A general bookmark does not select a length or enable an order. A saved choice fills a card’s heart only when all its IDs belong to the card. Saving a specific choice replaces the broader bookmark that contained it. When multiple entries match, the heart opens the wishlist for individual removal. The bag still accepts only one exact option per row.

## Photos and WhatsApp

In [order.js](../public/js/order.js), `photoLink(image)` uses `new URL(image, document.baseURI)` to resolve the same path as **View photo**. The current host, port and storefront folder follow the page automatically. Serve `public/` as the root to get `/images/honey.webp`. Serving the entire project keeps `/public/images/honey.webp` instead.

A loopback address such as `127.0.0.1` works only on the device running the preview server. Opening HTML directly from disk disables the link option to keep private file paths out of messages. Generate a fresh draft on the deployed site and verify its links on another device. Previously copied drafts keep their original URLs.

Configure the number in [Admin → Store settings](FIREBASE.md#whatsapp-checkout-demo). **Checkout on WhatsApp** looks it up when clicked. The link uses the text in the preview. Photo URLs are off by default. Checking **Include photo links in the message** appends each distinct URL once and updates what gets copied or opened in WhatsApp. **Share with photos** separately requests the device share menu when it accepts the files. It sends each distinct photo to the share menu with a link-free caption. The shopper must choose the app and recipient. Check that both text and photos survive on the receiving device. **Save photo** and **Copy message** are the manual alternatives.

## Run the local checks

With Node.js installed, run the following from the project root. No packages are required.

```sh
node tests/variants.test.js
```

The [test script](../tests/variants.test.js) uses temporary data in memory and checks each local product photo, filters, stock, saved selections and message totals. It leaves the browser bag untouched. See [QA](QA.md) for the separate browser checks.

The separate [Firestore exercise](FIREBASE.md#firestore-access-exercise) uses test-only packages and a local database emulator. It requires no production login.

## How we work

1. Pick one visible change and revisit the closest class exercise.
2. Predict the result and sketch the logic before changing the code.
3. Keep functions small, use descriptive names and explain unfamiliar browser features separately. Share logic that both pages need.
4. Test the change on both pages, record the actual outcome and update the handoff. Keep classroom examples and test data separate from customer information and private credentials.

## Guides

| Task | Reference |
| --- | --- |
| Review the interface and trace the gallery and filters | [Preview guide](PREVIEW.md) and [design brief](DESIGN.md) |
| Practise JavaScript with the shop code | [Study workbook](STUDY.md) and [classwork map](LEARNING.md) |
| Check earlier browser results and pending tests | [QA record](QA.md) |
| Review the plan for deployment and usage limits | [Firebase guide](FIREBASE.md) |
| Find changes by date or commit | [Worklog](WORKLOG.md) |
