# Build it and explain it

Each lesson starts with a prediction and ends with a small test. Work on one change at a time. If a new technique is needed, explain it separately before adding it to the shop.

## First exercise · Phase 2.1

Create `public/index.html` with a page title, the Luxury name, Home and Shop links, and a heading for Featured wigs. Give each link a matching destination on the same page.

Open the page, click Shop, then Home. Try the links again with Tab and Enter. Add enough temporary space between the sections to see the movement if both fit on screen.

**Explain it** — What is the difference between the page title and the visible heading? How does a link know which section to jump to? What breaks if the destination ID changes?

Stop here for review. Styling and JavaScript come later.

## JavaScript we can reuse

| Feature | Familiar technique | Question to answer in your own words |
| --- | --- | --- |
| Catalogue | Objects, arrays, `forEach()`, template literals and DOM updates | Why keep a stable product ID when the array already has indexes? |
| Product details | `find()`, conditions and click events | What should appear when the requested ID does not exist? |
| Search | `filter()`, `toLowerCase()` and `includes()` | Why does search return an array even for one match? |
| Bag | `find()`, `push()`, `filter()` and `reduce()` | What is the difference between the number of rows and the number of wigs? |
| Saved bag | `JSON.stringify()`, `localStorage` and `JSON.parse()` | What happens on a different phone? |
| Delivery form | Input values, `trim()`, `Number()`, conditions and form events | How will the form distinguish an unknown delivery fee from a fee of zero? |
| Sign-in | Firebase Authentication and promises | Why is signing in insufficient to establish owner permissions? |

Use plain text when displaying customer input. Keep sample data separate from real customer records.

## A bag test to work through by hand

These are invented figures for practice.

| Selection | Quantity | Unit price | Line total |
| --- | ---: | ---: | ---: |
| Body wave, 16 inches | 2 | ₦80,000 | ₦160,000 |
| Body wave, 20 inches | 1 | ₦110,000 | ₦110,000 |

Expect **two rows, three wigs and ₦270,000** before delivery. Remove the 16-inch row. The 20-inch row must remain at ₦110,000. A lookup based on the style alone would confuse these selections. Match both the product and its option.

## New lessons before real orders

Shared databases, permission rules, concurrent stock updates and server-side payment checks need their own examples. First demonstrate each with test data. A success message in the browser is insufficient evidence that an order has been paid.
