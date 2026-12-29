# Shop verification record

## Live shop check

**29 December 2026 · Edge on Firebase Hosting.** The [main checks](https://github.com/aalphablackk/luxury-wig/actions/runs/52585415304) passed for [0709309](https://github.com/aalphablackk/luxury-wig/commit/07093096149e9bf9cb31778172f11f6c05a363c0). The live dashboard loaded backup scripts marked `95a`. This verifies those asset references only. Use Hosting history to identify the exact release.

| Check | Observed result |
| --- | --- |
| Visibility | Six published wigs matched the catalogue. One draft stayed private. The signed-out dashboard showed sign-in. |
| Guest journey | Curly returned Deep Curl. Switching photos and increasing quantity worked. Two at ₦110,000 totalled ₦220,000 in the bag and draft. The WhatsApp recipient matched the owner setting. Nothing was sent. |
| Return and cleanup | Back preserved the bag but left “Opening WhatsApp…” visible. Clear cart requested confirmation and returned the initially empty bag to zero. |
| Responsive layout | Checked the homepage at 1272 and 375 CSS pixels. The mobile product, bag and order dialogs fit their widths. One homepage H1, a description, canonical link and sharing image were present. Social links were absent. |
| Backup | The owner reported a working download. The dashboard showed a request dated 29 December. File contents and production restore were not independently tested. Recovery and rollback were tested in the demo environment. |

These counts and prices are snapshots. Use current stock for future tests. See [open checks](ROADMAP.md) for second-admin verification, real providers, device testing and performance measurements. This was a functional review, not a security assessment.

## Earlier preview records

See [current dashboard permissions](HANDOFF.md#account-access). The dated checks below describe earlier versions, including the retired checkout delegation option.

## 25 December 2026 · Two dashboard logins and optional accounts

The local Auth and Firestore emulators accepted separate owner and administrator logins. Chromium verified a delegated destination change, guest checkout, duplicate setup rejection and revocation. Rules tests checked view-only access, delegation, forbidden self-promotion and suspension.

The [optional browser test](../tests/firestore/accounts_browser.py) runs inside a clean emulator session with the same dependencies as the guest browser test. It checks email upgrades, sign-out, reset request, a second browser profile, a merge and replay of the same import. A simulated Google credential and cancellation exercised linking. The external Google script could not load in the test environment. Real provider sign-in and email delivery have not been verified.

## 24 December 2026 · Single-owner access

Chromium and the local Firebase emulators verified owner sign-in, duplicate setup rejection, a blocked save after suspension and rejection of another login. Firestore tests also checked that a second password account, a legacy admin entry, anonymous credentials and direct role writes cannot claim ownership. After a simulated trusted transfer, only the successor could save. Guest recovery, checkout, Hosting and product preview checks passed. No WhatsApp message was sent.

## 24 December 2026 · Guest shopping

The local Chromium run imported a cart and wishlist, removed their browser copies, then restored both from Firestore under the original guest UID. A separate profile had a distinct UID and empty lists. An offline wishlist change survived reconnect and reload. Rules checks denied unauthenticated and cross-user reads, updates and deletes, collection listing, extra fields, wrong list types and oversized lists. The guest checkout test intercepted the WhatsApp destination without sending a message. See [setup and limitations](FIREBASE.md#guest-shopping).

## 24 December 2026 · Admin destination

Local Chromium at 360px used separate admin and guest contexts with the Auth, Firestore and Hosting emulators. The owner saved one test number, opened a guest cart draft and saved a second number. Intercepted the outgoing WhatsApp navigation before contact. Its path contained the second number and its decoded message matched the preview. Disabling checkout prevented navigation from a product draft and preserved copying. Live delivery and a physical phone remain untested.

## 23 December 2026 · Phase 8.3 storefront

- Chromium on the local Hosting and Firestore emulators passed published, permission-denied and invalid-document checks on the homepage and catalogue. Simulated an offline request by aborting the read. Checked the notice, five featured cards, eight catalogue cards, 16-inch price and availability, and the draft price. The ordinary homepage retained sample pricing.
- In a separate local Chromium run, both pages passed horizontal overflow checks at 320, 360, 390, 768, 1024 and 1440 pixels for the original shop and a long-name configuration with text sizes. At mobile width, checked colour and size filtering, sold-out selection, draft, optional contact links and bag persistence between pages.
- Both Node storefront suites passed. Hosting served the homepage and all 34 public files. Rules rejected unauthorised reads and writes. See [local reproduction](FIREBASE.md#body-wave-preview). Physical phone checks, actual WhatsApp delivery and live access remain outside this test.

## 23 December 2026 · Firestore access

Observed the live console rule `allow read, write: if false;` for all document paths. No live rules, Firestore data or website files changed. Ran the [local test](../tests/firestore/rules.test.js) on the demo project using the [repeatable commands](FIREBASE.md#firestore-access-exercise). Both unauthenticated and simulated signed-in shoppers passed these checks.

| Request | Emulator result |
| --- | --- |
| Read Body Wave with missing, false or text `"true"` publication flag | Denied |
| Get Body Wave with boolean true | All five variants matched the sample data |
| Browse the collection or get a second published product by ID | Denied |
| Read a nested cost record, admin record or user data | Denied |
| Create a product, change prices and stock, toggle publication or delete Body Wave | Denied. Original variants unchanged |
| Write user data, private costs or an admin grant | Denied |

A separate check rejected a shopper publishing a private draft. Unpublishing a sample blocked the next guest server read. Running the suite without emulator settings stopped before making any connection. The local variant suite and Hosting checks also passed, including 404 responses for the rules and test files. Privileged admin actions and the storefront connection remain untested.


## 23 December 2026 · Firestore sample product

Verified the saved document in the Firebase console for `bceehairluxe`, database `(default)`, location `africa-south1`. The document ID is `wave`. The style fields match [products.js](../public/js/products.js), including the boolean `hasBack` and the wall colour `#f4d4cb`. The `variants` array holds five maps with integer lengths, prices and stock counts.

| Variant ID | Colour | Inches | Price in naira | Stock | Image field |
| --- | --- | ---: | ---: | ---: | --- |
| wave-black-16 | Natural black | 16 | 85000 | 5 | Omitted |
| wave-black-18 | Natural black | 18 | 105000 | 3 | Omitted |
| wave-black-20 | Natural black | 20 | 125000 | 0 | Omitted |
| wave-chestnut-18 | Chestnut brown | 18 | 115000 | 2 | wave-chestnut |
| wave-chestnut-22 | Chestnut brown | 22 | 145000 | 1 | wave-chestnut |

The console readback verifies the stored record only. Website access, owner permissions and the admin form still need testing. All quantities are samples.

## 23 December 2026 · Public Firebase storefront

The owner deployed [bcee_hairluxe](https://bceehairluxe.web.app/). The homepage and all 30 files under `public/` returned HTTP 200 and matched [28290db](https://github.com/aalphablackk/luxury-wig/commit/28290db72e76edda484b4b4fb0e08eb87186eb27) after allowing for Windows line endings in text files. The local variant suite also passed.

| Check in a fresh Chrome session | Observed result |
| --- | --- |
| Open **Explore all wigs** | The [separate catalogue](https://bceehairluxe.web.app/catalogue.html) listed all eight styles. |
| Filter by Chestnut brown | 20 inches returned only Mocha Wave at ₦135,000. Changing to 22 inches returned only Body Wave at ₦145,000. |
| Save the filtered Body Wave and refresh | The wishlist kept Chestnut brown, 22 inches and ₦145,000. Removed the test selection afterwards. |
| Choose Natural black, 20 inches | Sold out. Both Add to bag and Preview WhatsApp order were disabled. |
| Switch to 18 inches and add three | The bag capped the quantity at three and showed ₦315,000. Removing all three restored the empty bag. |
| Preview Honey Straight | Ticking **Include photo links in the message** inserted [the public photo URL](https://bceehairluxe.web.app/images/honey.webp). The draft showed ₦145,000 for one unit. |

The Edge session timed out during navigation, so the interaction results above cover Chrome. A physical phone check remains open. The shop number is blank. No message or order was sent. Real inventory and WhatsApp delivery still need separate verification.

## 23 December 2026 · Firebase Hosting emulator

The [Hosting test](../tests/hosting.test.js) ran with Firebase CLI 16.0.1, Node.js 24 and the demo project `demo-bceehairluxe`. The root homepage and all 30 files in `public/` matched the checkout byte for byte. The handoff, variant tests, Firebase configuration and a missing HTML path returned HTTP 404. The variant suite passed separately. [Repeat the checks](FIREBASE.md#local-emulator).

## 23 December 2026 · Storefront image addresses

The Node suite passed for Honey Straight on a loopback server, a simulated HTTPS shop, a nested catalogue with a query string and a direct file preview. A separate in-memory test checked the link toggle, local warning, copied text and encoded draft against the same image address. No WhatsApp message was sent and no Firebase site was deployed.

To repeat, open Honey Straight, preview the enquiry and tick **Include photo links in the message**. Compare the URL with **View photo**. Untick the option and verify that the URL disappears. After hosting, create a new draft from the hosted storefront and check its image on another device.

## 23 December 2026 · Body Wave and photo links

[Commit c22a840](https://github.com/aalphablackk/luxury-wig/commit/c22a8403fee75e39538a311ddda4164bd2c3123b)

- Local Chromium passed 48 shopping checks and 4 additional reload and narrow-screen checks. Both pages passed 22 width checks in total. Two simulated file-sharing checks passed. Physical WhatsApp delivery remains untested.
- Syntax checks and `node tests/variants.test.js` passed, including the new bookmark, colour separation and duplicate photo cases.
- On the homepage or All wigs, tap the unfiltered Body Wave heart. The count should change immediately. Refresh and reopen it. No length should be selected.
- Save Natural black at 18 inches, then save Chestnut brown at 18 inches. Tap the unfiltered heart and remove one choice. The other should stay. Removing the final item clears the heart.
- Preview a selection. The picture stays above the short message. Check and uncheck the photo link box. With two lengths using the same picture, expect a single URL when checked.

## 22 December 2026 · bcee_hairluxe

The local Node test passed with a new check for the greeting. All 32 browser checks passed, including colour photos, saved choices across pages, price and stock changes on selection, and the draft greeting. Both pages passed at 320, 360, 390, 430, 570, 768, 800, 801, 900, 1024 and 1440 CSS pixels. These 22 checks covered the tab title, header, home link label, footer, navigation spacing and horizontal overflow with a product open. These were simulated widths.

For a manual review, open `public/index.html` in Live Server. Check the name in both tabs and at the top and bottom of each page. [Repeat the shopping checks](#repeat-the-important-checks) with an empty bag. The draft should start with “Hello bcee_hairluxe,”. The shop number is blank and no live order has been sent.

## 22 December 2026 · Phase 4 illustrated preview

[Commit 835f792](https://github.com/aalphablackk/luxury-wig/commit/835f7927ceee2a22964628a3e85b58f74ccc426e) · [Local setup and test command](README.md#run-the-local-checks)

| Check | Actual result |
| --- | --- |
| Syntax and data | All nine storefront scripts and the test script passed Node syntax checks. `node tests/variants.test.js` passed, including unique IDs, local images, price and stock changes, invalid orders and older saved choices. |
| Shopping journey | 31 local Chromium checks passed at 390 CSS pixels. Included front and back views, selecting or changing colour, stock limits, separate rows, two-photo draft, cross-page restoration, filters, sorting, empty state and removal. |
| Layout | 14 width checks passed. Both pages and an open product drawer fit at 320, 360, 390, 430, 768, 1024 and 1440 CSS pixels. Visually reviewed available, sold-out and preview panels at simulated phone widths. |
| Photo handling | Both simulated share checks passed. A mock received two WebP files with the message. A mock that declined files left file sharing hidden. All nine public sample front images matched the local files at the pinned GitHub revision. |

The browser fixtures were temporary and used separate test storage for the bag. The first sold-out check looked up `order`. That ID also belonged to the catalogue sort menu, so the test could pass while reading the wrong element. Renamed the button `orderPreview` and checked both controls independently. The final run also opened a draft from a filtered catalogue card.

### Repeat the important checks

1. Open Body Wave. Natural black at 20 inches is sold out. Choose 18 inches and add two. The bag shows ₦210,000.
2. Open Body Wave again. Switch to Chestnut brown. The image changes, the rear view disappears and the length clears. Choose 22 inches. Quantity cannot exceed one.
3. Preview that selection. Check the brown photo and ₦145,000. Tick the photo links box to see the URL. Go back and add it. Preview the bag. Expect two images, three units and ₦355,000.
4. Open All wigs. Chestnut brown at 20 inches shows Mocha Wave alone. At 22 inches Body Wave opens with the brown picture. Natural black at 20 inches blocks the order button. Close it and check sorting still works.
5. Clear filters. The current length menu includes 16 inches and the 18-inch results include both Body Wave and Deep Curl. Earlier records below describe older data.

The checks used a local browser and a simulated sharing destination. No real WhatsApp recipient, attachment delivery, live inventory or hosted deployment was tested.

## 22 December 2026 · Readable storefront

[Commit de04793](https://github.com/aalphablackk/luxury-wig/commit/de047938c1b2221c4e138d3993fd3d51e95e1018)

Local Chromium checks used temporary browser fixtures. Both pages ran from the same origin. The enlarged test catalogue used separate storage keys so the test bag did not affect the preview bag.

| Checks | Final result |
| --- | --- |
| Combined filters, sort, empty results and paging | All 12 checks in the table below passed again. |
| Homepage and expanded collection | 13 passed. Five featured styles stayed visible with 21 sample products. The link, 8/16/21 card counts, sorted product selection, search, filters, narrow layout and cross-page wishlist and bag were checked. |
| Gallery, shopping panel and navigation | 13 passed. Checked the initial and next captions, front and back photos, mobile menu, previous wrap, header search, Play and Pause control states, homepage width, catalogue navigation and single-photo details. |
| Horizontal overflow | Both pages passed at 320, 340, 360, 390, 430, 560, 640, 768, 820, 1000, 1160, 1280 and 1440 CSS pixels. |

The first run failed the 390-pixel homepage check. A minimum height combined with an aspect ratio made the length guide 882 pixels wide. Setting the banner width to 100% removed horizontal scrolling. The rerun passed all 38 checks plus the 26 separate width checks. A physical phone, live Firebase, Cloudinary and WhatsApp remain untested.

## Earlier preview

**21 December 2026** · The results below cover the local Chromium previews through [72decbf](https://github.com/aalphablackk/luxury-wig/commit/72decbf8aea93db94cc2bcd258b8d2aa967945d9). This document records earlier checks. Test pages with extra products were temporary and are absent from the storefront. No automated browser suite is checked in.

## Catalogue checks

The following 12 checks passed in the filter session. Start each independent scenario with cleared filters. For the last three checks, use a temporary local copy with 13 additional 10-inch Natural black sample products with distinct IDs. Keep the same five featured IDs. Discard the temporary data after review.

| # | Action | Observed result |
| ---: | --- | --- |
| 1 | Inspect the colour menu | Five distinct colours, plus All colours |
| 2 | Inspect the length menu | 10, 12, 14, 18, 20, 22 and 24 inches, each once |
| 3 | Choose Natural black | Four wigs |
| 4 | Keep Natural black and choose 20 inches | Only Body Wave |
| 5 | Also choose Curly | Zero results and a visible empty state |
| 6 | Clear those filters | Both dropdowns reset and all eight wigs return |
| 7 | Choose 20 inches and sort by highest price | Mocha Wave precedes Body Wave |
| 8 | Choose Chestnut brown, 20 inches and Wavy, then search for `MoCHa` | Only Mocha Wave |
| 9 | Check the page at 390 CSS pixels wide | No horizontal overflow |
| 10 | In the expanded list, select Natural black and 10 inches | Eight of 14 matches appear |
| 11 | Select Show more | All 14 matches appear |
| 12 | Change the length to 18 inches | Only Deep Curl remains and Show more disappears |

## Other recorded checks

| Area | Observed in earlier sessions |
| --- | --- |
| Homepage | Switching portraits, turning a portrait and opening its product worked. Play advanced from Body Wave to Honey Straight and Pause stopped the slideshow. |
| Pages and menus | Navigation reached the separate catalogue. Search, a warm-tones collection, scroll entrances and a product with one photo were exercised. |
| Bag and wishlist | Saved items persisted in the same browser. Two Honey Straight units totalled ₦290,000. Both were removed. Shared counts were checked across the two pages on one local server. |
| Catalogue growth | A temporary 21-item collection displayed 8, then 16, then 21 products. Sorting, searching, resetting and opening the correct product were checked. |
| Layout | Reviewed browser layouts at 340, 390, 820 and 1440 CSS pixels. These were simulated widths. |

## Checks still open

- Repeat the shopping journey on a real phone. Check swiping while scrolling, long colour labels, menu closing and the drawer.
- Walk both pages using only the keyboard, enlarge the text and try reduced motion. Check slow image loading and storage restrictions.
- Repeat the local stock checks against real inventory once configured. Confirm each photo URL opens on a separate phone. Check whether the receiving app keeps both the images and message.
- Repeat the hosted checks with approved inventory before release. Verify WhatsApp delivery, authentication, shared stock and manual fulfilment separately.

## Planned release checks

These are acceptance criteria from the [version 1 workflow](WORKFLOW.md). These boxes track the hosted release with approved data. The local checks above cover only part of that journey. Use sample records and test accounts. Keep customer details out of the worklog.

- [ ] Change a colour and length. The correct photo, price, stock and variant ID follow the selection. A sold-out or incomplete option cannot be added or ordered.
- [ ] Add two lengths to the bag. Change the price and stock in the catalogue, reload and verify the updated total and quantity limits.
- [ ] Inspect a WhatsApp draft without sending it. Confirm the recipient, variant and quantity. Check spaces and special characters. Practise a manual price, delivery and payment check with fictitious data.
- [ ] Link a guest to a new account. Check saved items remain available. Repeat with an existing login, a cancelled login and a failed merge. Retry without duplicating quantities.
- [ ] Reject a shopper's product writes, cross-account access and attempts to grant admin privileges. Remove a test admin and confirm subsequent writes are denied.
- [ ] Reject blank product names, invalid or negative prices, and negative or fractional stock. Check both the form and direct database writes. The candidate currently denies all client writes. Test validation when admin writes are introduced.
- [ ] On the owner's phone, pick an existing Cloudinary image. Save a sample wig and confirm a second device displays the correct image. Verify the agreed photo size limits.
- [ ] Restore a catalogue backup in a test environment and rehearse restoring a prior Hosting release.

For [local setup](README.md#open-the-right-version) and the next exercise, see the [handoff](HANDOFF.md). Record new results with the date, commit, browser or device, steps and any remaining failures.
