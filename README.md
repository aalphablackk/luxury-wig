# bcee_hairluxe

**A mobile-first wig boutique for shoppers in Nigeria.** bcee_hairluxe lets shoppers compare textures, see a style from different angles and choose a colour and length at a price in naira. The first release will take orders through WhatsApp.

[Visit the storefront](https://bceehairluxe.web.app/) · [Explore all wigs](https://bceehairluxe.web.app/catalogue.html)

![The bcee_hairluxe wig collection, with long black waves against a blush background](public/images/guide.webp)

**Current availability** · The preview uses eight sample styles, twelve colour and length combinations, illustrative prices and stock counts, and AI-generated photos. Shoppers can review an enquiry locally. The shop’s WhatsApp number is still unconnected.

## The shopping experience

- **The Wig Edit** features five portraits with front and back views. Body Wave starts at ₦85,000.
- **All wigs** opens the complete collection. Shoppers can search by name, combine texture, colour and length filters, and sort by price.
- **Product details** show the selected colour, available lengths, lace type, price and stock. Sold-out lengths stay visible for comparison.
- **Wishlist and bag** remember your choices in the same browser. Tap a heart to save a look now and choose a length later. Save two colours separately to compare their photos and prices.
- **The wig guide** explains how to measure length, compare textures and care for a wig.

## One style, two colours

| Body Wave in Natural black | Body Wave in Chestnut brown |
| --- | --- |
| <img src="public/images/wave.webp" alt="Natural black Body Wave" width="220"> | <img src="public/images/wave-chestnut.webp" alt="Chestnut brown Body Wave" width="220"> |
| 18 inches · ₦105,000 | 18 inches · ₦115,000 |

## From browsing to an order

1. The shopper chooses an available option and quantity or prepares an enquiry for the whole bag. No account is required.
2. **Preview WhatsApp order** shows each photo alongside the selection. The message lists quantities, prices and a subtotal before delivery. Shoppers can add photo links, save the pictures or share the files on supported devices.
3. Once the shop number is connected, the shopper can review the draft in WhatsApp and decide whether to send it. The business confirms stock, price and delivery costs before payment.
4. The business verifies payment, dispatches the wig and updates the remaining stock. The owner will manage products through a planned admin page.

## Technology stack

| Product area | Technology | Status |
| --- | --- | --- |
| Storefront and interactions | HTML, CSS and plain JavaScript | Working preview |
| Saved favourites and bag | Browser local storage | Working preview |
| Order enquiries | WhatsApp | Local draft with photos, shop connection pending |
| Hosting | Firebase Hosting | Public sample collection available |
| Guest, shopper and admin accounts | Firebase Authentication | Planned |
| Shared catalogue, stock, bags and wishlists | Cloud Firestore | One sample product saved. Storefront connection planned. |
| Product photography | Cloudinary Media Library | Planned |

[Product workflow](docs/WORKFLOW.md) · [Design brief](docs/DESIGN.md) · [Roadmap](docs/ROADMAP.md) · [Technical README](docs/README.md)

## Automated tests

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
| `npm run test:emulators` | All three Firebase suites |
| `npm run test:ci` | All Node, layout and Firebase suites in the order used by GitHub Actions |

Stop any manually started emulators before running the Firebase suites. Each suite starts a fresh local session for `demo-bceehairluxe` and shuts it down on exit. The inventory and photo suites each need an empty owner seat. The first run downloads the Firestore emulator.

[Storefront tests](.github/workflows/test.yml) runs on pull requests targeting `main`, pushes to `main` and manual dispatch. It uses read-only repository access and requires no production credentials. There is no deployment step.
