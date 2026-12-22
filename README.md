# Luxury

A feminine wig storefront for Nigerian shoppers. **Luxury** is the working name.

**22 December 2026 · Local preview on `preview/luxury-portrait-rail`.** Open [the handoff](docs/HANDOFF.md) for setup and the next exercise. The homepage and catalogue share eight sample products. Images and prices are illustrative. This branch has no live ordering or Firebase deployment.

## Try the two pages

Open [public/index.html](public/index.html) through Live Server. No build or package installation is required. Use the same local address and port for both pages so they can share the wishlist and bag.

1. Select a portrait, switch between Front and Back, then open **Shop this look**.
2. Select **Explore all wigs** to visit [public/catalogue.html](public/catalogue.html).
3. Choose **Natural black** and **20 inches**. Expect one result, Body Wave. Clear the filters to restore all eight styles.

## Read the code

Both HTML files load [products.js](public/js/products.js), [navigation.js](public/js/navigation.js), [shop.js](public/js/shop.js) and [reveal.js](public/js/reveal.js). The last script handles the current page. [index.js](public/js/index.js) controls the portraits and featured cards. [catalogue.js](public/js/catalogue.js) builds menus, filters and sorts the catalogue and displays batches. Both pages use one [style sheet](public/css/style.css).

## Project notes

| Purpose | Guide |
| --- | --- |
| Resume development and find unfinished work | [Handoff](docs/HANDOFF.md) |
| Study the current code with exercises and answers | [Study workbook](docs/STUDY.md) |
| Match class exercises to features | [Learning guide](docs/LEARNING.md) |
| Understand WhatsApp orders, staff access and stock | [Agreed workflow](docs/WORKFLOW.md) |
| Check progress and release scope | [Roadmap](docs/ROADMAP.md) |
| Trace interactions and review design choices | [Preview walkthrough](docs/PREVIEW.md) and [design brief](docs/DESIGN.md) |
| Review tested behaviour and gaps | [QA record](docs/QA.md) |
| Prepare a future hosting review | [Firebase guide](docs/FIREBASE.md) |
| Review dated changes and commits | [Worklog](docs/WORKLOG.md) |

**Version 1 plan** · A shopper selects a specific wig and opens a WhatsApp draft. The business confirms availability, delivery and payment in chat. Firebase accounts, Firestore and Cloudinary are planned. Website checkout and automated payments are deferred.

Build one feature at a time in plain HTML, CSS and JavaScript. Predict the result, practise the closest class exercise, then explain and test the change. Keep private keys, customer information and real order details out of this repository.
