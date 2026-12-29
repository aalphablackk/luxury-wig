# Worklog

## 28 December 2026 · Dashboard address

Use [the local dashboard](http://127.0.0.1:5000/admin) directly. Hosting handles both slash forms and the original bookmark. Chromium verified owner login at `/admin`, second administrator login at `/admin/` and guest checkout. The storefront still uses its explicit emulator flag. Export existing local accounts and settings before restarting Hosting.

## 25 December 2026 · Dashboard access and Phase 8.5

Added a second manually assigned administrator with optional checkout permission, an [admin test guide](ADMIN-TEST.md), and optional customer account controls. Merging writes a receipt with the combined lists to avoid duplicate quantities on retry. Real Google popup testing remains open. Production is unchanged.

## 24 December 2026 · Owner setup

Replaced broad active-admin access with a single `access/owner` record. Updated the local setup helper, dashboard login and rules tests. Protected saves recheck the owner UID, active flag and password sign-in method. A denied save signs the owner out. No production provisioning or deployment.

## 24 December 2026 · Private guest shopping

Added emulator-only anonymous sessions and owner-scoped bag and wishlist storage. Migrated earlier selections on first use and queued offline edits. Added rules checks and a repeatable Chromium exercise. The live site remains unchanged. The roadmap now breaks the remaining Phase 8 work into separate lessons. Next is optional account linking.

## 24 December 2026 · WhatsApp checkout

Added an owner sign-in and destination form, public recipient lookup at checkout, candidate access rules and local admin setup. Removed the old number from store.js. Verified a guest draft with a changed number and disabled checkout in Chromium using intercepted navigation. No messages sent. See [the exercise](FIREBASE.md#whatsapp-checkout-demo).

## 23 December 2026 · Phase 8.3 local storefront read

Added an optional, read-only emulator request on both pages. Repaired the old sample lookup after the products array rename. Shared the sample between rule checks and local seeding. Verified the updated price in the drawer and draft and the local fallback for denied, invalid and offline responses. See [QA](QA.md). No merge, live data change or deployment. Next is local anonymous shopper identity.

## 23 December 2026 · Reusable shop settings

Separated public contacts and catalogue choices from the shopping logic. Preserved existing storage keys. Both Node suites passed with the current sample catalogue and a text-size fixture. The second suite uses simulated page elements. The browser could not connect to the local preview. Check long names, social links, menu layout, ordering and saved items on both pages at mobile and desktop widths. No deployment or live database changes.

## 23 December 2026 · Phase 8.3 protect product access

Reviewed the live deny-all rules. Replaced the permissive documentation example with a tested read-only [candidate](../firestore.rules). Added a local emulator suite with isolated test dependencies, a Hosting check for non-public files, [lesson 11](STUDY.md#11-who-can-change-the-price) and [QA results](QA.md). The publication flag exists only in tests. No live deployment, product edits or account changes.

## 23 December 2026 · Phase 8.2 first Firestore document

The owner entered the product details and first variant. Added the remaining four maps, saved `products/wave` and [verified all five options](QA.md). Recorded the [study exercise](STUDY.md#10-one-product-five-variants) and the planned admin product form. The website, rules and hosting deployment remain unchanged.

## 23 December 2026 · Phase 8.1 Firebase Hosting

- Started `feature/firebase-integration` from `98a14be` on the verified storefront branch. [Commit 72f7741](https://github.com/aalphablackk/luxury-wig/commit/72f7741617e99ec8512b6d2657dfd383fda76b48) configures the project `bceehairluxe` and the `public/` folder. Both HTML pages retain their own addresses.
- Added a repeatable emulator test, local CLI exclusions, [deployment instructions](FIREBASE.md) and [lesson 9](STUDY.md#9-which-files-go-online). Recorded the [local results](QA.md).
- The owner deployed the [public sample collection](https://bceehairluxe.web.app/). Compared all public files with `28290db` and verified navigation, filters, the Body Wave wishlist, bag limits and the Honey Straight photo link. See [hosted results and limits](QA.md).
- Next, sketch one product and its five variants in [Phase 8.2](HANDOFF.md#resume-here). The storefront still reads its products from JavaScript.

## 23 December 2026 · Photo links follow the storefront

[Commit 362e2fe](https://github.com/aalphablackk/luxury-wig/commit/362e2fe6165c5c044442b00ae7212f4f0f66a2f7) replaces the fixed GitHub image address with the browser’s current base address. Kept the optional checkbox and duplicate-photo check. Added a loopback reminder, protected file paths and recorded [lesson 8](STUDY.md#8-where-does-the-photo-link-come-from). Hosting remains pending.

## 23 December 2026 · One-tap favourites and shorter messages

[Commit c22a840](https://github.com/aalphablackk/luxury-wig/commit/c22a8403fee75e39538a311ddda4164bd2c3123b)

- Fixed the heart action that opened product details for Body Wave. Shared the same heart across homepage and catalogue cards. A shopper can save a look, narrow it to a single option and remove saved choices individually.
- Kept photo thumbnails and added View photo. Full URLs are now optional in copied and WhatsApp text. Device sharing uses a short caption and one copy of each distinct picture.
- Updated the [verification record](QA.md) and [lesson 7](STUDY.md#7-why-did-only-body-wave-open-a-drawer). Live messaging and hosting remain pending.

## 22 December 2026 · bcee_hairluxe

- Replaced the working name Luxury with bcee_hairluxe on both pages and in the order greeting. Kept the repository, branch, image paths and storage keys intact.
- Recorded the learner’s explanation of `find()`, `&&`, `Number()` and strict equality. Next, compare a missing colour and length combination with a sold-out one.
- Reran the local variant tests, 32 shopping checks and 22 layout checks. See [QA](QA.md) and [the handoff](HANDOFF.md#resume-here). Firebase and the live WhatsApp number remain unconfigured.

## 22 December 2026 · Phase 4 selections and photo enquiries

[Photo 94f4f62](https://github.com/aalphablackk/luxury-wig/commit/94f4f62fbe751c8eba11f8a248cab54c9364fd77) · [Storefront 835f792](https://github.com/aalphablackk/luxury-wig/commit/835f7927ceee2a22964628a3e85b58f74ccc426e)

- Added the generated chestnut Body Wave example. The two views of the black option remain separate. Both pages use the same sample options, pictures, prices and stock.
- Updated filtering and storage alongside the option picker so a shopper keeps the correct selection from card to bag. Previous Body Wave IDs retain their original 20-inch Natural black choice.
- Added a local WhatsApp preview with thumbnails, public image links, photo downloads, copying and optional device sharing. Left the public recipient blank. No messages were sent.
- Separated the sort menu ID from the order control. Recorded 31 browser checks, 14 width checks, two simulated share checks and the Node test in [QA](QA.md).
- Revised the product overview, technical notes, workflow, design notes, roadmap, handoff and [study workbook](STUDY.md). The next lesson asks why Body Wave fails the chestnut 20-inch filter. Real-phone sharing and business details remain open.

## 22 December 2026 · Product README and workflow review

- Compared the five submitted documents with [the existing branch documentation](https://github.com/aalphablackk/luxury-wig/commit/38ebabb245871dde89875bdf4174b79f5bde6e61). Kept the tested two-page preview, previous results and Phase 4 starting point. The earlier planning copy described the repository before the storefront existed.
- Rewrote the [product README](../README.md) around the boutique, shopping journey, release scope and stack. Moved local setup and the source map into the [technical README](README.md).
- Updated [the workflow](WORKFLOW.md) with guest account recovery, variant IDs, current-price lookups, the photo selection sequence and order restrictions. Added [provider references](FIREBASE.md#service-limits) and [pending release checks](QA.md#planned-release-checks).
- Checked internal document links, code examples and the existing workbook calculations. Storefront code is unchanged. No browser results, deployment or live service configuration were added.
- Next, practise the three Body Wave options in the [handoff](HANDOFF.md#resume-here) and explain why each needs its own ID.

## 22 December 2026 · Readable pages and version 1 workflow

[Commit de04793](https://github.com/aalphablackk/luxury-wig/commit/de047938c1b2221c4e138d3993fd3d51e95e1018)

- Adapted the supplied HTML, CSS and JavaScript for both pages. Kept the shared product, menu, shopping and scroll code in separate scripts. Reused all 14 matching images and the existing font files. Split gallery layout, captions, catalogue sorting and result counts into named functions.
- A 390-pixel browser test exposed an 882-pixel length guide. Set its width explicitly and verified the fix. All 38 interaction checks and 26 page-width checks passed in the final run. See [QA](QA.md) for limits.
- Recorded the [agreed workflow](WORKFLOW.md). Version 1 uses WhatsApp for orders. The website checkout and payments phases are deferred. Added function walkthroughs to the [study workbook](STUDY.md).
- Next, work through the [Body Wave option exercise](HANDOFF.md#resume-here) with the learner. The storefront still uses sample products with one length each. No account, inventory service, order link or deployment was added.

## 21 December 2026 · Documentation checkpoint before Phase 4

- Recorded the working branch, local setup, source files, current limitations and open business decisions in the [handoff](HANDOFF.md). Updated the README, design brief, preview guide, roadmap, learning guide and Firebase notes.
- Added a [study workbook](STUDY.md) with five short lessons, console exercises, expandable answers and six questions for oral revision. The Phase 4 design exercise is left for the learner.
- Consolidated the previous browser results in [QA.md](QA.md). This pass checked documentation links and script syntax. It introduced no storefront changes or new browser test results.
- The learner explained how links, media sources, IDs and separate files work. The next discussion is how one object can hold several lengths, each with its own price and stock. Begin with the learner's pseudocode before changing product data.
- No merge, Firebase configuration or deployment. The next session starts with the three-length Body Wave example.

## 21 December 2026 · Colour and length filters

[Commit 72decbf](https://github.com/aalphablackk/luxury-wig/commit/72decbf8aea93db94cc2bcd258b8d2aa967945d9)

- Updated public/catalogue.html, public/css/style.css and public/js/catalogue.js. Both menus read the collection, remove duplicates and work with search, texture, sorting, reset and Show more. No dependencies were added.
- All 12 browser checks passed, including five distinct colours, seven ordered lengths, mixed-case search, no matches, clearing filters and a temporary larger list with 14 matching items across two batches. Reviewed 340, 390, 820 and 1440 CSS pixel layouts. A physical phone remains untested.
- Added a [classwork guide](LEARNING.md) and updated the roadmap, preview instructions, README and handoff. Next, explain the difference between a numeric length and the string in the dropdown. Then model two lengths for one style together. The preview still uses one length per style.

## 21 December 2026 · Landing page and separate catalogue

[Commit d96498e](https://github.com/aalphablackk/luxury-wig/commit/d96498e5a8bd829823af449e1acdbcd2d54bb6b5)

- Kept the five-photo rail and linked the homepage and menu to the new catalogue. Added three sample styles, a length guide banner, scroll reveals, texture filtering, price sorting and eight-card batches.
- Verified navigation, scroll reveals, a single-view product and responsive layout in Chromium. A temporary 21-item browser fixture passed the 8, 16 and 21 card checks, search, sort, reset, texture filtering, correct product selection and shared bag and wishlist checks. The fixture is excluded from the preview.
- Next, review the product data model and agree on real length and stock options. No production deployment.

## 21 December 2026 · Phase 2 preview

[Commit 1b5ff00](https://github.com/aalphablackk/luxury-wig/commit/1b5ff00c65f010dc699fdcc1da78509f00ab7129)

- Combined a hanging portrait gallery with a shopper-controlled slideshow and an Atlas-inspired dropdown. Added five illustrative front/back pairs, mobile layouts and sample shopping controls.
- Checked JavaScript syntax. Reviewed layouts in Chromium at 340, 390, 820 and 1440 CSS pixels. Tested selecting a look, switching to its back, opening the product, using navigation and the warm-tones filter, case-insensitive search, wishlist and bag persistence. Two Honey Straight units totalled ₦290,000, then both were removed.
- Verified Play advances from Body Wave to Honey Straight and Pause stops the timer in the standalone preview. A physical phone and live commerce services remain untested.
- Next up is a joint review of the [preview](PREVIEW.md). Main remains unchanged.

## 20 December 2026 · Phase 1

[Commit 2cf6602](https://github.com/aalphablackk/luxury-wig/commit/2cf6602e971e401c27be7c3ea805f8f3909f987d)

- Agreed on a Nigerian wig store, a luxury feminine look, the working name Luxury and Firebase Hosting.
- Reviewed existing JavaScript exercises and mapped familiar techniques to storefront features.
- Reviewed luxury retail, typography, layout and accessibility guidance. Proposed a portrait-led homepage with a clear shopping action.
- Documented ten phases, a first exercise, release checks and business decisions still to make.
- No storefront implementation, Firebase setup or deployment took place. Browser checks start in Phase 2.

The first task at that point was HTML navigation. See the [current handoff](HANDOFF.md) for the latest task.

## Entry format for future sessions

Record the date and phase, what changed, what the developer can explain, checks run and their outcomes, remaining questions and the next small task. Link the relevant commit or pull request.
