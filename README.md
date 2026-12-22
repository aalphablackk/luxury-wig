# Luxury

**A mobile-first wig boutique for shoppers in Nigeria.** Luxury brings the front and back of a style, its texture, length and price in naira into one place. Shoppers can compare looks at their own pace before discussing an order with the business on WhatsApp.

![The Luxury wig collection, with long black waves against a blush background](public/images/guide.webp)

**Current availability** · Luxury is the working name. The storefront is a local preview with eight sample wigs, illustrative prices and AI-generated imagery. Live orders are planned for the first release.

## The shopping experience

- **The Wig Edit** presents five featured looks. Each portrait turns to show the back, with the selected style’s name, colour, length and price alongside it.
- **All wigs** brings the full collection together. Shoppers can combine texture, colour and length filters, search by name and sort by price.
- **Wishlist and bag** keep favourite looks and quantities in the same browser. The bag shows a subtotal in naira before delivery.
- **The wig guide** explains how to measure length, compare textures and care for a wig.

## How orders will work

For the first release, shoppers will be able to order without creating an account. Each available combination of colour and length will have its own price and stock count.

1. The shopper selects a wig and an available option. Sold-out options stay visible.
2. **Order on WhatsApp** prepares a message with the style, colour, length and quantity. The shopper reviews it and chooses whether to send it.
3. The business confirms stock, price and the delivery fee for the destination before payment.
4. The business verifies payment, dispatches the wig and updates the remaining stock.

The owner will manage product photos and options through an admin page. Website checkout and automated payments are outside the first release.

## Technology stack

| Product area | Technology | Status |
| --- | --- | --- |
| Storefront and interactions | HTML, CSS and plain JavaScript | Working preview |
| Saved favourites and bag | Browser local storage | Working preview |
| Hosting | Firebase Hosting | Planned |
| Guest, shopper and admin accounts | Firebase Authentication | Planned |
| Shared catalogue, stock, bags and wishlists | Cloud Firestore | Planned |
| Product photography | Cloudinary Media Library | Planned |
| Order enquiries and confirmation | WhatsApp | Planned |

[Product workflow](docs/WORKFLOW.md) · [Design brief](docs/DESIGN.md) · [Roadmap](docs/ROADMAP.md) · [Technical README](docs/README.md)
