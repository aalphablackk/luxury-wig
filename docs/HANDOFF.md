# bcee_hairluxe project handoff

**Storefront polish and social icons**

Run `python tests/layout_browser.py` with Playwright and Chromium installed. Set `CHROMIUM_PATH` for a non-default executable. The test runs a local server and checks five widths, guest orders, social links, keyboard navigation, a simulated owner editor and retry after a stock failure. Run `node tests/hosting-config.test.js` for metadata and hosting checks. See [reuse instructions](REUSE.md#social-icons-and-sharing-previews) for preview images and settings.

**29 December 2026 · Accounts and reuse**

The live project requires six or more characters with uppercase, lowercase, number and symbol for new passwords. Existing users can sign in without a forced upgrade. Same-email account linking is enabled. The registration checklist and email errors share validation code. Run `node tests/validation.test.js` and `node tests/hosting-config.test.js` before deploying rules and Hosting together. The site blocks inline script handlers. Bind new controls from external JS. See [reuse instructions](REUSE.md) before changing catalogue fields or disabling bundled samples.

**29 December 2026 · Inventory and navigation**

Run `npm ci --prefix tests/firestore --ignore-scripts` before the first Hosting deployment from a fresh checkout. Release Firestore rules and Hosting together. The predeploy hook prepares the browser SDK files. No changes to owner UIDs are needed.

Log in from the main menu. Guests can skip this. Signing in imports the browser bag and wishlist. A verified owner or administrator gets a dashboard link with separate dashboard authentication. Log out from the menu to close the storefront session and notify open dashboard tabs on the same origin.

Under Inventory, the owner can add, edit, publish, unpublish and delete styles. The first save imports the bundled styles and applies the change. Verify prices and stock. Check Published for public visibility. Pick up to five featured styles. If none are selected, the first five published styles appear. Use the built-in images or follow the [Cloudinary photo guide](ADMIN-TEST.md#cloudinary-product-photos). Orders are enquiries and do not decrement stock.

Each inventory document stores a JSON list. Only the owner writes both lists in a single Firestore commit with version checks. The public shop reads inventory/published and checks its version again at checkout. Only the owner can read inventory/drafts. The small catalogue supports 100 products with up to 30 options each, subject to the 350,000 character limit per list. Keep private customer data out of both. For larger stores move to per-product documents. The older products/wave exercise stays separate.

With Playwright installed, run `firebase emulators:exec --only auth,firestore,hosting --project demo-bceehairluxe "python tests/firestore/inventory_browser.py"` in a clean emulator session. Verify new prices, guest checkout and real account providers on Hosting after deployment.

**25 December 2026 · Two dashboard accounts and optional customer accounts**

Start with [the admin test](ADMIN-TEST.md). Both dashboard roles use email and password. The second role needs explicit permission to edit the number. Optional customer accounts are a separate feature in the local shop. The real Google popup and email delivery need verification. No live deployment or real account creation.

**24 December 2026 · Single-owner access**

The [owner setup guide](FIREBASE.md#single-owner-setup) covers creating, suspending and transferring the store owner. Local setup refuses a second grant. The production owner has not been provisioned. Additional staff roles are deferred. Phase 8.5 remains the next customer feature.

**24 December 2026 · Phase 8.4 guest shopping**

Follow the [guest setup](FIREBASE.md#guest-shopping) including the SDK preparation command. Automatic anonymous identity and private lists work in the local preview. No production access, deployment or change to WhatsApp checkout. See the [remaining phases](ROADMAP.md).

**24 December 2026 · Guest checkout destination**

[Local admin demo](FIREBASE.md#whatsapp-checkout-demo) now controls the WhatsApp destination. The bag and product drawer share the same final action. Copying a draft remains available without settings. No production changes. Other store settings remain pending.

**23 December 2026 · Phase 8.3 local read complete**

Both pages read validated prices and stock from the demo document when requested. See the [exercise](FIREBASE.md#body-wave-preview) and [verification record](QA.md). The live shop, database and access rules are unchanged.

**23 December 2026 · Reusable storefront**

Read [the reuse guide](REUSE.md) before changing branding or inventory. Both pages now share local settings and two configurable product choices. The admin form and remote settings are pending. Local browser checks passed for the two shop configurations.

**23 December 2026 · Phase 8.3 Firestore access**

The live Rules tab denied client reads and writes. [Emulator checks](QA.md) passed for a separate [candidate policy](../firestore.rules). The live policy and product are unchanged. No admin permissions were granted.

**Phase 8.2 product data**

Saved and verified one sample product at `products/wave` in the default Firestore database. The public shop still uses [products.js](../public/js/products.js). The owner will eventually add products from the [admin page](WORKFLOW.md#admin-and-photography). The manual console entry demonstrates the data that form will save.

**Phase 8.1 Hosting**

The owner deployed the [storefront](https://bceehairluxe.web.app/) to Firebase Hosting. The [catalogue](https://bceehairluxe.web.app/catalogue.html), saved variant, stock limits and optional photo link passed the [hosted checks](QA.md) in Chrome. The public site still uses sample data. Check the catalogue and [Honey Straight photo](https://bceehairluxe.web.app/images/honey.webp) on a physical phone before launch.

**Frontend history**

[Commit 362e2fe](https://github.com/aalphablackk/luxury-wig/commit/362e2fe6165c5c044442b00ae7212f4f0f66a2f7) makes optional photo links follow the page address. Start with [lesson 8](STUDY.md#8-where-does-the-photo-link-come-from). Test Honey Straight from Live Server, then repeat on a second device after deployment. A local link already copied into a message will stay local.

[Commit c22a840](https://github.com/aalphablackk/luxury-wig/commit/c22a8403fee75e39538a311ddda4164bd2c3123b) fixes the Body Wave heart on both pages and gives the shopper control over photo links. Review [lesson 7](STUDY.md#7-why-did-only-body-wave-open-a-drawer) and the [latest checks](QA.md). Compare the count when a shopper saves a whole look, then one length, then another colour. The order preview still needs a complete option. Copying includes URLs only when the photo link box is checked.

Work on `feature/firebase-integration`, based on `preview/luxury-portrait-rail` at `98a14be`. [Commit 835f792](https://github.com/aalphablackk/luxury-wig/commit/835f7927ceee2a22964628a3e85b58f74ccc426e) adds product choices and illustrated drafts to both pages. See the [technical README](README.md#open-the-right-version) for local setup and [QA](QA.md) for results. The deployment review left `main` unchanged.

**Scope** · The preview includes local filtering and saved selections from phases 5 and 6. Eight sample styles have twelve variants. The WhatsApp recipient is blank. There is no live stock, reservation, account, admin page, payment or order database. See the [version 1 workflow](WORKFLOW.md) and [roadmap](ROADMAP.md).

## Resume here

Review lesson 14 in [the workbook](STUDY.md). Verify the Google popup on a connected development machine. Continue Phase 8.6 with owner-managed business details and social profiles. Review public fields and agree on publication before enabling any live product reads.

The storefront now uses bcee_hairluxe. Open `public/index.html` with Live Server. If an older copy exists at the repository root, leave it untouched. The new name in the tab confirms the right version is open.

The learner explained how `find()` returns the first match, chose `&&` to require both colour and length, and explained why a dropdown string needs `Number()` before strict comparison with a numeric length. Continue with [the two photos](STUDY.md#6-which-photo-belongs-in-the-order). Predict the result of an unavailable pair and compare it with a sold-out option.

| Body Wave colour | Inches | Sample price | Stock | Expected behaviour |
| --- | ---: | ---: | ---: | --- |
| Natural black | 16 | ₦85,000 | 5 | Starting price |
| Natural black | 18 | ₦105,000 | 3 | Two units total ₦210,000 |
| Natural black | 20 | ₦125,000 | 0 | Visible, add and order disabled |
| Chestnut brown | 18 | ₦115,000 | 2 | Brown photo, separate bag row |
| Chestnut brown | 22 | ₦145,000 | 1 | One unit maximum |

**One exercise for the next session** · Predict which style appears for Chestnut brown and 20 inches. Write the condition using `&&`. Compare it with `matchingOptions()` in [products.js](../public/js/products.js), then try the filters. Only Mocha Wave should appear. Body Wave has each value separately, but no single option has both.

**Walkthrough** · On the homepage, open Shop this look and select 18 inches. Change to Chestnut brown, choose 18 again and preview the enquiry. The photo and price should change together. On All wigs, repeat with both filters. An exact match opens with the length selected. The [study workbook](STUDY.md) traces the lookup, bag calculation and message.

## Before live use

- **Owner** · Confirm actual photos for each option, lace types, available combinations, prices and stock. Current photos illustrate colours. Different lengths can use the same portrait.
- **Orders** · Confirm the public WhatsApp number, delivery areas, fees, dispatch estimates, payment and return policies, and the last-unit policy. Try both the text links and file sharing on a physical phone. Confirm the recipient before any test send.
- **Technical review** · Replace sample photos with approved inventory images. Test account linking, inventory rules, image selection, admin removal and backups. Keep phases 7 and 9 deferred.

At session end, record what the learner explained, what changed, the checks run and the next exercise in the [worklog](WORKLOG.md). Keep the [product overview](../README.md) and [technical guide](README.md) aligned with the working branch.
