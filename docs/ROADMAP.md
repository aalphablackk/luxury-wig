# From the first page to the first order

[Current step](HANDOFF.md) · [Learning guide](LEARNING.md) · [Release guide](FIREBASE.md)

Each phase ends with a demonstration. A phase can take several sessions. Record what actually passed in the [worklog](WORKLOG.md).

| Phase | What we build together | How we know it works |
| --- | --- | --- |
| 1 · Foundation | Business brief, visual direction, learning plan and handoff | The next task, decisions and unknowns are clear. |
| 2 · Homepage | HTML header and navigation, then styling, hero and featured wigs | The Shop link reaches the collection. No horizontal scroll at 360px or 1280px. Review a Firebase preview with sample content. |
| 3 · Catalogue | Represent wigs as objects and render cards from an array | Add one sample object and see exactly one new card with a photograph, name and NGN price. |
| 4 · Product details | Show a selected wig, its texture, colour, lace type, length options, price and availability | Switching length changes the price and availability together. A sold-out option cannot enter the bag. |
| 5 · Discovery | Search names and filter by texture, colour and length | Mixed-case searches work, combined filters narrow results and clearing filters restores the list. |
| 6 · Bag and wishlist | Add, change quantity, remove, save favourites and restore after reload | Two lengths stay separate. Adding the same option twice respects stock. Totals update after removal. |
| 7 · Checkout rehearsal | Guest contact and delivery form, order summary and simulated confirmation | Missing fields are explained. A test destination produces a visible delivery cost and total. No money moves or personal details are retained. |
| 8 · Accounts and store management | Review Firebase Authentication. Introduce shared product storage, access rules and owner inventory tools in separate lessons | A shopper cannot change stock. An authorised owner can update a sample item and a second browser sees it. |
| 9 · Orders and payments | Decide how to accept orders. Introduce trusted order processing and payment verification in test mode | Recheck price and stock, prevent duplicate orders and test cancelled, failed, pending and verified payments. Stock changes once for a confirmed sale. |
| 10 · Launch | Replace samples with verified stock and policies, complete cross-device checks, release with Firebase Hosting | The owner approves the release, can find and fulfil an order, and knows how to restore the previous working version. |

## Decisions to make when they matter

- **Before publishing the catalogue** — Confirm the brand name, available styles, product photos, measurements and pricing. Agree which options carry separate stock.
- **Before checkout** — Define delivery areas in Nigeria, fees, dispatch times, returns and the support channel. Never silently treat an unsupported location as free delivery.
- **Before accepting money** — Select the payment provider and shared order storage. Agree who may see customer details, how long to keep them and how to handle refunds and failed deliveries.
- **Before launch** — Confirm the production Firebase project, domain, budget, recovery plan and final business approval.

A customer account is optional for the proposed guest checkout. The owner needs separate, enforced permissions. These are design proposals to review before implementation.
