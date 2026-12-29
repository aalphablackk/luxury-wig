# Working on Bcee Hairluxe

Start with the [improvement roadmap](docs/ROADMAP.md). It separates owner decisions, checks that need a real device and code changes. Work on the requested task only. A roadmap entry is a suggestion, not approval to change production.

## Before editing

1. Run `git status --short --branch` and identify the starting commit. Preserve existing edits. For new work, branch from current `main` and keep unrelated changes separate.
2. Read the [latest live check](docs/QA.md#live-shop-check), [operating guide](docs/HANDOFF.md) and the files for your task below. Dated lessons may describe old permissions or sample stock. Check current code, [rules](firestore.rules) and tests before drawing conclusions.
3. Describe the behaviour you expect, reproduce the problem safely and choose a test that would catch it. Use the [setup commands](docs/README.md#automated-tests) once per checkout. Static previews use samples. Run Firebase tests only against `demo-bceehairluxe`.

## Find the change

Paths below are relative to [public/js](public/js/). The HTML pages load plain scripts in order. Check the script tags on every affected page when moving shared code.

| Task | Read first | Run from repository root |
| --- | --- | --- |
| Homepage, navigation, catalogue filtering | `index.js`, `navigation.js`, `catalogue.js`, `shop.js`, `options.js`, [styles](public/css/) | `npm test` and `npm run test:layout` |
| Variant selection, bag, wishlist, WhatsApp | `details.js`, `bag.js`, `order.js`, `inventory.js`, `settings.js` | `npm test` and `npm run test:accounts` |
| Account linking and saved lists | `accounts.js`, `guest.js`, `validation.js`, [rules](firestore.rules) | `npm run test:accounts` and `npm run test:firebase` |
| Permissions, branding and stock | `admin.js`, `profile.js`, `branding.js`, `stock-editor.js`, [rules](firestore.rules) | `npm run test:firebase` and `npm run test:accounts` |
| Photo selection and display | `photo-editor.js`, `photos.js`, `options.js` | `npm run test:photos` |
| Backup and recovery | `backup.js`, `backup-data.js`, [recovery procedure](docs/BACKUPS.md) | `npm run test:backups` |
| A new client shop | `store.js`, `settings.js`, [reuse checklist](docs/REUSE.md) | `npm run test:ci` plus an isolated second-shop review |

## Behaviour to preserve

- Keep the code readable with descriptive names, small functions and shared logic. Extend the existing HTML, CSS and JavaScript unless the task calls for a larger change. Avoid hard-coded brand names, currency, product choices and checkout numbers in new UI logic.
- Preserve stable product and variant IDs across edits. Colour and length must match the same variant. Check quantities already in the bag. Recheck the published inventory version and saved recipient before opening WhatsApp. A guest can prepare a draft without signing in. Opening a draft never reserves stock or confirms payment.
- Both dashboard roles can manage products and branding. Only the owner can change checkout and use the dashboard backup controls. Enforce data permissions in Firestore rules. Hiding a control alone is insufficient. Keep role assignment outside the shop.
- Check [backup compatibility](docs/BACKUPS.md) when changing stored fields. Preserve the safety copy, owner verification and version checks. Never automatically retry a restore write after an uncertain response.
- Keep secrets, private backups, personal data and emulator exports out of Git and Hosting. Use disposable fixtures. Do not send a live message, restore production, change roles or deploy as part of a routine test.

## Finish and hand over

Run `git diff --check` and the relevant suites. For behaviour changes, run `npm run test:ci` before release. For documentation, verify paths, links and commands. Update [QA](docs/QA.md) with evidence and [the roadmap](docs/ROADMAP.md) with remaining work. Link the branch or PR and explain what changed, what passed, what remains unverified and whether deployment is needed. Report skipped or failed tests honestly.

[GitHub Actions](.github/workflows/test.yml) tests changes. Merging and [manual Firebase deployment](docs/RELEASE.md) are separate decisions. Documentation outside `public/` requires no Hosting release.
