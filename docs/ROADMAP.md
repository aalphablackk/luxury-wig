# Luxury development plan

[Resume here](HANDOFF.md) · [Agreed workflow](WORKFLOW.md) · [Study workbook](STUDY.md) · [Test record](QA.md)

The phase numbers follow the original learning plan. **Version 1 uses WhatsApp for orders.** Work proceeds through phases 1–6, then 8 and 10. Phases 7 and 9 are optional future work. The customer can browse without creating an account.

## Version 1

| Phase | Current state | How to demonstrate the next step |
| --- | --- | --- |
| 1 · Foundation | Working name, Nigerian market, design direction and workflow documented | Confirm the permanent brand and real inventory before publication. |
| 2 · Homepage | Local preview with five featured portraits, two views, navigation, slideshow and scroll effects | Check the menu and All wigs link by keyboard and touch. Review a hosted preview at 360px and 1280px with no horizontal scroll. |
| 3 · Catalogue | Eight sample styles share the same product data as the homepage | Add a ninth sample product with multiple variants. Show more must reveal just one extra card with a photo, name and naira price. Keep five featured looks. |
| 4 · Options and WhatsApp | **Next lesson.** Product details currently show one price, colour and length. | Give each purchasable option a unique ID. Show the matching colour photo, length, lace type, price and stock. Leave sold-out options visible and block adding or ordering them. Verify the exact selection in the WhatsApp draft. The shopper chooses whether to send it. |
| 5 · Discovery | Search, colour, length, texture, sorting and reset work on the sample data | Retest mixed-case search and reset. Require both colour and length to match one variant. If only black 18-inch and brown 20-inch options exist, a black 20-inch query must return no match. |
| 6 · Bag and wishlist | Basic local storage works across both pages on one origin | Save variant IDs and bag quantities. Change a price and stock, reload and check the updated subtotal. Keep lengths separate and prevent over-ordering. |
| 8 · Accounts and inventory | Planned | Link an anonymous shopper to email or Google while preserving their cart and wishlist. Test the existing-account merge and block shopper writes to products. Use the Cloudinary picker and Firestore to publish a sample product, update stock and change a photo. |
| 10 · Launch | Planned for Firebase Hosting | Review a hosted test version. Rehearse a WhatsApp enquiry, manual payment confirmation, dispatch and stock update. Confirm owner sign-off, backup and recovery steps before publication. |

## Decisions required before launch

- **Catalogue** · Confirm the brand, photos, measurements, prices and which combinations carry stock. Set image width and file size limits. Decide how each colour links to its photo.
- **Orders** · Confirm the WhatsApp number, supported areas, fees, dispatch estimates, payment methods, return policy and final-unit allocation. Define who checks stock and payment before dispatch.
- **Data** · Test access rules, account linking and variant validation. Agree on a privacy notice and how long to keep customer details.
- **Release** · Confirm the Firebase project, domain, budget, catalogue backup and recovery plan. Obtain owner approval after reviewing the [launch checks](QA.md#planned-release-checks).

## Later options

| Phase | Scope if requested |
| --- | --- |
| 7 · Website checkout | Rehearse guest contact, delivery fees and an order summary with sample data. Explain missing fields and prevent real payments. |
| 9 · Online payments and stored orders | Choose a provider and define order access and retention. In test mode, verify price and stock, failed and repeated payments, refunds and a single stock change per confirmed sale. |

No on-site checkout, payment gateway or order database is required for the agreed first release.
