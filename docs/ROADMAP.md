# What to improve next

[Contributor guide](../AGENTS.md) · [Live checks](QA.md#live-shop-check) · [Shop operations](HANDOFF.md) · [Manual release](RELEASE.md) · [Reuse for another client](REUSE.md)

**Version 1 is live.** Customers choose a wig and send a WhatsApp enquiry. Staff confirm the price, availability, payment and delivery, then update stock manually. The site does not store paid orders. Keep guest checkout working while improving the shop.

**Start here.** The owner can check the second admin and recovery file now. The first suggested code change is the WhatsApp return message. The [original phase plan](https://github.com/aalphablackk/luxury-wig/blob/07093096149e9bf9cb31778172f11f6c05a363c0/docs/ROADMAP.md) records how the project was taught. Its pending labels describe an earlier stage.

## Decisions required before launch

These are outstanding confirmations for trading and handover. The site is already hosted. Record the result and date in [QA](QA.md) without including customer information or credentials.

| Priority and person | Action | Evidence of completion |
| --- | --- | --- |
| 1 · Owner and second admin | Follow [role setup](RELEASE.md#add-the-second-administrator). Use a separate browser profile for the second login. | The editor can open stock, draft and branding controls. The destination is read-only and backup controls are absent. A normal customer cannot enter. If the owner chooses one operator, record that decision. |
| 2 · Owner | [Preview the downloaded backup](BACKUPS.md). Stop at preview. Keep a private second copy and preserve original photos separately. | The file opens, expected lists and destination match, and the owner knows where the copies are. A reminder date alone cannot prove the file is usable. |
| 3 · Shop manager | Check every published variant, image, price and quantity against real stock. Confirm delivery areas, charges, dispatch time, returns and who handles the final unit. | A second person can quote an order and explain when to update stock. Drafts and unwanted samples are absent from the public shop. |
| 4 · Owner | Review **Storefront → Contact & social links**. No social icons were visible in the live check. | Each intended icon opens the correct account from both pages. Blank links stay hidden. Record if no social links are wanted. |
| 5 · Tester | Use a physical phone to try a guest bag, photo sharing and return from WhatsApp. Use a designated test account for Google sign-in and password reset. | Record device, browser, recipient match, draft contents, cancellation, reset email delivery and whether saved choices survive sign-in. Stop before sending an order. |

## Suggested engineering work

### 1. Clear the stale WhatsApp status on return

**Observed on the live site.** After opening WhatsApp from a guest bag and pressing Back, the preview still said “Opening WhatsApp…”. The bag was intact. This can leave customers wondering whether to retry.

- Reproduce from [the catalogue](https://bceehairluxe.web.app/catalogue.html) with an available variant. In automated tests intercept the external navigation. Follow the status text in [order.js](../public/js/order.js) and the [guest browser test](../tests/firestore/guest_browser.py).
- On return, show a neutral prompt to review the draft. Never infer that a message was sent. Preserve the bag, quantities and photo-link selection. Avoid duplicate listeners when the drawer is reopened.
- **Done when** browser Back and a second checkout work from both a single product and a bag. A new click must still recheck the number and inventory. Verify cancellation and unavailable checkout as well. Run `npm run test:accounts` and check a physical phone.

### 2. Measure mobile performance and accessibility

**Evidence needed.** A successful screen-size check does not measure load speed, keyboard access or screen-reader usability.

- Measure the home and catalogue pages with the same mobile settings over three runs. Record median load metrics, image transfer size, browser and date. Check [image rendering](../public/js/photos.js) and [page styles](../public/css/) before deciding what to optimise.
- Navigate search, variant selection, bag, confirmation and checkout by keyboard. Verify focus returns to the trigger after dismissal and status changes are announced. Check narrow screens and zoom.
- **Done when** the baseline is documented, each reproducible failure has a test or repeatable procedure, and any fix has a before-and-after comparison. Run `npm run test:layout`.

### 3. Make the next client setup easier to verify

**Reuse exercise.** Follow [REUSE.md](REUSE.md) on an isolated copy. Try shoes with size and colour using temporary data. Keep a new project and shop ID separate from Bcee.

- Check the [store configuration](../public/js/store.js), [environment selection](../public/js/settings.js), static titles, canonical URLs, social previews, favicon, product labels, currency, order greeting and backup identity.
- **Done when** a fresh visitor sees only the new business, old bags and backups cannot cross stores, and a missing destination prevents direct checkout. Add repeatable assertions to [store tests](../tests/store.test.js). Run `npm run test:ci`.

## Later options

Discuss these only when there is a business need. They are outside the current release.

| Need | First decision | Minimum evidence before release |
| --- | --- | --- |
| Order history or online payment | Decide who owns orders, how long to retain data and which provider to use. | Server verifies prices and payment. Repeated notifications cannot deduct stock twice. Test cancellations and refunds in a sandbox. |
| Scheduled backups | Agree storage location, cost, retention and recovery access. | A scheduled copy can be restored in isolation and a failed job alerts the owner. |
| Automatic deployment | The owner currently prefers manual releases. Revisit only on request. | Only approved, tested changes can publish. Document rollback and keep role management separate. |

## How to record progress

Use one row per check. Replace the example placeholders. Keep production results separate from local or simulated results.

| Date and revision | Environment | Task and expected result | Actual result and evidence | Next action and owner |
| --- | --- | --- | --- | --- |
| YYYY-MM-DD · commit or release | Local, emulator or live | What should happen | Pass, fail or unverified, with a safe link | Specific next step or closed |

When a task is complete, move the evidence to [QA](QA.md), update the relevant operating guide and remove the open item here. Keep learning examples in [STUDY.md](STUDY.md).
