# Luxury project handoff

**22 December 2026 · Ready for the Phase 4 lesson**

Work on `preview/luxury-portrait-rail`. [Commit de04793](https://github.com/aalphablackk/luxury-wig/commit/de047938c1b2221c4e138d3993fd3d51e95e1018) contains the tested, readable two-page preview. The [earlier filters commit](https://github.com/aalphablackk/luxury-wig/commit/72decbf8aea93db94cc2bcd258b8d2aa967945d9) predates this readability pass. No merge or Firebase deployment has taken place.

**Current scope** · The [agreed workflow](WORKFLOW.md) makes WhatsApp the only version 1 ordering channel. There is no order button yet. Accounts, Firestore, Cloudinary and the admin interface remain planned. The current bag and wishlist store sample product IDs on this browser. Phases 7 and 9 are deferred.

**Resume with the learner's Body Wave exercise below.** The learner wants to explain and defend each change. Start with their pseudocode, trace it together and try one small change. Introduce unfamiliar techniques separately. The next implementation has not started.

**Independent study** · The [five short lessons](STUDY.md) cover the code already built. Each includes a prediction, an exercise and an answer. The last task leads back to the Phase 4 discussion.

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

**Important distinction** · The current length filter searches products that each have one length. Customers cannot yet choose different lengths of the same wig. The bag stores one product ID per unit. It cannot distinguish two lengths sharing that ID.

## Resume here

Ask the learner how they would represent **one Body Wave product with several lengths** using an object and an array. These are practice figures only. They leave the current preview untouched.

| Length | Example price | Example stock | Expected result when selected |
| --- | ---: | ---: | --- |
| 16 inches | ₦85,000 | 5 | Show ₦85,000 and allow adding |
| 18 inches | ₦105,000 | 3 | Show ₦105,000 and allow adding |
| 20 inches | ₦125,000 | 0 | Show ₦125,000 and Sold out, then prevent adding |

1. **First session** · Sketch the data. Revisit the course registration lookup and explain how `find()` locates the chosen length. Predict what should happen when no option matches. Discuss the answer before editing the storefront.
2. **First implementation** · Try the three options for one sample style. When the choice changes, update the price, availability and Add to bag state together. Verify that selecting 18 after 20 restores the available state. Check the add action itself rejects a sold-out option.
3. **Before extending the catalogue** · Agree how to identify a unique colour and length combination. A black 18-inch option and a brown 20-inch option must never produce a black 20-inch match. Decide how to handle saved single-ID bags before changing storage. See [phases 5 and 6](ROADMAP.md).
4. **WhatsApp rehearsal** · Once a valid variant is selected, design a draft containing its name, colour, length and quantity. Get the correct business number before connecting it. Leave sending to the customer. The business confirms stock, delivery, fees and payment manually.

## Where the work lives

| Area | Files and current behaviour |
| --- | --- |
| Landing page | [index.html](../public/index.html) and [index.js](../public/js/index.js) display the five portraits, featured cards and length guide. |
| Catalogue | [catalogue.html](../public/catalogue.html) and [catalogue.js](../public/js/catalogue.js) search, filter and sort before showing batches of eight. |
| Product data | [products.js](../public/js/products.js) supplies both pages. It holds the sample products, five featured IDs and helpers for photos and naira prices. |
| Shopping | [shop.js](../public/js/shop.js) opens the product drawer, handles the wishlist and bag and saves IDs under `luxury-saved` and `luxury-bag` in browser storage. |
| Shared presentation | [navigation.js](../public/js/navigation.js), [reveal.js](../public/js/reveal.js) and [style.css](../public/css/style.css) handle menus, entrance effects and responsive styling. |

## Decisions still open

- **Product owner** · Confirm the permanent name, photographs, lace types, available colour and length combinations, prices and stock. The sample pictures are AI-generated. The two views may differ.
- **Delivery and support** · Confirm the WhatsApp number, Nigerian delivery areas, fees, dispatch times, accepted payment methods, returns and the last-unit policy.
- **Technical review** · Confirm the Firebase project. Test anonymous account linking, Firestore rules, variant validation, colour photos, admin removal and backups before launch. Test touch behaviour on a physical phone.

At session end, update this handoff, the [roadmap](ROADMAP.md) and the [worklog](WORKLOG.md). Record the last working commit, what the learner can explain, actual test outcomes, open decisions and the next single exercise. Keep the [README](../README.md) aligned.
