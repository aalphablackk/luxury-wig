# Firebase Hosting, Firestore and service limits

Use the [manual deployment guide](RELEASE.md) for live releases. Earlier exercises below use the local demo project.

## Two dashboard accounts

Follow [the manual setup and tests](ADMIN-TEST.md) for one owner and an optional second administrator. Both can edit inventory and branding. Only the owner can change or disable the order destination. The owner record continues to work without a migration.

## Single-owner setup

Use [the emulator exercise](#whatsapp-checkout-demo) for development. The steps below are for an authorised production handover. An existing owner does not need to be recreated.

1. A trusted Firebase project administrator confirms the correct client project and the business owner's email address. Create or identify the owner's email/password account in Firebase Authentication. Have the owner set a private password using the password reset flow. Verify their control of the account before granting access. Never send passwords through the repository or chat.
2. Copy the exact account UID from Authentication. In Firestore, check whether collection `access`, document `owner`, already exists. If so, stop and verify the existing owner before any change.
3. Create just that document with a string field `uid` containing the verified UID and a boolean field `active` set to true. Never put a password, API key or customer information in this record.
4. When the rules and website are configured for release, sign in at `/admin` with the designated account. Confirm that a separate customer cannot open the settings form. Check the intended recipient in a draft before sending anything.
5. To suspend access, a trusted project administrator sets `active` to false. The next protected request will be denied even from an open tab. To transfer ownership, verify the successor first, then replace the UID on this same record and activate it. Check that the previous account is denied. Changing the owner does not change the public WhatsApp number.

The storefront cannot create, edit or delete the owner record. Earlier `admins/{uid}` records grant no access. An email/password sign-in alone cannot make a customer an owner. Manager and staff invitations are deferred.

## Guest shopping

The hosted shop keeps guest items in this browser. Signing in combines them with the account once. Anonymous Authentication is only required for the emulator exercise. Use a consistent hostname and port. Run these commands in the project root after installing the tools described below.

```bat
npm ci --prefix tests/firestore --ignore-scripts
node tests/firestore/prepare.js
firebase emulators:start --only auth,firestore,hosting --project demo-bceehairluxe
```

The preparation command copies three pinned Firebase browser libraries into the ignored local folder `public/demo-sdk`. Repeat after a clean checkout. The Hosting predeploy hook copies these files for account login. Keep the dependencies installed when deploying.

1. Visit [the local catalogue](http://127.0.0.1:5000/catalogue.html?emulator=1). Save a style and add a selection to the bag. Wait for the saved notice.
2. Reload or open [the homepage](http://127.0.0.1:5000/index.html?emulator=1) in the same browser profile. Check both counts. The emulator UI shows the anonymous account and its `users/{uid}/shopping/current` record.
3. Open a separate private browser session. The new customer should start with empty lists. Private tabs in the same session can share an identity.
4. With the page open, simulate offline mode, change a selection, reconnect and reload after the saved notice. An offline page reload is outside this demo. Clearing browser data loses access to anonymous selections. Restarting the emulators without an export resets demo data. Use a fresh browser profile for a fresh demo.

For automated checks, stop the interactive emulators first. The optional browser check requires Python Playwright and Chromium. Set `CHROMIUM_PATH` only for an existing custom browser executable.

```bat
firebase emulators:exec --only auth,firestore,hosting --project demo-bceehairluxe "python tests/firestore/guest_browser.py && node tests/firestore/rules.test.js"
```

The rules allow direct owner reads and writes to one document with two lists capped at 100 entries each. They do not validate every nested value. The storefront rebuilds rows using known variant IDs and current local prices. These preferences must never authorise payments, inventory changes or admin access. Separate tabs share browser storage. Simultaneous edits use the last saved list. Cross-device merging is a later exercise.

## WhatsApp checkout demo

Use the [admin page](../public/admin.html) to set the order destination. No customer login is needed. These steps use the demo project only. From the project root, use the same Node, Java and Firebase CLI setup as the Body Wave preview below.

```bat
npm ci --prefix tests/firestore --ignore-scripts
firebase emulators:start --only auth,firestore,hosting --project demo-bceehairluxe
```

Keep that terminal open. In a second terminal run the following command once per fresh emulator session.

```bat
node tests/firestore/admin-demo.js
```

1. Open [Admin → Store settings](http://127.0.0.1:5000/admin). Sign in using the temporary details printed in your terminal. Use demo credentials only. The script creates a temporary owner and refuses to replace an existing owner, including a suspended one. Keep the generated details private. Restart a fresh disposable emulator session if you lose them.
2. Enter the business number with its country code. Confirm the destination displayed before saving. The format check cannot verify ownership or WhatsApp registration.
3. In another browser profile, visit the [catalogue](http://127.0.0.1:5000/catalogue.html?emulator=1). Choose an available item, add it to the bag and preview the order. The local product sample still works if the Body Wave document has not been seeded.
4. **Checkout on WhatsApp** checks the latest number in `settings/store` and opens the draft. Only tap Send if you intend to contact the shop. To test without leaving the page, first use **Disable checkout** in the dashboard. The shopper can still copy the draft.
5. Sign out when finished. Credentials stay out of browser storage. Reloading the admin page requires a fresh sign-in.

Only the public WhatsApp number belongs in this settings record. Only the designated active owner can read the owner record. The rules recheck the active role and checkout permission on every save. Never place the demo provisioning script or role grants in the public directory.

The WhatsApp dashboard and checkout target only https://bceehairluxe.web.app and https://bceehairluxe.firebaseapp.com. The dashboard checks the project ID in Hosting’s /__/firebase/init.json before showing login. For another shop, change storeProject in public/js/store.js and review its Hosting domains. Never paste service credentials into the website.

Before publishing, compare the live Firestore rules with firestore.rules and preserve any existing access requirements. Verify that visitors cannot write roles or settings. Apply reviewed rules before assigning real roles and releasing Hosting. Use verified email/password accounts and follow the [owner setup](#single-owner-setup). Confirm the correct destination in a guest WhatsApp draft before accepting orders. Guest checkout needs no Firebase sign-in. Test email login, password reset and Google sign-in after deployment.

## Body Wave preview

Phase 8.3 works locally. The shop uses samples until the first inventory save. No login, API key, live rule change or hosted deployment is needed. Use Node, Java and the Firebase CLI versions listed below.

From the repository root in Windows Command Prompt, install the test packages once and start both emulators. Keep this terminal open.

```bat
npm ci --prefix tests/firestore --ignore-scripts
firebase emulators:start --only firestore,hosting --project demo-bceehairluxe
```

In a second terminal at the repository root, run one command at a time. Each replaces only the local demo document. Refresh the [homepage](http://127.0.0.1:5000/?emulator=1) or [catalogue](http://127.0.0.1:5000/catalogue.html?emulator=1) after each change.

| Command | What to check on Natural black Body Wave, 16 inches |
| --- | --- |
| `node tests/firestore/seed.js published` | The notice confirms the emulator read. Expect ₦91,000 and 2 in stock. Check the order draft. |
| `node tests/firestore/seed.js private` | The read is denied. Expect local sample pricing of ₦85,000 and 5 in stock. |
| `node tests/firestore/seed.js invalid` | A different variant has negative stock. All five stay local, including the 16-inch option. |

Remove `?emulator=1` for normal browsing. Only HTTP on localhost or 127.0.0.1 with this flag reads the emulator. A reload requests one document. No background listener runs. The other seven products always stay local. The fallback is for practice only. A live shop must verify stock and prices before accepting orders.

Stop the interactive emulators with Ctrl+C before running the repeatable checks.

```bat
node tests/variants.test.js
node tests/store.test.js
firebase emulators:exec --only firestore,hosting --project demo-bceehairluxe "node tests/firestore/rules.test.js && node tests/hosting.test.js && node tests/firestore/preview.test.js"
```

## Firestore access exercise

**Phase 8.3 · 23 December 2026** · The live Rules tab showed a deny-all policy for web and mobile clients. The [candidate policy](../firestore.rules) is local to this branch. The only product read it allows is a direct request for `products/wave` when `published` is the boolean `true`. The live sample has no such field. The test adds it only to a copy in the emulator.

Run these commands from the project root in Windows Command Prompt. The emulator worked with Firebase CLI 16.0.1, Node.js 24 and Java 25. That CLI rejected Java 21. The first run may download the emulator. Leave port 8080 free.

```bat
java -version
npm ci --prefix tests/firestore --ignore-scripts
firebase emulators:exec --only firestore --project demo-bceehairluxe "node tests/firestore/rules.test.js"
```

The [test](../tests/firestore/rules.test.js) requires the demo project ID and the local emulator address. It uses Firebase's test SDK to simulate visitors and signed-in shoppers. Its packages live under `tests/firestore` and add nothing to the browser page. Look for seven PASS lines and exit code 0. See [lesson 11](STUDY.md#11-who-can-change-the-price) to interpret the results.

**Before any release** · Review every field, including stock and nested variant data, because a permitted read returns the entire document. Keep supplier costs, private notes and customer data separate. Review the live rule version before replacing any policy. Use Hosting-only deployments for website changes. A bare `firebase deploy` now also targets rules. Publishing rules and marking sample data public are separate decisions.

[Firestore access operations](https://firebase.google.com/docs/firestore/security/rules-structure) · [Document privacy](https://firebase.google.com/docs/firestore/security/rules-fields) · [Emulator tests](https://firebase.google.com/docs/firestore/security/test-rules-emulator)

## Hosting status

**Phase 8.1 · 23 December 2026** · The selected project is [bceehairluxe](https://console.firebase.google.com/project/bceehairluxe/overview). The shop name is bcee_hairluxe. [Hosting configuration](../firebase.json) and the [default project](../.firebaserc) are checked in on `feature/firebase-integration`. The owner deployed the [public sample storefront](https://bceehairluxe.web.app/). Both the emulator and the [hosted checks](QA.md) passed. Use a temporary preview channel for future reviews before updating the public site.

## First preview

Run the commands from the repository root in Windows Command Prompt. Keep your local edits. The [technical README](README.md#open-the-right-version) explains how to get this branch. You should see `firebase.json` and the `public` directory side by side. Skip `firebase init` because the configuration is already present.

```bat
git status --short -- public
firebase --version
firebase projects:list
```

Review any changes under `public` before uploading. The earlier untracked pages outside that folder stay local. If Windows cannot find the CLI, install it with `npm install -g firebase-tools` using a compatible Node.js version. This branch was tested with Node.js 24 and Firebase CLI 16.0.1. If the CLI needs authentication, run `firebase login` and repeat `firebase projects:list`. Confirm the account has access to `bceehairluxe`.

### Local emulator

This optional check serves the shop on your computer without uploading anything. Use the address printed in the terminal, then press Ctrl+C to stop it.

```bat
firebase emulators:start --only hosting --project demo-bceehairluxe
```

For the automated checks, leave port 5000 free. The demo ID explicitly selects the local test environment.

```bat
node tests/variants.test.js
firebase emulators:exec --only hosting --project demo-bceehairluxe "node tests/hosting.test.js"
```

### Hosted preview

```bat
firebase hosting:channel:deploy storefront-review --project bceehairluxe --expires 7d --no-authorized-domains
```

Anyone with the link can view this seven-day preview. This command leaves the live channel unchanged and skips syncing the preview domain to Firebase Authentication. The app still uses sample inventory and local storage. Future previews connected to a backend can use real project resources.

1. Open the printed preview URL on your phone. Check the name, the five homepage portraits and the eight catalogue styles.
2. Open All wigs, then refresh `/catalogue.html`. Save Body Wave, switch pages and check the wishlist. A new hostname starts with separate browser storage.
3. Preview Honey Straight and tick **Include photo links in the message**. The new link should use the preview hostname followed by `/images/honey.webp`. Open it on another device while the preview is active. Keep temporary links out of real enquiries.
4. Record the tested commit, device and results in the [QA record](QA.md). A hosted preview does not activate orders, shared inventory or accounts.

## Service limits

Checked against the provider pages on 22 December 2026. Recheck the project region, service plans and actual usage before launch. Actual costs depend on traffic and usage.

| Service | Published allowance or requirement | Relevance to bcee_hairluxe |
| --- | --- | --- |
| [Firebase Spark](https://firebase.google.com/docs/projects/billing/firebase-pricing-plans) | No payment information needed to start | Intended starting plan for the storefront |
| [Cloud Firestore](https://firebase.google.com/docs/firestore/quotas) | One eligible free database per project, 1 GiB of stored data, 50,000 document reads and 20,000 document writes per day | Estimate catalogue reads and saved-item updates. Eight cards on screen do not guarantee only eight reads. |
| [Cloudinary Free](https://cloudinary.com/pricing) | 25 monthly credits, up to three users on one account, no card required to start | Track image storage, transformations and delivery. Confirm the owner can use the picker on their phone. |
| [Cloud Storage for Firebase](https://firebase.google.com/docs/storage/faqs-storage-changes-announced-sept-2024) | Requires the Blaze billing plan even where usage qualifies for a no-cost allowance | The first release plans to store product photos in Cloudinary. |

## Production release · Phase 10

- Confirm the target project and reviewed Git commit. Keep the previous working release available for rollback.
- Verify the WhatsApp draft, manual fulfilment steps and account permissions in the [workflow](WORKFLOW.md). Obtain the owner's go-ahead for live publication.
- Run `firebase deploy --only hosting --project bceehairluxe` for the reviewed Hosting content. Handle database rules and backend deployments separately.
- Check the live homepage, product links, images and bag. Record the release, checks and any failures in the worklog. If a release breaks shopping, restore the previous working Hosting version and verify it.

## Firebase references

- [Get started with Hosting](https://firebase.google.com/docs/hosting/quickstart)
- [Test locally and use preview channels](https://firebase.google.com/docs/hosting/test-preview-deploy)
