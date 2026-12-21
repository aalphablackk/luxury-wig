# Luxury

A mobile-first wig shop for customers in Nigeria. **Luxury** is the working name.

The first shopping journey is simple. A customer finds a style, checks the texture and length, sees the exact price in naira and reviews the cost of delivery before ordering.

**Status** · Landing page and Phase 3 catalogue preview. Open `public/index.html` and follow **Explore all wigs** to `public/catalogue.html`. Use Live Server to share saved items across both pages. No package installation or build is needed. Filter by colour, length and texture, then sort the matches by price. The catalogue and bag are local examples. There is no live checkout.

[Try the controls and trace the code](docs/PREVIEW.md)

## Start here

| If you want to… | Open |
| --- | --- |
| Pick up the next task | [Current handoff](docs/HANDOFF.md) |
| See the ten phases and their completion checks | [Roadmap](docs/ROADMAP.md) |
| Understand the brand and page layout | [Design brief](docs/DESIGN.md) |
| Trace each feature to a JavaScript concept | [Learning guide](docs/LEARNING.md) |
| Prepare a preview or release | [Firebase Hosting guide](docs/FIREBASE.md) |
| Check past decisions and progress | [Worklog](docs/WORKLOG.md) |

## How we build

Use HTML, CSS, Bootstrap where helpful and plain JavaScript. Firebase Hosting is the deployment target. Start with a small working page and add one behaviour at a time.

1. Agree on the smallest visible change.
2. Explain the idea and predict the result before writing it.
3. Write the change together. Review it on a phone and a desktop.
4. Explain how it works, commit the tested change and update the handoff.

## Business boundaries

Sample products and simulated orders are for development. Before launch, the business must confirm its product photographs, prices, stock, delivery coverage, returns and customer support details. Real orders need shared records and verified payment status. Browser storage alone cannot do that.

Keep customer information, credentials and private notes out of this public repository.
