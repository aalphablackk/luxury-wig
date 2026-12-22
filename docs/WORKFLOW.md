# Luxury agreed workflow

**22 December 2026 · Version 1 plan** · The local preview already supports browsing, filters, a basic bag and wishlist. All products are samples. The accounts, cloud storage, admin tools, Cloudinary picker and WhatsApp order flow below remain planned.

[Current implementation](HANDOFF.md) · [Build phases](ROADMAP.md) · [Verification record](QA.md)

## Services

| Service | Job |
| --- | --- |
| Firebase Hosting | Serves the website |
| Firebase Authentication | Guest (anonymous), shopper and admin sign-in |
| Cloud Firestore | Products, carts, wishlists, admin list |
| Cloudinary | Product photos |
| WhatsApp | All version 1 orders |

## Roles

- A **shopper** browses without an account. An anonymous ID keeps their cart and wishlist together. If they sign up with email or Google, link the anonymous account to retain saved items.
- An **admin** signs in normally and has a document at `admins/{userId}`, created in the Firebase console. Delete the document to remove access.

## Adding a product

1. Upload the photo in the Cloudinary dashboard.
2. Sign in to the website as admin.
3. Choose **Add product**, then **Choose photo** (Cloudinary Media Library widget).
4. Enter the name, texture, lengths, colours, prices and stock, then save.

Admins edit variants and photos later. Sold-out wigs stay listed as out of stock. Each colour gets its own photo.

```mermaid
flowchart TD
    A[Upload photo to Cloudinary] --> B[Admin signs in to website]
    B --> C[Pick photo and enter details]
    C --> D{In admins list?}
    D -- Yes --> E[Saved in Firestore]
    D -- No --> F[Rejected]
    E --> G[Shopper sees product]
```

## Product data

```js
const product = {
  name: "Body Wave Lace Front",
  texture: "body wave",
  image: "<cloudinary url>",
  variants: [
    { id: "bw-16-black", length: 16, colour: "black", price: 80000, stock: 3 }
  ]
};
```

### From the preview to variants

The preview uses a single `inches`, `colour` and `price` per product. The planned `variants` array groups each available combination of length, colour, price and stock under one product. A variant ID distinguishes bag rows. The example above has one image. Before supporting multiple colours, choose a photo mapping for each colour and include it in the access and validation tests.

## Ordering

Version 1 takes orders on WhatsApp only. There is no website checkout or order database.

1. Shopper picks a wig, length and colour.
2. **Order on WhatsApp** opens a pre-filled message (`https://wa.me/234...?text=...`). The shopper presses send.
3. The business confirms price, stock, delivery area and fee in the chat.
4. Shopper pays by bank transfer or another agreed method. The business verifies the money arrived, not just a screenshot.
5. Dispatch, then the admin updates stock.

- **Last wig** · first verified payment gets it. Tell other buyers before they pay (to confirm with the owner).
- **Refunds and returns** · handled in the chat, following a written policy.
- **Customer details** · keep chats and the order list private and delete what is no longer needed.

## Firestore rules for review

**Draft only.** This example is documentation. It has not been configured, deployed or tested. The update check restricts which top-level fields can change. It does not validate individual variants, numeric ranges or image URLs. Before connecting a real catalogue, test invalid records, unauthorised writes, access across two shopper accounts and admin removal with isolated test data.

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

## Security

- Never put the Cloudinary API secret in code, Firestore or GitHub.
- Turn on two-step verification for Google, GitHub and Cloudinary.
- Keep customer details out of the repo and collect only what delivery needs.
- Give the owner their own Cloudinary user.

## Build order

1. Homepage (Phase 2)
2. Catalogue and product details, with the WhatsApp button (Phases 3 and 4)
3. Adapt search, cart and wishlist in `localStorage` to variants (Phases 5 and 6)
4. Firebase accounts, Firestore and admin page (Phase 8)
5. Launch (Phase 10)

**Later** · website checkout, online payments and order storage (Phases 7 and 9).

## Still open

- Delivery areas, fees, dispatch times and support number
- Written refund and return policy
- Brand name, real photos, prices and stock
- Accepted payment methods
- Owner's approval of the last-wig rule
- Price and stock validation inside the variants list (the rules above do not check it)
- Privacy notice and how long to keep customer details
- Backups of product data
