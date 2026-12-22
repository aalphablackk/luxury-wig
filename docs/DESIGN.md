# bcee_hairluxe — storefront design brief

**Agreed direction** · Feminine, high-end and designed first for Nigerian shoppers on phones. Use bcee_hairluxe in lowercase with the underscore. The logo uses italic lettering for the second half of the name.

## Selected direction · 21 December 2026

Keep the five hanging portraits on the homepage. The selected portrait comes forward against a changing wall colour. The shopper controls the front and back views and can start or pause the slideshow. A shared wine-coloured navigation panel previews the collections. Three portraits appear at once on narrow screens, with controls to reach all five.

**Explore all wigs** and **Shop wigs → All wigs** open a dedicated catalogue. This keeps the landing page focused while the collection grows. The catalogue combines search, colour, length, texture and sorting. It reveals up to eight matching cards at a time. The [preview guide](PREVIEW.md) credits the rail and navigation references.

Use **Featured wigs** until sales records justify a best-seller claim. Replace the generated examples with photographs of the actual stock, including hairlines and rear views. When a style offers several prices, use “From” only when the minimum shown can be purchased.

## Current visual choices

The [style sheet](../public/css/style.css) defines the colours and fonts used by both pages.

| Role | Current choice |
| --- | --- |
| Page background | Warm ivory `#FFFBF7` |
| Text | Dark brown `#30141A` |
| Headings and primary buttons | Wine `#64172D` |
| Headings | Locally stored Playfair Display subset with Georgia fallback |
| Body and prices | Arial with a sans-serif fallback |

## Responsive behaviour

- Keep the selected hairstyle visible beneath the mobile navigation. Check names, full prices and saved-item controls in the two-column mobile grid and four-column desktop grid.
- Keep body copy at least 16px and aim for 44px tap areas with space between adjacent buttons. Use clear labels and visible keyboard focus.
- Make selected, unavailable and error states understandable without colour alone. Place stock and price beside the chosen length.
- Enable Preview WhatsApp order for available selections. Show each colour photo next to the chosen length and keep a Save photo link beside it. Label the subtotal clearly and explain that the business will confirm delivery fees in chat. Avoid distracting effects and countdowns.
- Review at 360px, 390px, 768px and 1280px. Check with a keyboard, enlarged text and a slow connection.
