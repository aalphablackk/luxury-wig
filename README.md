# bcee_hairluxe

A mobile-first wig shop for customers in Nigeria. Choose a colour and length, review prices in naira and send a WhatsApp enquiry without creating an account.

[Visit the shop](https://bceehairluxe.web.app/) · [Browse wigs](https://bceehairluxe.web.app/catalogue.html) · [Dashboard](https://bceehairluxe.web.app/admin) · [Latest checks](https://github.com/aalphablackk/luxury-wig/actions/workflows/test.yml)

**Continuing this project?** Read the [next improvements](docs/ROADMAP.md), [contributor guide for people and AI assistants](AGENTS.md) and [live verification record](docs/QA.md#live-shop-check).

![Three featured wig styles](public/images/collection.jpg)

## Shopping and fulfilment

1. Search by name or filter the catalogue by texture, colour and length. Select an available variant to add it to the bag. A wishlist can also hold a style before choosing a length.
2. Preview a single item or the whole bag. The draft includes quantities, prices and the subtotal before delivery. Customers can include photo links or share images separately on supported devices.
3. Checkout reads the saved WhatsApp number and checks the inventory version again. If stock changed, refresh and review the bag. The customer chooses whether to send the message in WhatsApp.
4. The seller confirms availability, delivery charges and payment, then updates stock in the dashboard. A draft does not create a paid order or reserve inventory.

Guest selections stay in the browser. Optional email or Google sign-in lets a customer save their bag and wishlist across devices.

## Running the shop

| Access | Capabilities |
| --- | --- |
| Owner | Manage published products, drafts, stock, Cloudinary photos, branding, policies, socials and the checkout number |
| Second admin | Manage products, drafts, stock, photos, branding and policies. View the WhatsApp number only |
| Customer or guest | Browse, save choices and prepare orders |

The dashboard has a separate email and password sign-in. Only a Firebase project administrator can assign the two roles. See the [operations handover](docs/HANDOFF.md) for access, publishing, release checks and recovery.

## Manual deployment

Follow the [Windows CMD release guide](docs/RELEASE.md) for setup, testing, publishing Hosting and Firestore rules, assigning the second admin and rolling back. GitHub Actions runs tests only.

## Development

Use `main` for releases. The storefront uses HTML, CSS and plain JavaScript in `public/`. Firebase Hosting serves the pages, Firebase Authentication handles accounts, Firestore stores the shop and customer lists, and Cloudinary serves uploaded product photos.

For a sample preview run `python -m http.server 8000 --directory public` and open [localhost](http://localhost:8000/). Use the emulator suites below for Firebase behaviour. Keep production user data and service account credentials out of the repository.

[Technical guide](docs/README.md) · [Adapt the shop](docs/REUSE.md) · [Photo setup](docs/ADMIN-TEST.md#cloudinary-product-photos)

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
| `npm run test:backups` | Owner export, preview, reauthentication, restore and rollback |
| `npm run test:emulators` | All four Firebase suites |
| `npm run test:ci` | All Node, layout and Firebase suites in the order used by GitHub Actions |

Stop any manually started emulators before running the Firebase suites. Each suite starts a fresh local session for `demo-bceehairluxe` and shuts it down on exit. The inventory, photo and backup suites each need an empty owner seat. The first run downloads the Firestore emulator.

[Storefront tests](.github/workflows/test.yml) runs on pull requests targeting `main`, pushes to `main` and manual dispatch. It uses read-only repository access and requires no production credentials. There is no deployment step.
