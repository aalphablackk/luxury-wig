# Back up and restore the shop

Use [the dashboard](https://bceehairluxe.web.app/admin) on a trusted device. Sign in with the owner email and password. The **Backup & restore** section appears below the storefront editor. The second administrator can edit stock and branding but has no backup controls or checkout permission.

## Save a weekly copy

1. Save any pending dashboard edits. Ask other editors to finish their changes before a major update.
2. Click **Download backup**. The dashboard reads the saved Firestore records and requests one dated JSON download.
3. Confirm the file is present in Downloads. To check it, open **Restore from a backup**, select the file and click **Preview backup**. Previewing makes no changes. Check the store name, counts, products and WhatsApp destination.
4. Keep the file private. Store an additional copy in a restricted folder on another device or in private storage. Keep the last four weekly copies and a copy before each bulk edit. Never put a backup in the website folder, a public drive, a Git commit or a support message.

The reminder checks the last download request on this browser when the owner signs in. It appears on first use and after seven days. Browser storage holds the date, not the backup. Clearing browser data resets the reminder. There is no scheduled job, email reminder or automatic cloud upload. Confirm that the download completed even if the reminder resets.

## If the download stalls

The dashboard allows 25 seconds for the first read and 45 seconds for one retry on a timeout or temporary connection failure. Leave the tab open. If both attempts fail, check your connection and click **Download backup** again. If access is denied, sign in again as the owner. A failed read leaves the reminder unchanged. Restore writes are never retried automatically.

## Contents and limits

| Included | Excluded |
| --- | --- |
| Published and draft inventory, variants, prices and stock | Customer bags, wishlists, accounts and passwords |
| Product photo links and bundled image references | Original media and Cloudinary credentials |
| Branding, policies, business contacts and social links | Owner and admin assignments |
| WhatsApp checkout destination or disabled state | Firestore rules, source code and Hosting history |

This is a plain-text business-data export. It is not a full database archive. Keep original photos separately. Missing inventory or branding records use the effective shop defaults, including any enabled bundled products. A restore writes those values as explicit records. No settings or accounts are copied from a different project. The file must match the shop ID, Firebase project, supported format, current catalogue fields and available bundled photo IDs. The dashboard accepts JSON files up to 3 MB.

Only use files you trust. Validation checks structure and values. It does not prove who produced a file. Check the full preview, especially links, contact information and the WhatsApp number. Restoring an old file can redirect orders to a previous number, re-enable a disabled destination or change published stock.

## Restore when needed

1. Save pending work, pause other editors and sign in as the owner. Choose a known-good file under **Restore from a backup**. Click **Preview backup**. Review the date, product counts, full details and current and proposed checkout destinations.
2. Click **Save current shop before restoring**. The dashboard automatically generates a dated **before-restore** copy of the saved data observed during preview. Keep it. Select that newly downloaded safety file in the verification field. A different file will be rejected.
3. Enter your current owner password and click **Restore backup**. Firebase verifies the owner again. Review the confirmation and select **Restore shop** within five minutes or cancel.
4. The dashboard submits a single commit for published inventory, drafts, branding and checkout. If any record changed after preview, the commit is rejected. Start a fresh preview to review the new state. If you see an unconfirmed result after a network error, reload and inspect the current data before retrying.
5. A confirmed restore signs you out. Sign in again and check both inventory lists and business settings. Open the storefront in a private window and confirm stock, photos and the WhatsApp recipient without sending a message.
6. To undo the restore, repeat these steps with the **before-restore** copy as the source. Keep both files until the result is verified.

If the current records cannot be read or validated, the dashboard stops before overwriting anything. Preserve the last good file and have the Firebase project administrator inspect the affected documents. Dashboard restoration requires a functioning owner account. Recover a lost account or role separately.

## Test safely

Use the [Windows setup instructions](RELEASE.md#local-testing), then run this command from the repository root with other emulators stopped.

```bat
npm run test:backups
```

The test creates disposable roles and temporary files in the demo project. It exercises export, invalid files, password checks, cancellation, conflicting edits, restoration and rollback. Production backups cannot be restored into the emulator through this interface.
