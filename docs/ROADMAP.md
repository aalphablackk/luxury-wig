# bcee_hairluxe development plan

[Resume here](HANDOFF.md) · [Agreed workflow](WORKFLOW.md) · [Study workbook](STUDY.md) · [Test record](QA.md)

The phase numbers follow the original learning plan. **Version 1 uses WhatsApp for orders.** Work proceeds through phases 1–6, then 8 and 10. Phases 7 and 9 are optional future work. The customer can browse without creating an account.

## Version 1

| Phase | Current state | How to demonstrate the next step |
| --- | --- | --- |
| 1 · Foundation | bcee_hairluxe name, Nigerian market, design direction and workflow documented | Confirm the real inventory before publication. |
| 2 · Homepage | Hosted preview with five featured portraits, two views, navigation, slideshow and scroll effects | Check the menu and All wigs link by keyboard and touch. Review a hosted preview at 360px and 1280px with no horizontal scroll. |
| 3 · Catalogue | Eight sample styles share the same product data as the homepage | Add a ninth sample product with multiple variants. Show more must reveal just one extra card with a photo, name and naira price. Keep five featured looks. |
| 4 · Options and WhatsApp | Five Body Wave variants, stock checks and local drafts with optional photo links work on both pages | Explain the photo lookup. Confirm the business number and test the recipient, message and files on a real phone before launch. |
| 5 · Discovery | Colour, length and search match the same variant. Sorting uses the price on the card. | Predict the results for chestnut at 20 and 22 inches. Retest pagination with a larger collection. |
| 6 · Bag and wishlist | One-tap bookmarks, exact choices, individual removal, confirmed cart clearing and quantity limits work locally. | Review a restored sold-out selection together. Test restricted storage, price updates and changes across tabs. |
| 8.1 · Hosting | [Public sample storefront](https://bceehairluxe.web.app/) verified in Chrome | Repeat the catalogue and image checks on a physical phone. See [QA](QA.md). |
| 8.2 · Product data | [Body Wave saved and verified](QA.md) with five variants | Compare the document ID and five options with the local data. |
| 8.3 · Firestore access | [Local read verified on both pages](FIREBASE.md#body-wave-preview). | Compare the 16-inch price in published, private and invalid modes. Check the fallback with a private product. |
| 8.4 · Guest identity | [Verified in emulators](FIREBASE.md#guest-shopping) | Import earlier selections, restore both lists and check access from a second browser profile. |
| 8.5 · Optional accounts | Email and merge tested locally. Google tested with a simulated credential. | Link a guest to email or Google without losing their UID. Test cancellation, recovery and merging into an existing account without duplicating quantities. |
| 8.6 · Store settings | [Two dashboard roles](ADMIN-TEST.md) and WhatsApp destination deployed. Owner login confirmed. Both roles tested locally | Verify the owner editor, branding and policies after deploying rules and Hosting. |
| 8.7 · Inventory | Owner editor implemented and tested locally | Add and edit products, variants, prices, availability and stock through protected forms. |
| 8.8 · Product photos | Owner photo picker and URL previews implemented | Verify a real Cloudinary upload, variant override and WhatsApp links on a phone. |
| 8.9 · Catalogue integration | Published catalogue and stale checkout checks implemented. Live checks pending | Replace samples with published inventory, check stale selections and verify updates across devices without redeployment. |
| 10 · Launch | Planned for Firebase Hosting | Review a hosted test version. Rehearse a WhatsApp enquiry, manual payment confirmation, dispatch and stock update. Confirm owner sign-off, backup and recovery steps before publication. |

## Phase 8 store settings

The [local template](REUSE.md) now reads shared settings from `store.js`. The [WhatsApp dashboard](https://bceehairluxe.web.app/admin) is live. The owner editor reads and writes public settings in `settings/branding`. The dashboard totals reflect published products. Before the first save these are bundled samples.

Under **Admin Dashboard → Store Settings**, let the owner edit the public business name, WhatsApp order number and optional Instagram, TikTok and Facebook profile links. Keep the WhatsApp number in `settings/store` and store branding separately so checkout permissions can remain independent. Keep private information out of this public document. Allow only authorised admins to write it.

- Use the same name in the homepage and catalogue titles, header, accessible home link, footer and WhatsApp greeting. Preserve spaces and punctuation. Require a nonblank name and render it as text. A fresh installation should never display another shop’s name or contact details.
- Show only configured social links in both footers. Validate HTTPS links against the corresponding platform domains. Validate the international WhatsApp number and show the destination to the admin before saving. Keep draft preview available if the number is missing or invalid, with direct ordering disabled.
- Test by changing bcee_hairluxe to a second sample name, updating the number and removing one social link. Reload both pages and inspect a draft without sending. Confirm the previous details are gone, the bag is intact and shoppers cannot change settings. Repeat with missing settings and a denied read. No code changes or redeployment should be needed to rebrand a configured shop.

## Decisions required before launch

- **Catalogue** · Confirm photos, measurements, prices and which combinations carry stock. Set image width and file size limits. Decide how each colour links to its photo.
- **Orders** · Confirm the WhatsApp number, supported areas, fees, dispatch estimates, payment methods, return policy and final-unit allocation. Define who checks stock and payment before dispatch.
- **Data** · Test access rules, account linking and variant validation. Agree on a privacy notice and how long to keep customer details.
- **Release** · Confirm the domain, budget, catalogue backup and recovery plan. Obtain owner approval after reviewing the [launch checks](QA.md#planned-release-checks).

## Later options

| Phase | Scope if requested |
| --- | --- |
| 7 · Website checkout | Rehearse guest contact, delivery fees and an order summary with sample data. Explain missing fields and prevent real payments. |
| 9 · Online payments and stored orders | Choose a provider and define order access and retention. In test mode, verify price and stock, failed and repeated payments, refunds and a single stock change per confirmed sale. |

No on-site checkout, payment gateway or order database is required for the agreed first release.
