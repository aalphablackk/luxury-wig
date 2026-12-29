# Adapting the shop for another business

## Everyday changes

Sign in at `/admin` as the owner or second administrator. Edit the name, logo, accent, announcement, featured heading, contacts, socials, delivery information and policies. Leave unused links blank. Use Inventory to set product photos, descriptions, options, prices, stock and visibility. A saved draft stays private. Preview the shop in a separate guest window.

Save the checkout number in international format, including the country code. Confirm the recipient on a phone before taking orders. Only the owner can change or disable checkout. Customers can order as guests. The WhatsApp message is editable and reserves no stock. Verify price, availability and payment before fulfilment.

## Set up a separate shop

Replace [favicon.svg](../public/favicon.svg) with the new brand icon. The storefront, catalogue and dashboard share this file.

1. Copy the repository. Give the new business its own Firebase project, Authentication users, Firestore database, Hosting site and Cloudinary account. Do not copy user records, role documents, local emulator exports or private credentials.
2. Set the default project in `.firebaserc` and the matching `storeProject` in [store.js](../public/js/store.js). The app accepts the project's two default HTTPS Hosting domains. Review the explicit allowlist in [settings.js](../public/js/settings.js) before using a custom domain. Keep the local demo project separate.
3. In the same store file, set the fallback name and social links, a new stable `shopId`, `shopLocale` and `currencySymbol`. Keep the ID when renaming an existing shop so saved bags keep working. The current price editor uses positive whole units.
4. Enable Email/Password and Google. Select linking for accounts with the same email. In Authentication settings require at least six characters with uppercase, lowercase, numeric and special characters. Leave forced upgrades off to preserve existing logins. A future change to password policy should also update [validation.js](../public/js/validation.js) and its tests. Firebase enforces registration uniqueness. The form trims and lowercases addresses without stripping dots or plus tags.
5. Deploy the rules and Hosting to the new project. Create the owner in Authentication and set `access/owner` in Firestore with the exact new UID in `uid` and boolean `active` set to true. Optionally set `access/admin` for a different UID, with `active` set to true for a trusted product and branding editor. Customers cannot write either document.
6. Configure public information, stock and checkout in the dashboard. Follow the [photo setup](ADMIN-TEST.md#cloudinary-product-photos). Never include the Cloudinary API secret in browser files.

## Change product types before adding stock

Set `catalogue.useSamples` to false in [store.js](../public/js/store.js) for a fresh catalogue with Cloudinary photos. Leaving it true offers the bundled photos and imports sample stock on the first inventory save. Changing the flag does not migrate existing records. Keep a backup and migrate any references to built-in photos before disabling them on an existing shop.

The editor, filters, details, saved items and orders share two choices per variant. For shoes, use the following fields in the catalogue object.

```js
item: "shoe",
items: "shoes",
collection: "Everyday shoes",
useSamples: false,
group: "category",
groupLabel: "Category",
specification: "material",
specificationLabel: "Material",
first: { key: "finish", label: "Finish", plural: "finishes" },
second: { key: "size", label: "Size", plural: "sizes", numeric: false, unit: "", symbol: "" },
```

A variant could have finish Blue and size EU 40. For whole-number sizes set `numeric: true` and a positive integer `max`. Keep field keys distinct from built-in fields such as name, price and stock. Changing keys after launch requires migrating stored inventory. Each product needs a unique pair of choices per variant. This small-shop layout accepts up to 100 products, 30 variants each and five featured products. The Firestore document size limit still applies.

Update collections, guide copy and the guide banner image. Empty arrays for collections and an empty object for guides hide those sections. Replace sample assets and review page copy before launch. Keep the HTML IDs used by the scripts.

## Social icons and sharing previews

In the dashboard, save a full HTTPS profile URL for Instagram, TikTok or Facebook. Clear a field to hide its icon. Both pages use the icons in `public/icons` and the current accent colour.

When preparing a new brand, replace `public/images/collection.jpg` with a 1200 × 630 JPEG. Run `node scripts/metadata.js` to refresh the public HTML from the fallback name, project and catalogue in `public/js/store.js`. Hosting runs the same step before deployment. The main page and catalogue have different titles and canonical addresses. For a custom domain, also update the origin in the script. Admin edits update the rendered shop. Crawlers that skip JavaScript see the last deployed metadata, so update the fallback name and redeploy when renaming a shop.

## Verify before launch

Run the validation, hosting configuration, store and variant tests with Node. Update sample-specific fixtures for the new store. Use the local emulators for access and account tests. Check mobile and desktop, visitor and owner views, duplicate signup, invalid passwords, photo selection, unavailable stock, cart clearing and the WhatsApp recipient. Test real Google and Cloudinary sign-in on the intended domain.
