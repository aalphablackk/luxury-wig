# Luxury development plan

[Resume here](HANDOFF.md) · [Agreed workflow](WORKFLOW.md) · [Study workbook](STUDY.md) · [Test record](QA.md)

The phase numbers follow the original learning plan. **Version 1 uses WhatsApp for orders.** Work proceeds through phases 1–6, then 8 and 10. Phases 7 and 9 are optional future work. The customer can browse without creating an account.

## Version 1

| Phase | Current state | How to demonstrate the next step |
| --- | --- | --- |
| 1 · Foundation | Working name, Nigerian market, design direction and workflow documented | Confirm the permanent brand and real inventory before publication. |
| 2 · Homepage | Local preview with five featured portraits, two views, navigation, slideshow and scroll effects | Try the menu, gallery and link to All wigs on a physical phone. |
| 3 · Catalogue | Eight sample styles share the same product data as the homepage | Add a ninth sample product and confirm Show more reveals it without changing the five featured looks. |
| 4 · Options and WhatsApp | **Next lesson.** Product details currently show one price, colour and length. | Select a valid colour and length. Show the matching photo, price and stock. Leave sold-out options visible and block adding or ordering them. Inspect a draft WhatsApp message. The shopper chooses whether to send it. |
| 5 · Discovery | Search, colour, length, texture, sorting and reset work on the sample data | Require both colour and length to match one variant. If only black 18-inch and brown 20-inch options exist, a black 20-inch query must return no match. |
| 6 · Bag and wishlist | Basic local storage works across both pages on one origin | Add two lengths of a style, change one quantity and reload. Ensure each row uses the right price and stock. Plan how existing saved IDs will be handled. |
| 8 · Accounts and inventory | Planned | Link an anonymous shopper to email or Google while preserving their cart and wishlist. Verify owner access with test users. Use the Cloudinary picker and Firestore to publish a sample product, update stock and change a photo. |
| 10 · Launch | Planned for Firebase Hosting | Review a hosted test version. Rehearse a WhatsApp enquiry, manual payment confirmation, dispatch and stock update. Confirm owner sign-off, backup and recovery steps before publication. |

## Decisions required before launch

- **Catalogue** · Confirm product photography, colour names, lengths, lace details, prices and stock. Agree where each colour's photo is stored.
- **Orders** · Confirm the WhatsApp number, supported areas, fees, dispatch estimates, payment methods, return policy and final-unit allocation. Define who checks stock and payment before dispatch.
- **Data** · Test access rules and variant validation. Agree on account linking, backup and restore, the privacy notice and how long to retain customer details.

## Later options

| Phase | Scope if requested |
| --- | --- |
| 7 · Website checkout | Revisit delivery forms and an on-site order summary if the business decides to accept website orders. |
| 9 · Online payments and stored orders | Introduce trusted payment verification, shared order records and duplicate-payment checks as separate lessons. |

No on-site checkout, payment gateway or order database is required for the agreed first release.
