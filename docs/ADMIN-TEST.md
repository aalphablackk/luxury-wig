# Test the shop with two administrators

Use the local Firebase emulators for this exercise. They are separate from the live shop. Use two different test emails and disposable passwords. Do not share passwords or paste them into chat.

## Start the test shop

From the project folder on the Firebase branch, run the following commands. The project has been tested with Node 24, Java 25 and Firebase CLI 16.0.1.

```bat
git switch feature/firebase-integration
git pull --ff-only origin feature/firebase-integration
npm ci --prefix tests/firestore --ignore-scripts
node tests/firestore/prepare.js
firebase emulators:start --only auth,firestore,hosting --project demo-bceehairluxe
```

Leave this terminal running. If the command prints different ports, use its addresses. Start a fresh demo session for this exercise. Stopping the emulators without an export discards the test accounts and data.

## Create both accounts manually

1. Open the [Emulator Suite](http://127.0.0.1:4000/). In Authentication, add two users with email and password. Copy each user ID (UID). Use two separate accounts.
2. Open Firestore in the same Emulator Suite. Create the collection `access`. Add these two documents. Use the exact document IDs below in place of automatically generated IDs. If a document already exists, check its owner before editing it.

| Document ID | Field | Type | Value |
| --- | --- | --- | --- |
| `owner` | `uid` | string | First person's UID |
| `owner` | `active` | boolean | true |
| `admin` | `uid` | string | Second person's UID |
| `admin` | `active` | boolean | true |
| `admin` | `canManageCheckout` | boolean | true to allow edits, false for view only |

3. Open [Store settings](http://127.0.0.1:5000/admin) with the first login. Set the confirmed WhatsApp destination. Check the country code and confirm the number.
4. Use a private window to sign in with the second account. Check the role shown. With permission enabled, save a different test destination. With permission disabled, the form is read-only. Sign in again after changing permissions to refresh the controls.
5. Open [the catalogue](http://127.0.0.1:5000/catalogue.html?emulator=1). Choose Sleek Bob, add it to the bag and preview the message as a guest. Checkout opens the current destination. Do not send a test message to an unintended recipient.
6. Set `active` to false on `access/admin`. A previously open session should fail on its next save. The owner remains active. The saved WhatsApp destination stays unchanged until an authorised person changes it.

Only a trusted Firebase project administrator assigns these records. Neither dashboard user can grant a role. No Firebase Console access is needed for someone who only uses the dashboard. These permissions apply to the current WhatsApp settings screen. Inventory editing is a later phase.

## Alternative using generated accounts

Skip manual account creation if you use these commands. From a second terminal in the project root, create the two local accounts once.

```bat
node tests/firestore/admin-demo.js owner
node tests/firestore/admin-demo.js admin --checkout
```

Omit `--checkout` for a view-only second administrator. Each command prints temporary login details and refuses to replace an existing record. The helper is restricted to local emulators.

## Production boundary

No emulator account carries over to production. Publishing to the configured Firebase Hosting domains activates the real dashboard and checkout. Review [the release setup](FIREBASE.md#single-owner-setup) before using real identities or deploying rules. Anyone who can change the checkout number can redirect customer orders.

## Owner editor and WhatsApp checks

Deploy the updated rules and Hosting together. Leave existing owner and admin records in place. Sign in at /admin. Sessions stay in the dashboard tab and expire after 55 minutes. Reloading requires another sign-in.

- Expand View stock to check the current bundled catalogue. Counts describe styles with at least one in-stock variant. WhatsApp drafts do not reserve stock.
- Change the WhatsApp number. Cancel first and verify that the current destination stays unchanged. Repeat, choose Save number, then Done. Confirm that a guest draft opens the new recipient without sending. Disabling checkout should leave preview and copy available.
- As owner, publish the business name, an HTTPS logo URL, accent colour, featured heading, announcement, contact information, social URLs and policies. Use public details only. Blank optional fields hide their content or restore defaults. Reload both shop pages and check the footer, title, logo and order greeting.
- View shop opens a separate tab. An open dashboard tab never grants a storefront shortcut. Sign in on the shop with an active owner or admin account to see it. Check that it disappears on logout or revocation. The shortcut never shares credentials and requires a fresh login when opened. Firestore enforces every protected write.
- Confirm the second admin cannot edit branding even when checkout access is enabled. Test invalid social links, missing logo images and long names on mobile.

## Cloudinary product photos

1. Sign in as the store owner at /admin and open Inventory. Edit a product or choose Add product.
2. Enter the cloud name from your Cloudinary product environment. The browser remembers this public name when you open the picker. Never enter an API secret, password or API key in this field.
3. Choose Upload or choose next to the front photo. Sign in through Cloudinary if asked. Upload a new public photo or select one from your Media Library and choose Use photo. Repeat for an optional back photo. The picker uses Cloudinary authentication. It needs no unsigned preset.
4. If the widget is unavailable, paste the original HTTPS image URL from Cloudinary. Use the standard res.cloudinary.com delivery URL with an image extension and simple file names. Wait for the Ready preview. The shop requests a WebP copy limited to 1200 by 1600 pixels with automatic quality. Check transformation permissions if it does not appear.
5. An option photo replaces the front view for that colour and length. To reuse the same image across lengths, select it for each matching option. The shop hides the generic back view for options with their own photo. Remove the override to use the main photos again.
6. Save the product. Keep Published unchecked for a draft. Uploading to Cloudinary happens before the inventory save. Cancelling the edit or removing a photo from the shop leaves the Cloudinary asset in place. Public image URLs are accessible to anyone with the link even when the product is a draft.
7. Refresh the shop. Check the gallery, colour selection, bag and WhatsApp photo links before sending any messages. If the device is shared, sign out of Cloudinary separately.

The emulator test in tests/firestore/photos_browser.py uses simulated Cloudinary responses. Run it on a fresh demo project with the Auth, Firestore and Hosting emulators. A real account upload still needs a signed-in Cloudinary session.
