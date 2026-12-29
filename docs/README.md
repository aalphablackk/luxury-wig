# bcee_hairluxe technical README

[Product overview](../README.md) · [Current handoff](HANDOFF.md) · [Workflow](WORKFLOW.md) · [Roadmap](ROADMAP.md)

The two storefront pages and dashboard use plain JavaScript. A local static preview uses sample data. Production uses Firebase and the SDK prepared during deployment. Only the files inside `public/` belong in the hosted storefront.

[Contributor instructions](../AGENTS.md) · [Live verification](QA.md#live-shop-check) · [Latest checks](https://github.com/aalphablackk/luxury-wig/actions/workflows/test.yml)

## Open the right version

For a fresh checkout, run the following from a parent folder.

```sh
git clone --branch main https://github.com/aalphablackk/luxury-wig.git
cd luxury-wig
```

For an existing clone, check `git status` first. Preserve any local edits before switching branches. From a clean checkout, run the following.

```sh
git fetch origin
git switch main
git pull --ff-only origin main
```

Open `public/index.html` with Live Server. The tab should read **bcee_hairluxe — The Wig Edit**. Older root-level copies can show a different storefront. Keep both pages on the same address and port for shared wishlist and bag tests. No package installation is required. Older downloadable previews are snapshots. Use the files in this branch for current study and edits.

## Confirm the local sample data

These examples describe the static preview. Live inventory changes through the dashboard. See the [live record](QA.md#live-shop-check) and [contributor guide](../AGENTS.md).

1. The homepage opens on **Body Wave** with five portraits and **From ₦85,000**. Try Back, Front and Shop this look.
2. Choose 20 inches in Natural black. Both purchase actions are disabled. Switch to 18 inches. Two units total ₦210,000. Switch to Chestnut brown, choose 18 and preview the photo and ₦115,000 price.
3. **Explore all wigs** opens eight styles. Select Natural black, then 20 inches. Expect four styles and then only the sold-out Body Wave. Swap to Chestnut brown for Mocha Wave. Choose Curly for no matches. Reset and check sorting.

## Where the work lives

| Area | Files and current behaviour |
| --- | --- |
| Landing page | [index.html](../public/index.html) and [index.js](../public/js/index.js) display the five portraits, featured cards and length guide. |
| Catalogue | [catalogue.html](../public/catalogue.html) and [catalogue.js](../public/js/catalogue.js) search, filter and sort before showing batches of eight. |
| Shop settings | [Reuse guide](REUSE.md) covers public contacts, product attributes and the visual theme. |
| Product data | [products.js](../public/js/products.js) supplies fallback samples. [inventory.js](../public/js/inventory.js) loads the published Firestore catalogue. It holds the sample products, five featured IDs and the old ID mapping. [options.js](../public/js/options.js) handles choices, photos and naira prices. |
| Shared interface | [shop.js](../public/js/shop.js) draws cards, opens the drawer and displays guide, search and wishlist results. |
| Options | [details.js](../public/js/details.js) handles colour, length, photo, quantity and availability. |
| Saved selections | [bag.js](../public/js/bag.js) saves individual or grouped variant IDs in `luxury-saved` and rows of `{ id, quantity }` in `luxury-bag`. |
| Order draft | [order.js](../public/js/order.js) validates rows, totals prices, displays the photos and prepares copying, saving and optional sharing. |
| Shared presentation | [navigation.js](../public/js/navigation.js), [reveal.js](../public/js/reveal.js) and [style.css](../public/css/style.css) handle menus, entrance effects and responsive styling. |

The release branch is `main`. See the [Firebase guide](FIREBASE.md#first-preview) for local and hosted preview commands. The storage keys stay the same so returning shoppers can retrieve earlier selections on the same origin.

## How a page starts

Both pages use deferred scripts. The browser finishes parsing the HTML, then runs the files in the order listed in each page. The shared scripts provide data, menus, shopping controls and scroll effects. The last script builds the homepage or catalogue.

Keep the deferred scripts in the order specified by the HTML. Store configuration must load before connection settings. The storefront reads branding and published inventory, restores the shopping session and renders the catalogue. The dashboard checks the role before showing its editor. The [handover](HANDOFF.md) describes the records and release process.

## Wishlist and exact choices

A card’s key contains the IDs of its matching options, separated by commas. IDs cannot contain commas. `offerFromKey()` checks the IDs against one style before rendering a saved entry. A general bookmark does not select a length or enable an order. A saved choice fills a card’s heart only when all its IDs belong to the card. Saving a specific choice replaces the broader bookmark that contained it. When multiple entries match, the heart opens the wishlist for individual removal. The bag still accepts only one exact option per row.

## Photos and WhatsApp

In [order.js](../public/js/order.js), `photoLink(image)` uses `new URL(image, document.baseURI)` to resolve the same path as **View photo**. The current host, port and storefront folder follow the page automatically. Serve `public/` as the root to get `/images/honey.webp`. Serving the entire project keeps `/public/images/honey.webp` instead.

A loopback address such as `127.0.0.1` works only on the device running the preview server. Opening HTML directly from disk disables the link option to keep private file paths out of messages. Generate a fresh draft on the deployed site and verify its links on another device. Previously copied drafts keep their original URLs.

Configure the number in [Admin → Store settings](FIREBASE.md#whatsapp-checkout-demo). **Checkout on WhatsApp** looks it up when clicked. The link uses the text in the preview. Photo URLs are off by default. Checking **Include photo links in the message** appends each distinct URL once and updates what gets copied or opened in WhatsApp. **Share with photos** separately requests the device share menu when it accepts the files. It sends each distinct photo to the share menu with a link-free caption. The shopper must choose the app and recipient. Check that both text and photos survive on the receiving device. **Save photo** and **Copy message** are the manual alternatives.

## Running the shop

| Access | Capabilities |
| --- | --- |
| Owner | Manage published products, drafts, stock, Cloudinary photos, branding, policies, socials and the checkout number |
| Second admin | Manage products, drafts, stock, photos, branding and policies. View the WhatsApp number only |
| Customer or guest | Browse, save choices and prepare orders |

The dashboard has a separate email and password sign-in. Only a Firebase project administrator can assign the two roles. See the [operations handover](HANDOFF.md) for access, publishing, release checks and recovery.

## Manual deployment

Follow the [Windows CMD release guide](RELEASE.md) for setup, testing, publishing Hosting and Firestore rules, assigning the second admin and rolling back. GitHub Actions runs tests only.

## Local preview

Use `main` for releases. The storefront uses HTML, CSS and plain JavaScript in `public/`. Firebase Hosting serves the pages, Firebase Authentication handles accounts, Firestore stores the shop and customer lists, and Cloudinary serves uploaded product photos.

For a sample preview run `python -m http.server 8000 --directory public` and open [localhost](http://localhost:8000/). Use the emulator suites below for Firebase behaviour. Keep production user data and service account credentials out of the repository.

[Adapt the shop](REUSE.md) · [Photo setup](ADMIN-TEST.md#cloudinary-product-photos)

## Run the local checks

Run commands from the repository root. Use the demo project for all Firebase tests.

### Automated tests

Run `npm test` from the repository root for the fast Node checks. These cover validation, stock, prices, variants, rebranding, shopping lists, order drafts and Hosting configuration.

For the full suite, use Node 24, Java 25 and Python 3.12 on your PATH. Install the dependencies once from the root.

```sh
npm ci --ignore-scripts
npm ci --prefix tests/firestore --ignore-scripts
python -m pip install -r tests/requirements.txt
python -m playwright install chromium
```

| Command | Coverage |
| --- | --- |
| `npm run test:layout` | Five viewport widths, navigation, social links and simulated owner editing |
| `npm run test:firebase` | Hosting routes, Firestore permissions and preview data |
| `npm run test:accounts` | Inventory, role changes, customer accounts, guest orders and offline recovery |
| `npm run test:photos` | Product photos and a simulated Cloudinary picker |
| `npm run test:backups` | Owner export, preview, reauthentication, restore and rollback |
| `npm run test:emulators` | All four Firebase suites |
| `npm run test:ci` | All Node, layout and Firebase suites in the order used by GitHub Actions |

Stop any manually started emulators before running the Firebase suites. Each suite starts a fresh local session for `demo-bceehairluxe` and shuts it down on exit. The inventory, photo and backup suites each need an empty owner seat. The first run downloads the Firestore emulator.

[Storefront tests](../.github/workflows/test.yml) runs on pull requests targeting `main`, pushes to `main` and manual dispatch. It uses read-only repository access and requires no production credentials. There is no deployment step.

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
