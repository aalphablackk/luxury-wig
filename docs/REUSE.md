# Adapting the storefront for another shop

Start with a copy for one business. Each client needs their own products, photos and Firebase project. Check the project ID before deploying. A new display name alone does not separate client data.

## Change the shop details

Open [store.js](../public/js/store.js) and edit the first object. Both pages use it. These are public values, so never add passwords or private credentials.

| Field | What to enter | Where it appears |
| --- | --- | --- |
| `name` | The public name, including spaces and punctuation | Header, footer, page titles and WhatsApp greeting |
| [Admin → Store settings](FIREBASE.md#whatsapp-checkout-demo) | WhatsApp number in international format, stored separately in Firestore | Checkout on WhatsApp |
| `instagram`, `facebook`, `tiktok` | Full HTTPS profile URLs on the platform’s main or www domain | Footer links |

Leave unused contacts empty. A number passing the format check may still belong to the wrong person. Verify the destination on a phone before launch. A missing number leaves copying available.

Keep `shopId` unchanged when renaming an existing shop. Choose a new stable ID for another business. The bag and wishlist keys use this ID, so renaming a shop preserves saved items.

## Change what the shop sells

The template supports two choices per variant. A variant is one combination a customer can buy. The first choice narrows the second. A wig can have colour and length. A shoe can have colour and size.

For shoes, set `item` to `"shoe"`, `items` to `"shoes"`, and update the collection title, menus and guides in [store.js](../public/js/store.js). Keep the first choice as colour and change the second to the following object.

```js
second: { key: "size", label: "Size", plural: "sizes", unit: "", symbol: "" }
```

In [products.js](../public/js/products.js), a matching variant could look like this.

```js
{ id: "trainer-blue-40", colour: "Blue", size: "EU 40", price: 32000, stock: 3 }
```

The key `"size"` tells the code to read `option.size`. The same value appears in the filter, detail drawer, bag and order. Use one type per field. Numeric values sort by magnitude. Text sizes keep their catalogue order in the second menu.

1. Set `group` and `specification` to product fields such as `"category"` and `"material"`. Supply those fields on each product. Choose unique variant IDs with letters, numbers and hyphens. Each pair of choices should identify one variant per product.
2. Replace the sample inventory, collections, guide text and imagery. Keep five featured IDs for this portrait layout. Supply front and back WebP images for each featured product. Replace the initial menu photo in both HTML files. Clear the old ID mapping in `previousOptions` for a new business.
3. Customise [style.css](../public/css/style.css) and the two HTML layouts. Keep the element IDs used by JavaScript. Prices currently use Nigerian naira.
4. Run `node tests/variants.test.js` and `node tests/store.test.js` before replacing the samples. Adapt the sample-specific checks for the new catalogue. Check both pages on a phone and desktop, including long names, menu links, unavailable combinations, prices and the draft recipient.

## Follow the code

- [branding.js](../public/js/branding.js) writes the public name as text and checks contact links.
- [options.js](../public/js/options.js) finds variants, prices and images. [details.js](../public/js/details.js) connects choices to the drawer.
- [bag.js](../public/js/bag.js) saves IDs and quantities. [order.js](../public/js/order.js) rebuilds the message from current product data.

This version reads trusted local files. Editing them on a hosted shop requires redeployment. WhatsApp checkout uses the authenticated settings form in the local demo. Other branding fields remain in local files. Validate remote data and replace HTML interpolation of untrusted product fields before accepting online inventory edits.
