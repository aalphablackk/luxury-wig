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
| 6 · Bag and wishlist | One-tap bookmarks, exact choices, individual removal and quantity limits work locally. | Review a restored sold-out selection together. Test restricted storage, price updates and changes across tabs. |
| 8.1 · Hosting | [Public sample storefront](https://bceehairluxe.web.app/) verified in Chrome | Repeat the catalogue and image checks on a physical phone. See [QA](QA.md). |
| 8.2 · Product data | [Body Wave saved and verified](QA.md) with five variants | Compare the document ID and five options with the local data. |
| 8.3 · Firestore access | [Rules tested locally](FIREBASE.md#firestore-access-exercise). Live client access remains closed. | Next, practise one read in the page against the emulator and handle a denied request. |
| 8.4–8.9 · Accounts and inventory | Planned | Link an anonymous shopper to email or Google while preserving their cart and wishlist. Test the existing-account merge and block shopper writes to products. Use the [admin form](WORKFLOW.md#admin-and-photography) to add a sample wig, choose Cloudinary photos and set prices and stock per variant. Verify the new product appears in the catalogue without a code edit or redeployment. |
| 10 · Launch | Planned for Firebase Hosting | Review a hosted test version. Rehearse a WhatsApp enquiry, manual payment confirmation, dispatch and stock update. Confirm owner sign-off, backup and recovery steps before publication. |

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
