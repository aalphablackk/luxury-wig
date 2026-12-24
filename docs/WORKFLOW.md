# bcee_hairluxe · Version 1 workflow

[Product overview](../README.md) · [Roadmap](ROADMAP.md) · [Technical README](README.md) · [Launch checks](QA.md#planned-release-checks)

**Current preview** · Both pages use the same eight sample styles and twelve variants. The shopper can save exact choices and prepare a photo enquiry locally. The live shop number, account linking, admin access and shared stock are pending. The services below describe the planned release.

## Services

| Service | Responsibility |
| --- | --- |
| Firebase Hosting | Serve the home and catalogue pages |
| Firebase Authentication | Identify guests, registered shoppers and staff |
| Cloud Firestore | Store products, stock, saved items and the admin list |
| Cloudinary | Store product photos and supply images to the storefront |
| WhatsApp | Handle all version 1 enquiries and orders |

The [service limits](FIREBASE.md#service-limits) explain the planned use of Spark and Cloudinary Free.

## Products and variants

A **product** is a style such as Body Wave. A **variant** is a specific combination the customer can buy. Each combination has a stable ID. A change in price or stock leaves that ID intact. Cap size and density also belong in the combination when they affect price or availability.

The [sample data](../public/js/products.js) keeps the style name, texture and lace type together. Its `variants` array stores one record per combination. These two entries have the same length and different prices.

```js
const examples = [
  { id: "wave-black-18", length: 18, colour: "Natural black", price: 105000, stock: 3 },
  { id: "wave-chestnut-18", length: 18, colour: "Chestnut brown", price: 115000, stock: 2, image: "wave-chestnut" }
];
```

The catalogue shows one card per style. Colour and length must match the same variant. Cards use the lowest available matching price, with “From” when available prices vary. A single matching variant opens preselected. Otherwise the shopper chooses a length. Changing colour resets the length and quantity. Sold-out choices remain visible.

The image name defaults to the style ID. A colour can override it using `image`. Natural black uses `wave.webp` and `wave-back.webp`. Chestnut brown uses `wave-chestnut.webp` and hides the back control because only one view is available. These generated portraits illustrate colour and are reused across lengths. See [all five example options](HANDOFF.md#resume-here).

## Guest and shopper accounts

Browsing requires no registration. In the [emulator preview](FIREBASE.md#guest-shopping), Firebase gives a guest an anonymous user ID for their bag and wishlist. The local preview offers optional registration and sign-in.

| Situation | Expected behaviour |
| --- | --- |
| Guest creates a new account | Link the guest to the new email credential with `linkWithCredential` or to Google with `linkWithPopup`. Keep the same user ID and saved items. |
| Credentials belong to an existing account | Retain the guest selections before changing accounts. Authenticate the shopper into the existing account, then merge by variant ID. Recheck quantities against stock. Keep the guest copy until saving succeeds. |
| Sign-in is cancelled or a merge fails | Preserve the guest selections for retry. A retry must avoid adding the same quantities twice. |

The bag stores a variant ID and quantity per row. A wishlist can save a look before the shopper chooses a length. Each card saves its matching option IDs together. Saving an exact option replaces a broader bookmark containing it. Other saved colours and lengths remain separate. On reload, retrieve current prices and stock. Show changes or unavailable items before the shopper proceeds. The preview maps earlier style IDs to their original choices. An old `wave` becomes `wave-black-20` and stays visible as sold out. Reduce or remove unavailable rows before previewing a bag. Unknown IDs are skipped.

See [Firebase account linking](https://firebase.google.com/docs/auth/web/account-linking). The emulator tests cover merging, replay protection and a reset request. Live provider and email checks remain open.

## Admin and photography

**Dashboard access** · A trusted project administrator assigns [one owner and an optional second administrator](ADMIN-TEST.md). The second administrator can edit the destination only when explicitly permitted. Product editing and photography below are planned.

The admin uploads photos in the Cloudinary dashboard first. The website's **Choose photo** control opens the [Media Library widget](https://cloudinary.com/documentation/media_library_widget) to select an existing asset. Cloudinary may require its own sign-in. The storefront needs no public upload preset for this flow.

```mermaid
sequenceDiagram
    actor Admin
    participant Page as Admin page
    participant Auth as Firebase Auth
    participant Media as Cloudinary
    participant DB as Firestore
    Admin->>Page: Sign in
    Page->>Auth: Authenticate
    Auth-->>Page: User ID
    Admin->>Page: Choose photo
    Page->>Media: Open Media Library
    Admin->>Media: Select an uploaded image
    Media-->>Page: Image URL
    Admin->>Page: Enter product details and options
    Page->>DB: Save product
    DB->>DB: Check admin membership
    alt Authorised
        DB-->>Page: Saved
    else Unauthorised
        DB-->>Page: Permission denied
    end
```

After a successful save, a second device should see the product from Firestore and load the correct photo from Cloudinary. Admins can later change variants and photos. Agree on a maximum image width and file size before uploading real stock. Load off-screen images only as needed to limit mobile data use.

## WhatsApp ordering

1. The shopper chooses an available variant and a valid quantity. Both **Add to bag** and **Preview WhatsApp order** stay disabled for unavailable or incomplete choices. The bag also checks units already added.
2. The shopper previews one selection or the whole bag. Each line has the style, colour, length, quantity, unit price and line total. Photo links are optional and appear once per distinct photo at the end. The preview shows a thumbnail per row and a subtotal before delivery. Opening it sends nothing and reserves no stock. Checkout checks the latest admin-saved number, then opens WhatsApp for the shopper to send the message.
3. The business checks the current price and stock independently of the editable message. It confirms the delivery area, fee and total before requesting payment. An unsupported destination needs a separate response.
4. The shopper pays by an agreed method. The business checks its account for receipt of funds before dispatch. A screenshot alone is insufficient.
5. The business dispatches the order and the admin updates the stock. Returns and refunds follow the written policy in chat.

**Sharing photos** · The preview has **View photo** and **Save photo** for each selection. The default caption is link-free. Select **Include photo links in the message** to include links from the current shop address. A local preview link only works on the device running Live Server. Generate a new draft on the hosted site before sharing with customers. File sharing is a separate action. On supported devices, the user chooses the destination through the share menu. The share menu receives the photos and a short caption without URLs. Otherwise save each photo and attach it manually with the copied message. The direct link stays hidden while the business number is blank. See [configuration and limitations](README.md#photos-and-whatsapp).

**Link format** · Use `https://wa.me/<number>?text=<encoded-message>`. For a Nigerian mobile number, replace the initial local zero with `234`. Use digits only and URL-encode the message. See [WhatsApp click to chat](https://faq.whatsapp.com/5913398998672934). Use only the owner-confirmed number for live orders.

**Last item** · The proposed policy gives the last unit to the first verified payment. The owner must confirm this policy and decide how to alert other buyers before they pay, especially while the website still shows stock.

Version 1 has no website checkout or order database. Keep customer chats and any manual fulfilment list private. Agree on a retention period and collect only information needed for delivery.

## Firestore rules for review

The [tested candidate](../firestore.rules) enables one direct read of `products/wave` when the stored `published` field is boolean true. The separate public settings document allows direct reads and writes by the owner or a delegated administrator. Each account can read only its own active grant. Collection queries and product writes remain denied. A private product stays private by default. This is a limited integration exercise. The public store still reads local sample data.

Before the full catalogue, replace the fixed path with a publication policy for multiple products and test a query constrained to published products. Keep all private fields in separate documents. For the admin form, require a verified owner grant and validate the allowed fields, variant IDs, images, prices and stock. Test account revocation. Customers must never be able to assign roles. The local guest rules permit a shopper to access only their own shopping document. Review nested data validation before production.

See the [local checks](FIREBASE.md#firestore-access-exercise) and [Firestore field controls](https://firebase.google.com/docs/firestore/security/rules-fields).

## Account and data safeguards

- Keep Cloudinary's API secret out of browser code, Firestore, GitHub and public documentation. Revoke and replace it if exposed.
- Give the owner a separate Cloudinary login. Enable two-step verification on Google, GitHub and Cloudinary.
- Keep shared customer data out of local practice examples and repository history.

## Decisions still open

The [roadmap](ROADMAP.md#decisions-required-before-launch) tracks business information, photo limits, stock allocation, data validation, permissions, privacy and recovery. The [release checks](QA.md#planned-release-checks) remain pending.
