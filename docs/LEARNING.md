# Build Luxury from the class exercises

Start with one customer action. Find the closest exercise, predict the result, change one thing and check the page. Then explain what the program read, what changed and what the shopper saw. Use the [roadmap](ROADMAP.md) to keep track of the phases.

## Today's exercise · Find a 20-inch black wig

Open [All wigs](../public/catalogue.html) in a browser. Predict the number of matches at each step before looking at the last column.

| Action | What the code checks | Expected result with the eight examples |
| --- | --- | --- |
| Select Natural black | Does the colour match? | Four wigs |
| Keep Natural black and select 20 inches | Does the same wig meet both conditions? | Body Wave, ₦125,000 |
| Also select Curly | Can that wavy style pass a curly texture check? | No matches |
| Clear filters | Are all the restrictions gone? | Eight wigs |
| Select only 20 inches and sort by highest price | Which two wigs match and which costs more? | Mocha Wave, then Body Wave |

### Trace the dropdowns

1. Read two objects in [products.js](../public/js/products.js). Body Wave and Mocha Wave both have `inches: 20`. Their colours differ.
2. Find `wigs.forEach` in [catalogue.js](../public/js/catalogue.js). The loop checks `includes()` before `push()`, so 20 appears once in the menu. The course registration exercise checked for an existing course object using `find()`. Here the list contains simple numbers.
3. Follow `addOption()`. It creates an option, assigns a value and visible text, then adds it to the menu. This is the country dropdown idea using local product data. No network request is needed.
4. Follow `lengthFilter.onchange` to `applyFilters()`. This is where the course search idea returns. Each product passes or fails a test inside `filter()`. The original array stays available for the next search.
5. Find `showNextBatch()`. It takes up to eight matches with `slice()`, makes the cards with `map()` and updates the count. Filtering happens first so an item in position nine can appear as the first match.

```js
const lengthMatches = lengthFilter.value === '' || wig.inches === Number(lengthFilter.value);
```

Read that as “accept any length if the menu is empty, or check that the lengths agree.” A dropdown gives us the string `"20"`. The wig stores the number `20`. Strict equality checks the type too. Try `"20" === 20` and `Number("20") === 20` in the console.

The final `&&` joins the separate tests. Changing it to `||` would let a product pass on a single match. An empty search string matches every name, so this mistake could let the entire catalogue through.

**Your turn** · In a local copy, change only Mocha Wave from 20 to 26 inches. Predict which lengths will appear, then reload. The dropdown should include both 20 and 26. Explain why 20 survived, then undo the change.

## What the preview already uses

| Starting exercise | Where to look in Luxury | Explain it in your own words |
| --- | --- | --- |
| Variables, objects, arrays and student lists | [products.js](../public/js/products.js) uses an array of objects. `featuredIds.map()` and `find()` select five portraits. | Why does changing a price here update both pages? |
| Calculator and grading conditions | [shop.js](../public/js/shop.js) multiplies quantity by price and adds each line to a running total. Filters compare values and combine conditions. | Why do we calculate with 125000 and format it as ₦125,000 only for display? |
| Functions, loops, events and HTML output | [index.js](../public/js/index.js) builds the gallery from data and changes the selected look. | What happens when Previous runs on the first portrait? |
| Registration and product search | [catalogue.js](../public/js/catalogue.js) trims input, changes case and searches with `includes()`. | Why can `filter()` return two waves while `find()` returns only one? |
| Stopwatch and delayed actions | [index.js](../public/js/index.js) starts and stops the slideshow. [navigation.js](../public/js/navigation.js) delays closing a menu. | What goes wrong if every Play click starts another interval? |
| Scroll effects | [reveal.js](../public/js/reveal.js) watches cards with `IntersectionObserver` and adds a CSS class as they enter view. | Why register new cards after Show more? |
| To-do list and browser storage | [shop.js](../public/js/shop.js) toggles a saved ID, removes an item with `filter()` and stores lists using JSON and `localStorage`. | Why can one wig be in the bag twice but appear once in the wishlist? |

The current scripts load separately with `defer`. The browser runs them in page order after parsing the HTML. See the [browser features to review](PREVIEW.md#new-browser-features-to-explain) for the drawer, touch gestures and animation details.

## What we can build together next

| Phase | Start from class | Small working change and test |
| --- | --- | --- |
| 4 · Product options | Arrays of objects, `find()`, grading conditions and form events | Give one style two length options with separate prices and stock. Select one, read its price and disable Add to bag at zero stock. Check colour and length against the same option. |
| 5 · Search with options | Course search and the dropdown exercise | If a style has black 18-inch and brown 20-inch options, a black 20-inch search must exclude that style. |
| 6 · Bag | Store exercise functions `changeCartQuantity()`, `renderCart()` and `updateCartCount()` | Store an option ID and quantity per row. Use `find()` to update the correct row, then `reduce()` to total quantities. Compare with the current loop. Reload, remove one length and check the other. |
| 7 · Delivery rehearsal | Contacts form, calculator, country and state menus | Validate required fields using `trim()`. Keep phone numbers as text. Select a Nigerian state and show supported areas using sample data. An unknown fee should block the test order. A confirmed zero fee should work. |
| 7 · Loading data | API example, JSON, promises and `async/await` | Load a local test file through Live Server with `fetch()`. Check `response.ok`, read `response.json()` and show a retry message if loading fails. Test a missing file. |
| 8 · Inventory | Store upload, search and delete actions, contacts image preview | Preview a sample image with `FileReader`. Create, list, edit and remove a test product locally. Reject negative prices and fractional stock. Then introduce shared storage and permissions. |
| 8 · Accounts | Firebase sign-up, sign-in, authentication state and sign-out | Use test accounts. Check what happens after refresh and sign-out. Add a separate test that a shopper cannot update stock. Password reset needs its own implementation. |
| 9 · Orders | To-do checkboxes, dates and the three-tier notes | Make a practice packing list with dates and mark one order packed. Keep payment status separate. Explain which work belongs in the page, trusted server and database. |
| 10 · Launch | Firebase Hosting notes | Review a test deployment on a phone, verify both pages and agree on release contents before publishing. |

**Optional practice** · The class and module exercise starts an `Ecommerce` class. After the bag works, try exporting a small `Bag` class and importing it in a separate practice page. Run the same tests against both versions. Keep the simpler implementation if the class adds no useful structure.

## Next exercise · One style, two lengths

The current preview has one length per style and stores one product ID per unit. Work through this separate example on paper first. The figures below are invented for practice.

| Selection | Option ID | Quantity | Unit price | Line total |
| --- | --- | ---: | ---: | ---: |
| Body Wave, natural black, 16 inches | wave-black-16 | 2 | ₦80,000 | ₦160,000 |
| Body Wave, natural black, 20 inches | wave-black-20 | 1 | ₦110,000 | ₦110,000 |

Expect **two rows, three wigs and ₦270,000** before delivery. Remove the 16-inch row. The 20-inch row must remain at ₦110,000. Explain why searching for the name alone could update the wrong row.

## New lessons before real orders

Firebase sign-in identifies a user. We still need to teach and test shared database permissions, owner access, simultaneous attempts to buy the last unit, trusted price checks and server-side payment verification. Keep private keys and real customer information out of the preview. Use plain text when displaying customer input.

## First HTML exercise for revision

Compare the page title with the visible heading in [index.html](../public/index.html). Use Tab and Enter to follow a section link and then **Explore all wigs**. Explain how a fragment like `#shop` uses an ID, how `href="catalogue.html"` opens another page and how an image uses `src`.
