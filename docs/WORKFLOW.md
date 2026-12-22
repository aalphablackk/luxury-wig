# Luxury · Version 1 workflow

[Product overview](../README.md) · [Roadmap](ROADMAP.md) · [Technical README](README.md) · [Launch checks](QA.md#planned-release-checks)

**Current preview** · Shoppers can browse eight sample wigs, filter the catalogue and save a bag or wishlist in their browser. The workflow below describes the planned release. Account linking, admin access, live inventory and WhatsApp ordering have yet to be implemented and tested.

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

This example uses the same practice prices and stock counts as the [Phase 4 handoff](HANDOFF.md#resume-here). These are fictional values. The current page still uses one `inches` field per style. The planned records store a numeric `length` in inches on each variant.

```js
const product = {
  id: "wave",
  name: "Body Wave",
  texture: "Wavy",
  image: "<Cloudinary URL for Natural black>",
  variants: [
    { id: "wave-black-16", length: 16, colour: "Natural black", price: 85000, stock: 5 },
    { id: "wave-black-18", length: 18, colour: "Natural black", price: 105000, stock: 3 },
    { id: "wave-black-20", length: 20, colour: "Natural black", price: 125000, stock: 0 }
  ]
};
```

The catalogue shows one card per style. A combined filter must match a single variant. On the product view, the selected variant determines the price, stock and matching colour photo. Sold-out choices stay visible. Each colour needs its own image. This one-colour example leaves the storage format for multiple colour photos open.

## Guest and shopper accounts

Browsing requires no registration. In the planned release, Firebase gives a guest an anonymous user ID for their bag and wishlist.

| Situation | Expected behaviour |
| --- | --- |
| Guest creates a new account | Link the guest to the new email credential with `linkWithCredential` or to Google with `linkWithPopup`. Keep the same user ID and saved items. |
| Credentials belong to an existing account | Retain the guest selections before changing accounts. Authenticate the shopper into the existing account, then merge by variant ID. Recheck quantities against stock. Keep the guest copy until saving succeeds. |
| Sign-in is cancelled or a merge fails | Preserve the guest selections for retry. A retry must avoid adding the same quantities twice. |

The bag stores a variant ID and quantity per row. A wishlist needs one copy of each selected variant ID. On reload, retrieve current prices and stock. Show changes or unavailable items before the shopper proceeds. The preview currently stores a product ID per unit, so ambiguous older selections will need the shopper to choose a variant.

See [Firebase account linking](https://firebase.google.com/docs/auth/web/account-linking). The project still needs a tested merge and recovery strategy.

## Admin and photography

An administrator signs in through Firebase. The owner grants access by creating `admins/{uid}` in the Firebase console using the account's Firebase user ID. An email address cannot serve as that document ID. Removing the record revokes future admin writes under the draft rules.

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

1. The shopper selects a complete, available variant and a valid quantity. Disable **Add to bag** and **Order on WhatsApp** when the combination is missing or sold out. Recheck availability when the shopper acts.
2. The order button opens a draft containing the style, length, colour and quantity, plus any relevant cap size or density. The customer decides whether to send it. Opening a draft does not reserve stock.
3. The business checks the current price and stock independently of the editable message. It confirms the delivery area, fee and total before requesting payment. An unsupported destination needs a separate response.
4. The shopper pays by an agreed method. The business checks its account for receipt of funds before dispatch. A screenshot alone is insufficient.
5. The business dispatches the order and the admin updates the stock. Returns and refunds follow the written policy in chat.

**Link format** · Use `https://wa.me/<number>?text=<encoded-message>`. For a Nigerian mobile number, replace the initial local zero with `234`. Use digits only and URL-encode the message. See [WhatsApp click to chat](https://faq.whatsapp.com/5913398998672934). Use only the owner-confirmed number for live orders.

**Last item** · The proposed policy gives the last unit to the first verified payment. The owner must confirm this policy and decide how to alert other buyers before they pay, especially while the website still shows stock.

Version 1 has no website checkout or order database. Keep customer chats and any manual fulfilment list private. Agree on a retention period and collect only information needed for delivery.

## Firestore rules for review

**Untested draft.** These rules appear here for review only. The website cannot assign admins or delete products under this draft. An admin can create products and update only the top-level `variants` and `image` fields. Hiding an admin button alone would leave the data unprotected.

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {

    function isAdmin() {
      return request.auth != null
        && exists(/databases/$(database)/documents/admins/$(request.auth.uid));
    }

    match /admins/{uid} {
      allow get: if request.auth != null && request.auth.uid == uid;
    }
    match /products/{id} {
      allow read: if true;
      allow create: if isAdmin();
      allow update: if isAdmin()
        && request.resource.data.diff(resource.data)
             .affectedKeys().hasOnly(['variants', 'image']);
    }
    match /users/{uid}/{document=**} {
      allow read, write: if request.auth != null && request.auth.uid == uid;
    }
  }
}
```

The draft does not validate new product fields, individual variants, prices, stock or image URLs. Its user path permits broad access to a user's own subtree. Review that scope before deciding the final document paths. Test invalid writes directly against the rules as well as through the form. Revisit the field list if colour photos require a new field. See [Firestore field controls](https://firebase.google.com/docs/firestore/security/rules-fields).

## Account and data safeguards

- Keep Cloudinary's API secret out of browser code, Firestore, GitHub and public documentation. Revoke and replace it if exposed.
- Give the owner a separate Cloudinary login. Enable two-step verification on Google, GitHub and Cloudinary.
- Keep shared customer data out of local practice examples and repository history.

## Decisions still open

The [roadmap](ROADMAP.md#decisions-required-before-launch) tracks business information, photo limits, stock allocation, data validation, permissions, privacy and recovery. The [release checks](QA.md#planned-release-checks) remain pending.
