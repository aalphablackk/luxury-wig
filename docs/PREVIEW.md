# Preview the landing page and catalogue

[Set up the working branch](README.md#open-the-right-version) · [Review recorded checks](QA.md) · [Trace the filters](LEARNING.md)

Open [the homepage](../public/index.html) in a local browser from the checkout. GitHub's file viewer displays the source. No install, build step, Firebase account or network connection is needed for this preview.

## How the readable project fits together

The supplied ZIP included a full copy of the product data, menus, shopping tools and scroll effects in each page script. In the branch those shared sections live once in `products.js`, `navigation.js`, `shop.js`, `bag.js`, `details.js`, `order.js` and `reveal.js`. The last deferred script is specific to the page. The homepage draws five cards. The catalogue draws the filtered list. Both use the same `productCard()` function.

The preview keeps the 14 original WebP files and adds [a chestnut portrait](../public/images/wave-chestnut.webp). The branch keeps readable filenames such as `wave.webp` and `wave-back.webp`, plus the local Playfair font files and licence. HTML and JavaScript point to these files directly. No image data or font licence text is embedded in the page code.

## Try it first

1. Select **Honey Straight**. Its portrait comes forward, the wall changes tone, and the price becomes ₦145,000.
2. Press **Back**. The same card turns over. Open **Shop this look** to check that the selected view carries into the drawer.
3. Close the drawer. Press Play to run the five-second slideshow. Pause it or select any other control.
4. Try **Shop wigs** with the mouse, then use the keyboard. Down opens a menu, Tab moves between items and Escape closes it. Try the bag and wishlist, then refresh.

The photographs are AI-generated examples. Front and back images are separate illustrations. The prices, names and lengths are fictional. Replace each pair with photos of the same physical product before sale.

## Trace one interaction

Read [index.js](../public/js/index.js) alongside [the HTML](../public/index.html). Start with these four functions.

| Function | Input and result | Familiar concept |
| --- | --- | --- |
| `buildGallery()` | Loops through five objects and makes one portrait and dot per object | `forEach`, template strings and `innerHTML` |
| `choose(index)` | Records the index, calls `arrangePortraits()`, returns to the front and calls `showCaption()` | Array indexes, conditions and DOM updates |
| `move(step)` | Adds +1 or −1 and wraps at the first or last item | Arithmetic and `if` statements |
| `turn(back)` | Changes a class to turn the centre print around | Boolean values and CSS classes |

**Try this calculation.** With Body Wave selected, the current index is 2. Subtract 2 from the five indexes and the places are −2, −1, 0, 1, 2. The style sheet makes place 0 the widest. Select Honey Straight at index 3 and the first place becomes −3. Adding five wraps it to 2, keeping the first portrait on the rail.

The gallery uses exactly five featured IDs. The full inventory can grow independently. Gallery order controls the five slots, while the wishlist and bag use stable IDs.

## How the catalogue grows

1. [products.js](../public/js/products.js) supplies two lists. The `wigs` array contains every style. The five entries in `featuredIds` choose the landing page portraits and featured cards.
2. To add a product, give it a unique ID, name, texture, lace type, description and a nonempty `variants` array. Each valid colour and length pair needs a unique variant ID, numeric length and price, and a whole stock count. Follow the [Body Wave example](WORKFLOW.md#products-and-variants). Save its picture as `public/images/ID.webp`, replacing ID with the product ID. If a matching rear photo exists, add `ID-back.webp` and set `hasBack: true`. Only feature a style with both views and a wall colour. Keep five valid IDs on the rail.
3. **Explore all wigs** is a normal link. The browser loads [catalogue.html](../public/catalogue.html). Its [catalogue.js](../public/js/catalogue.js) filters the complete array by search term, texture, colour and length. Both dropdowns use the unique values in the product list. Follow the [filter exercise](LEARNING.md) to see how a dropdown value becomes a number. It sorts that filtered copy by price or featured status. Subtracting two prices puts the smaller one first. Reversing the subtraction puts the higher one first.
4. `slice(start, start + 8)` selects the next eight matches. `insertAdjacentHTML` adds them after the existing cards. Every displayed card still opens the product from the original list. At eight items or fewer the extra button stays hidden.
5. [reveal.js](../public/js/reveal.js) uses IntersectionObserver to apply a CSS entrance once when a card becomes visible. New batches register with the same observer. Reduced motion and unsupported browsers get visible content without the effect.

For cross-page shopping tests use a single local server origin, such as Live Server. Direct file URLs may have separate storage. The browser currently loads the complete sample data array, even though it displays cards in batches. For a much larger live inventory, move filtering and pagination to the database.

## Checks to repeat

- Verify five featured portraits and eight catalogue items. Select Natural black, then 20 inches. Expect Body Wave marked Sold out. Choose Curly to test the empty state. Clear filters.
- Sort by lowest price. Open the first style and compare its name and price with the card. Save it, add it to the bag and return home to check the counts.
- Temporarily add more products and verify that Show more appends results while the portrait count stays at five. Check a phone-width layout and a desktop layout.


## New browser features to explain

- `dataset.place` writes a data attribute. CSS selectors read the value to position each print. Transitions animate width, position and rotation. No physics library runs here.
- `classList.toggle('turned', back)` adds or removes one class. Two images sit back-to-back. CSS hides the reverse face and rotates the paper to reveal it.
- `setInterval` and `clearInterval` start and stop the optional slideshow, much like a stopwatch. Swipes use the start and end touch coordinates. The page keeps normal vertical scrolling.
- [navigation.js](../public/js/navigation.js) measures the menu button with `getBoundingClientRect()` and changes one panel's width, height and position. Narrow screens use a full-width menu.
- [shop.js](../public/js/shop.js) uses the browser's `dialog` element for product views and shopping tools. `showModal()` opens it and `close()` dismisses it. Search filters local data. The bag stores one row per variant ID with a quantity. Browser storage may be unavailable or isolated for local files.

- [order.js](../public/js/order.js) checks `navigator.canShare` before offering file sharing. An HTTPS or localhost preview is best for testing optional browser features. External photo links need a network connection.

## Design references and limits

The [21st skateboard rail](https://21st.dev/@dhxwhy/components/skate-deck-rail) and [fashion rail](https://21st.dev/@dhxwhy/components/product-rail-gallery) informed the arrangement. The implementation uses original plain JavaScript and CSS. It does not import React, use TypeScript, model collisions or simulate swinging hangers. The Atlas navigation example supplied for the project informed the menu layout and interactions. The original example's travel photos and hosted scripts are absent.

Portrait Edit is a local subset of Playfair Display. See the [font licence](../public/fonts/OFL.txt).

## Optional gallery exercise

Predict the opening portrait if you change `current` from 2 to 0. Predict what Previous should display from that starting point, then check both in the browser. Restore the starting value afterwards.
