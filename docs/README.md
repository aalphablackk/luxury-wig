# Luxury technical README

[Product overview](../README.md) · [Current handoff](HANDOFF.md) · [Workflow](WORKFLOW.md) · [Roadmap](ROADMAP.md)

The preview is a static two-page website. It uses HTML, CSS and plain JavaScript. It runs without a package manager, build step, Firebase credentials or a WhatsApp number. Only the files inside `public/` belong in the hosted storefront.

## Open the right version

For a fresh checkout, run the following from a parent folder.

```sh
git clone --branch preview/luxury-portrait-rail https://github.com/aalphablackk/luxury-wig.git
cd luxury-wig
```

For an existing clone, check `git status` first. Preserve any local edits before switching branches. From a clean checkout, run the following.

```sh
git fetch origin
git switch preview/luxury-portrait-rail
git pull --ff-only origin preview/luxury-portrait-rail
```

Open `public/index.html` with Live Server. Keep both pages on the same address and port for shared wishlist and bag tests. No package installation is required. Older downloadable previews are snapshots. Use the files in this branch for current study and edits.

## Confirm the starting point

1. The homepage opens on **Body Wave** with five featured portraits. Try Back, Front and Shop this look.
2. **Explore all wigs** opens a separate catalogue with eight sample styles. Choose Natural black, then 20 inches. The count changes from eight to four to one. Body Wave costs ₦125,000 in this preview.
3. Choose Curly to reach the empty state. Clear filters to restore all eight products. See the [test record](QA.md) for the other checks.

## Where the work lives

| Area | Files and current behaviour |
| --- | --- |
| Landing page | [index.html](../public/index.html) and [index.js](../public/js/index.js) display the five portraits, featured cards and length guide. |
| Catalogue | [catalogue.html](../public/catalogue.html) and [catalogue.js](../public/js/catalogue.js) search, filter and sort before showing batches of eight. |
| Product data | [products.js](../public/js/products.js) supplies both pages. It holds the sample products, five featured IDs and helpers for photos and naira prices. |
| Shopping | [shop.js](../public/js/shop.js) opens the product drawer, handles the wishlist and bag and saves IDs under `luxury-saved` and `luxury-bag` in browser storage. |
| Shared presentation | [navigation.js](../public/js/navigation.js), [reveal.js](../public/js/reveal.js) and [style.css](../public/css/style.css) handle menus, entrance effects and responsive styling. |

## How a page starts

Both pages use deferred scripts. The browser finishes parsing the HTML, then runs the files in the order listed in each page. The shared scripts provide data, menus, shopping controls and scroll effects. The last script builds the homepage or catalogue.

The current product records contain one length, colour and price. The bag saves one product ID per unit. The next data model will use [variants](WORKFLOW.md#products-and-variants). Do not assume the saved IDs already identify specific lengths.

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
