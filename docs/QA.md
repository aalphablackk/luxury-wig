# Preview verification record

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
- Test multiple lengths, stock limits and separate bag rows when those features exist. A catalogue filter test cannot establish that stock is enforced.
- Verify the hosted pages and actual inventory before release. The WhatsApp draft, authentication, shared inventory and manual fulfilment flow have no live test results.

## Planned release checks

These are acceptance criteria from the [version 1 workflow](WORKFLOW.md). None of these end-to-end scenarios has passed yet. Use sample records and test accounts. Keep customer details out of the worklog.

- [ ] Change a colour and length. The correct photo, price, stock and variant ID follow the selection. A sold-out or incomplete option cannot be added or ordered.
- [ ] Add two lengths to the bag. Change the price and stock in the catalogue, reload and verify the updated total and quantity limits.
- [ ] Inspect a WhatsApp draft without sending it. Confirm the recipient, variant and quantity. Check spaces and special characters. Practise a manual price, delivery and payment check with fictitious data.
- [ ] Link a guest to a new account. Check saved items remain available. Repeat with an existing login, a cancelled login and a failed merge. Retry without duplicating quantities.
- [ ] Reject a shopper's product writes, cross-account access and attempts to grant admin privileges. Remove a test admin and confirm subsequent writes are denied.
- [ ] Reject blank product names, invalid or negative prices, and negative or fractional stock. Check both the form and direct database writes. The current draft rules have validation gaps.
- [ ] On the owner's phone, pick an existing Cloudinary image. Save a sample wig and confirm a second device displays the correct image. Verify the agreed photo size limits.
- [ ] Restore a catalogue backup in a test environment and rehearse restoring a prior Hosting release.

For [local setup](README.md#open-the-right-version) and the next exercise, see the [handoff](HANDOFF.md). Record new results with the date, commit, browser or device, steps and any remaining failures.
