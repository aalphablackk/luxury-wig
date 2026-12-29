# bcee_hairluxe · Operations handover

[Store](https://bceehairluxe.web.app/) · [Dashboard](https://bceehairluxe.web.app/admin) · [Firebase project](https://console.firebase.google.com/project/bceehairluxe/overview) · [Release checks](https://github.com/aalphablackk/luxury-wig/actions/workflows/test.yml)

The release branch is `main`. [PR #1](https://github.com/aalphablackk/luxury-wig/pull/1) introduced the working shop. The [post-merge checks](https://github.com/aalphablackk/luxury-wig/actions/runs/52555171700) passed. Use the Hosting release history to confirm what is live. GitHub test results alone do not establish deployment.

See the [live verification record](QA.md#live-shop-check) for the December 2026 checks and [remaining tasks](ROADMAP.md) for the next handover.

## Daily operations

1. Sign in at `/admin` using the assigned email and password. The dashboard session expires after 55 minutes and requires sign-in after reloading.
2. Under Inventory, save new products as drafts until the photos, prices, colours, lengths and stock are correct. The first inventory save can import the bundled samples. Review them before accepting orders. Up to five products can be featured.
3. Use [Cloudinary Media Library](ADMIN-TEST.md#cloudinary-product-photos) or paste an original Cloudinary image URL. Select a front image before a back image. A variant can have its own front photo. Removing an image link does not delete the source file.
4. Edit the business name, accent, logo, announcement, policies and social URLs in the storefront settings. Blank social URLs hide their icons. Update the [static sharing preview](REUSE.md#social-icons-and-sharing-previews) separately when rebranding.
5. Use the country code for the WhatsApp number. Verify the recipient in a guest session before taking orders. Disabling checkout removes the destination while customers can still copy their drafts.
6. Check stock and price with the customer, agree delivery and verify payment. Reduce stock manually after confirming the sale. The WhatsApp message can be edited and does not reserve items.

If a save is unconfirmed or another dashboard changed the stock, reload, sign in and compare the current record before retrying. Never overwrite another person's changes without reviewing them.

## Account access

In the production [Authentication users list](https://console.firebase.google.com/project/bceehairluxe/authentication/users), verify the person's email and copy the UID for their email/password account. Local emulator UIDs have no effect here. A Firebase project administrator manages these documents in the default Firestore database.

| Document | Fields | Scope |
| --- | --- | --- |
| `access/owner` | `uid` string and `active` boolean | Inventory, drafts, branding and checkout |
| `access/admin` | A different `uid` string and `active` boolean | Products, drafts, media and branding. Checkout is read-only |

Set `active` to true to enable a seat. Only the owner can change or disable the WhatsApp destination. The rules ignore the former `canManageCheckout` flag. See [manual setup](RELEASE.md#add-the-second-administrator). Never replace the owner when adding a second administrator. No project IAM access is needed for a shop admin. Neither dashboard role can create other roles. Test the second login in a private window and confirm a normal customer cannot enter.

To revoke access, set the relevant `active` field to false. Reload any open dashboards. If checkout may have changed, verify the destination immediately. Disable compromised accounts in Authentication. Keep UIDs, passwords and customer records out of Git.

New passwords require at least six characters including uppercase, lowercase, a digit and a symbol. Use a long unique password for each administrator. Customer accounts are optional. Google sign-in alone does not grant dashboard access.

## Data and recovery

The owner should use [Backup & restore](BACKUPS.md) every week and before bulk changes. Verify the download and keep it outside the repository. Restoration requires the current owner password and a verified pre-restore copy. The reminder is local to each browser.

| Location | Contents |
| --- | --- |
| `inventory/published` and `inventory/drafts` | Published and private draft lists editable by either dashboard role. Both are saved together with version checks. |
| `settings/branding` and `settings/store` | Public business details and WhatsApp destination |
| `users/{uid}/shopping/current` and `users/{uid}/imports` | Private saved selections and import receipts |
| Firebase Authentication and Cloudinary | User identities and source media respectively |

The editor allows 100 products total and up to 30 variants per product. Firestore rules also limit the size of each list. Before bulk edits, keep a private dated copy of the affected inventory and settings and preserve original media. Practise with demo files in the emulator. Production files are project-specific. No scheduled data backup is configured. A Hosting rollback restores website files only.

## Releases

Follow the [release instructions](RELEASE.md). Review the [test commands](../README.md#automated-tests) before merging. Emulator tests use disposable accounts. Google sign-in and the Cloudinary picker are simulated in CI. Actual provider login, delivery of reset emails and the final WhatsApp recipient need a live account or device to verify.

If a release breaks the shop, roll back to the last known good version in Firebase Hosting and revert the offending change on GitHub before the next release. Review rules separately. A code rollback does not recover Firestore data, authentication records or deleted media.
