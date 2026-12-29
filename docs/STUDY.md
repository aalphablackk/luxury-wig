# Study bcee_hairluxe with your JavaScript exercises

**Goal** · Explain how a shopper gets from the homepage to one matching wig and why the bag shows the right total. Start with lesson 1. Each lesson takes about ten minutes.

Open the [local preview](README.md#open-the-right-version) alongside your editor. The class filenames below refer to your own copy of `Javascript.zip`. Each linked file opens the corresponding shop code. The short snippets are for practice. Type them yourself in the browser console on the indicated page, one expression at a time. They leave the store data unchanged.

For each exercise, **predict the answer first**, try it, then open the answer. If your prediction differs, explain which line changed your mind.

## Where to start reading

Read each HTML page from its main heading to the controls. Then find the script tags at the top. The browser runs the deferred scripts in their listed order after parsing the page. The shared scripts supply data, navigation, shopping actions and scroll effects. Read the last script for what makes each page different.

| Action | Follow these functions in order | What changes |
| --- | --- | --- |
| Click Next on the [homepage](../public/js/index.js) | `move(1)` → `choose()` → `arrangePortraits()`, `turn(false)`, `showCaption()` | The next portrait comes forward and its name, colour and price appear. |
| Select a [catalogue](../public/js/catalogue.js) length | `applyFilters()` → `sortMatches()` → `showNextBatch()` → `updateResultCount()` | Matching cards and the result count change together. |
| Add a wig in [bag.js](../public/js/bag.js) | `addToBag()` → `saveShop()` → `showBag()` | The variant gets a new row or a higher quantity. The subtotal changes. |

## 1 · How does the browser know what to open?

**Class revision** · HTML attributes and `document.getElementById()` in the course registration exercise. Open [index.html](../public/index.html) and search for “Explore all”. The item label comes from the settings.

```html
<a class="link" href="catalogue.html">Explore all <span data-copy="items">products</span></a>
```

The text between the tags is what the shopper reads. The browser follows the address in `href`. An image uses `src` to load its picture. The page uses an `id` to identify a particular element.

**Try on the homepage.** What do these expressions return? What changes if you click Next and repeat them?

```js
document.getElementById('price').textContent
byId('price').textContent
```

<details>
<summary>Check your explanation</summary>

Both return “From ₦85,000” on the opening Body Wave screen and ₦145,000 on Honey Straight. The helper `byId()` in [options.js](../public/js/options.js) calls `document.getElementById()`. Both expressions read the same element. Its content changes when the selected wig changes.

A link to `#shop` points to an element on the current page. The catalogue link loads a separate HTML document. A missing ID makes the lookup return `null`, so trying to read its text would fail.

</details>

## 2 · Why are there five portraits and eight products?

**Class revision** · Arrays, objects and callbacks in `index.js`, then the duplicate lookup in `course registration/index.js`. Find `products`, `featuredIds` and `featured` in [products.js](../public/js/products.js).

A wig object keeps related properties together. An array keeps several wig objects in order. An index identifies a position. An ID such as `'wave'` identifies a particular product even after sorting.

**Try on either page.** Predict whether each result is a number, a string, an object or an array.

```js
products.length
featured[2].name
products.find(wig => wig.id === 'wave')
products.filter(wig => matchingOptions(wig, "", "20").length > 0).map(wig => wig.name)
```

<details>
<summary>Check the four results and explain the arrow</summary>

1. The number `8`. The homepage selects five of those products.
2. The string `"Body Wave"`. Array indexes start at zero, so position 2 is the third item.
3. One object with the ID `wave`. If nothing matches, `find()` returns `undefined`.
4. The array `["Body Wave", "Mocha Wave"]`. With no matches, `filter()` returns an empty array.

In `wig => matchingOptions(wig, "", "20").length > 0`, the name before the arrow represents the current object. The expression after the arrow returns true or false. The empty string accepts any colour. Here `.length` counts matching options, while `option.length` measures the hair in inches. The filter keeps styles with at least one match. The final `map()` takes the name from each one.

</details>

**Defend it aloud** · A shopper sorts by price. Why could saving “the first item” in a wishlist restore the wrong wig tomorrow?

## 3 · What happens when a shopper selects 20 inches?

**Class revision** · The menus in `api.html`, the search in `course registration/index.js` and the conditions in `Grading/index.js`. Follow `addOption()`, `lengthFilter.onchange` and `applyFilters()` in [catalogue.js](../public/js/catalogue.js).

The products supply the menu options. The loop uses `includes()` to see whether it already collected a length. Only a new length gets added with `push()`. A change event runs the filtering function.

**Try on All wigs.** Clear filters and choose only 20 inches. Read the first two results carefully.

```js
lengthFilter.value
typeof lengthFilter.value
20 === lengthFilter.value
20 === Number(lengthFilter.value)
matches.map(offer => offer.product.name)
```

Now choose Natural black as well. Run the last expression again. Try Curly and repeat it once more.

<details>
<summary>Check the results and trace the conditions</summary>

The menu returns `"20"` as a string. The numeric exercise uses `Number()`. The shared filter now compares both values as strings so it also accepts sizes like `"EU 40"`. Each result is an offer containing a wig and the matching price. The final expression lists both waves, then just Body Wave, then an empty array. The black 20-inch Body Wave is visible even though its stock is zero.

| Wig | Is it 20 inches? | Is it Natural black? | Does it pass both? |
| --- | --- | --- | --- |
| Body Wave | Yes | Yes | Yes |
| Mocha Wave | Yes | No | No |
| Deep Curl | No | Yes | No |

Within a single filter, `||` accepts either an empty menu or a matching value. Between filters, `&&` requires every active condition to pass. Clearing the filters works because `filter()` returns a new array and leaves the original collection available.

</details>

**Find the bug.** A student writes `lengthFilter.onchange = applyFilters()`. Why might the page look right on first load but ignore later changes?

<details>
<summary>Reveal the repair</summary>

The parentheses run the function immediately. It returns no value for the browser to call later. Use `lengthFilter.onchange = applyFilters` to pass the function itself. The separate `applyFilters()` at the bottom draws the first result.

</details>

## 4 · How does the gallery move and why do cards appear on scroll?

**Class revision** · Compare the timer in `Stopwatch/index.js` with [index.js](../public/js/index.js). Compare the scroll effect in `firebase/(public)/script.js` with [reveal.js](../public/js/reveal.js).

**Try on the homepage.** Select Sleek Bob and press Previous. Predict the new index. Then press Play, watch one change and press Pause. Locate the lines that start and stop the timer.

<details>
<summary>Check the sequence</summary>

Sleek Bob is at index 0. Subtracting 1 gives −1, so `move()` replaces it with `featured.length - 1`, which is 4. Deep Curl appears. Play schedules `move(1)` every 5,000 milliseconds. From index 4, the next step wraps to 0. Pause calls `clearInterval(timer)`.

The card entrance uses a different trigger. `IntersectionObserver` reports when the card enters view. JavaScript adds the `visible` class and stops watching that card. CSS handles the visual transition. Adding another batch of cards requires watching the new elements too.

</details>

**Explain the order.** Imagine 21 wigs where only item 17 is burgundy. Why should `filter()` run before `slice(0, 8)`?

<details>
<summary>Check your reasoning</summary>

Taking only the first eight products would miss item 17. Filtering the complete array first places the matching product in the first batch. The preview loads the sample data together and limits the number of cards shown.

</details>

## 5 · Why can two wigs occupy one bag row?

**Class revision** · Compare `renderCart()` and `updateCartCount()` in `ecommercestore/index.js` with `showBag()` in [bag.js](../public/js/bag.js). Revisit `storage.js` and the calculator exercise.

**Try on either page.** This practice array is separate from your saved bag. Calculate the total by hand before evaluating the code.

```js
const practiceBag = [
  { id: "wave-black-18", quantity: 2 },
  { id: "wave-chestnut-18", quantity: 1 }
];
let practiceTotal = 0;

practiceBag.forEach(row => {
  const item = findItem(row.id);
  practiceTotal += row.quantity * item.option.price;
});

money(practiceTotal)
```

How many units, rows and styles are in this bag? Why multiply before formatting the price?

<details>
<summary>Check the calculation</summary>

| Body Wave at 18 inches | Quantity | Unit price | Line total |
| --- | ---: | ---: | ---: |
| Natural black | 2 | ₦105,000 | ₦210,000 |
| Chestnut brown | 1 | ₦115,000 | ₦115,000 |

Three units, two rows, one style and **₦325,000**. The variant ID tells `findItem()` which price to use. `+=` adds each line total. `money()` turns the final number into display text. The real bag uses `reduce()` to add up quantities for the badge.

In [bag.js](../public/js/bag.js), `const { product, option } = findItem(row.id)` is called destructuring. It gives names to two properties of the returned object. The longer version is `const item = findItem(row.id)` followed by `const product = item.product` and `const option = item.option`.

</details>

**Storage check.** Predict the difference between `JSON.stringify(practiceBag)` and `JSON.parse(JSON.stringify(practiceBag))`.

<details>
<summary>Reveal the answer</summary>

The first gives text suitable for browser storage. The second reads that text back into an array. The saved bag belongs to that browser and site. Another device needs shared storage to retrieve it. A shopping bag alone cannot confirm an order or reserve stock.

</details>

## 6. Which photo belongs in the order?

| Natural black · 18 inches | Chestnut brown · 18 inches |
| --- | --- |
| <img src="../public/images/wave.webp" alt="Body Wave in Natural black" width="190"> | <img src="../public/images/wave-chestnut.webp" alt="Body Wave in Chestnut brown" width="190"> |

**Predict first** · A shopper switches from black to chestnut. Both have an 18-inch option. What could go wrong if the program used only the length to find the price and photo?

On either page, run these lines once. The last expression creates a local message for practice.

```js
const style = products.find(wig => wig.id === "wave");
const choice = findVariant(style, "Chestnut brown", 18);
choice.price
photo(style, false, choice)
findVariant(style, "Chestnut brown", 20)
buildOrder([{ id: choice.id, quantity: 2 }]).message
```

<details>
<summary>Check the result and defend the logic</summary>

A length-only `find()` would stop at the first 18-inch entry, Natural black. [options.js](../public/js/options.js) checks both properties on one object. Chestnut at 18 inches returns `115000` and `images/wave-chestnut.webp`. The `false` asks for the front view. Chestnut at 20 inches returns `undefined` for Body Wave. The short message totals ₦230,000. Try replacing `.message` with `.withLinks` to see the photo URL at the end.

In [details.js](../public/js/details.js), changing colour clears the old length and resets quantity to one. `updateDetails()` changes the price, stock and buttons together. Try selecting Natural black and 20 inches. There is a matching object, but `stock` is zero. That is why you can still see the price.

In [order.js](../public/js/order.js), `buildOrder()` checks each row again. It puts the local filenames in `pictures` for display. The checkbox selects between `message` and `withLinks`. The second version adds the storefront URLs once per distinct photo. `previewOrder()` uses the result to fill the drawer. Composing a message sends nothing.

</details>

**Browser features to study separately** · The lookup and totals use arrays, conditions, functions and loops. The optional sharing code adds these browser features.

| Expression | What it does here |
| --- | --- |
| `encodeURIComponent(text)` | Preserves spaces, line breaks and other characters inside a WhatsApp link. The link stays hidden until the number is configured. |
| `await fetch(picture.image)` | Lets an `async` function wait for the local image response while the page remains interactive. |
| `response.blob()` and `new File(...)` | Read the image bytes and give them a filename for sharing. |
| `navigator.canShare(content)` | Checks whether the browser accepts the files and message. The shopper can still save a photo and copy text manually. |
| `navigator.share(content)` | Opens the device share menu when requested. The shopper picks the destination. |

**Find a real bug** · Suppose both the sort menu and the button in a drawer use `id="order"`. Which one would `byId("order")` disable? On the catalogue the menu comes first. The button now has its own ID, `orderPreview`. Try sorting after viewing a sold-out wig.

## 7. Why did only Body Wave open a drawer?

The old heart checked whether the card had just one option. Every style except Body Wave had exactly one. The Body Wave heart opened the details panel and waited for a length. Now one tap saves the options shown on that card together. The bag still needs an exact choice.

**Predict the result** · On either page, try these expressions one at a time.

```js
const chestnutIDs = ["wave-chestnut-18", "wave-chestnut-22"];
const chestnutCard = chestnutIDs.join(",");
chestnutCard.split(",")
includesLook(chestnutCard, "wave-chestnut-18")
includesLook(chestnutCard, "wave-black-18")
```

<details>
<summary>Explain the two heart states</summary>

`join(",")` combines the IDs into one string. `split(",")` turns it back into an array. In [bag.js](../public/js/bag.js), `includesLook()` uses `every()` to check that each saved ID belongs to the card. The first check is true. The second is false because black and chestnut have different IDs even at the same length.

Tap the unfiltered Body Wave heart. Your wishlist gets one entry. Open that entry, choose chestnut at 18 inches and save. The count stays at one because you made your bookmark more specific. Save black at 18 inches too. The count becomes two. Try removing just one colour.

</details>

**Message exercise** · In [order.js](../public/js/order.js), find `if (url && !links.includes(url))`. Two black Body Wave lengths share one portrait. Explain why the order still has two lines but needs only one photo link.

## 8. Where does the photo link come from?

Open Honey Straight from Live Server. Remember how an image uses `src` to find its picture? The message needs the complete address for that same picture. Try these lines in the browser console.

```js
document.baseURI
new URL("images/honey.webp", document.baseURI).href
photoLink("images/honey.webp")
```

The first line shows the address the browser uses to resolve paths. The second line combines a relative image path with that address. The `href` property gives you the resulting address as text. The third calls our helper in [order.js](../public/js/order.js), which accepts HTTP and HTTPS links and skips private file paths.

**Predict first** · If the page is `http://127.0.0.1:5500/catalogue.html`, what changes when you open the shop on a hosted domain?

<details>
<summary>Check your answer</summary>

On Live Server the link is `http://127.0.0.1:5500/images/honey.webp`. With the same files at the root of a hosted shop, a new message uses that shop’s domain and the same image path. Previously copied text stays unchanged. Tick the photo link box and compare the URL with **View photo**.

</details>

## 9. Which files go online?

Open [firebase.json](../firebase.json) and find `"public": "public"`. The first word names the Hosting setting. The second names the folder that Firebase serves. The project ID in [.firebaserc](../.firebaserc) tells the CLI which project to use by default.

**Predict first** · You have an older `index.html` beside `firebase.json` and a newer `public/index.html`. Which one will shoppers see? Where will Honey Straight’s photo appear?

<details>
<summary>Check your explanation</summary>

The newer homepage is served at `/`. The folder becomes the root of the site. That puts `public/images/honey.webp` at `/images/honey.webp`. The catalogue keeps its own `/catalogue.html` address. A document in `docs/` stays outside the published folder.

The emulator serves those files locally. A preview channel gives them a temporary public address. A live deployment changes the main site. These steps do not move the wishlist into Firestore. Your current wishlist is stored in the browser for the address you opened.

</details>

## 10. One product, five variants

Open [products.js](../public/js/products.js) and compare Body Wave with the [saved Firestore values](QA.md). The collection is `products`. Its first document has the ID `wave`. When we connect the website, we will read the document ID separately and use it as `wig.id`. The five maps in `variants` each have their own `id` field.

Try this on the catalogue page. It reads the current JavaScript sample without changing Firestore.

```js
const bodyWave = products.find(function (wig) {
  return wig.id === "wave";
});

const choice = findVariant(bodyWave, "Chestnut brown", "18");
console.log(choice.id, choice.price, choice.stock);
console.log(choice.image || bodyWave.id);
```

<details>
<summary>Why does the colour matter?</summary>

The result is `wave-chestnut-18`, 115000, 2 and the photo name `wave-chestnut`. The dropdown gives us text, so `findVariant()` converts the length to a number before comparing. With `&&`, both colour and length must match. Using `||` there would stop at Natural black 18 because it appears earlier and matches the length.

For the photo, `||` is useful. Natural black has no image override, so the expression falls back to `wave`. Chestnut brown supplies its own name.

</details>

**Admin exercise** · Imagine the owner changes the price of the 18-inch Chestnut brown option. Which ID should the form use to select the right option? Which stock values should stay unchanged? Compare your answer with the [admin workflow](WORKFLOW.md#admin-and-photography).

## 11. Who can change the price?

A shopper changes the displayed price of an 18-inch Body Wave from ₦105,000 to ₦1 in their browser. What could stop that shopper from saving the new price in Firestore?

The page controls what the shopper sees. Firestore checks each database request separately. Removing an Edit button helps the interface, but a database permission is what protects the stored price. A WhatsApp draft can still be edited by the sender. Confirm prices and stock independently before accepting an order.

### Read the rule

This is Firebase's rules language. It is separate from the JavaScript in class. Open [firestore.rules](../firestore.rules) alongside it.

```text
match /products/wave {
  allow get: if resource.data.get('published', false) == true;
}
```

- `match` identifies the exact document path.
- The first `get` means asking for one document by its ID. A catalogue query uses `list` instead.
- `resource.data` means the data already stored in Firestore. The second `get` looks up one field and uses `false` if the field is missing.
- The rule compares the stored value with boolean `true`. This rules language uses `==`. In our JavaScript practice, use `===`.
- No rule grants a website client permission to create, update or delete records. Signing in alone grants no extra permissions here.

### Predict the result

Try these JavaScript examples locally. They do not contact Firebase.

```js
function canReadBodyWave(product) {
  return product.published === true;
}

console.log(canReadBodyWave({}));
console.log(canReadBodyWave({ published: "true" }));
console.log(canReadBodyWave({ published: true }));
```

<details>
<summary>Check your prediction</summary>

The answers are false, false and true. Text is a different type from a boolean. This function illustrates only the flag check. The emulator tests also check the document path and operation. A visible product is still protected from shopper edits.

</details>

**Explain it aloud** · If an owner signs in to the future admin page, what must Firestore verify before allowing a price change? Why should a shopper never be allowed to create their own admin record?

See the [local exercise](FIREBASE.md#firestore-access-exercise) and [test results](QA.md). The deployed shop still reads its sample array from JavaScript.

## Explain it without your editor

Score one point per answer you can explain aloud and demonstrate. Revisit any lesson where you need the answer panel.

1. Explain the difference between clicking `href="catalogue.html"` and finding an element by ID.
2. Choose between `find()`, `filter()` and `map()` for one product, all black wigs and a list of names.
3. Explain why a menu showing 20 inches can fail a comparison with the number 20.
4. Explain why selecting a colour and length must narrow the results.
5. Describe how Play, Pause and a scroll entrance are triggered.
6. Calculate the new practice total if one black 18-inch unit is removed.

<details>
<summary>Mark your answers</summary>

1. The link loads another page. The lookup finds an element in the current document.
2. Use `find()`, then `filter()`, then `map()` respectively.
3. The select value is text. Convert the chosen value to a number before strict comparison.
4. The same variant must satisfy both conditions. Use `&&` between their tests.
5. A click starts an interval, Pause clears it and a visibility observer triggers the entrance.
6. One black and one chestnut Body Wave cost **₦220,000**.

</details>

**Bring to our next session** · Write three lines of pseudocode to choose a colour and length, reject unavailable stock and show the right photo. Compare your version with [the handoff exercise](HANDOFF.md#resume-here).

## 12 · Where does the price come from?

Open [the exercise](FIREBASE.md#body-wave-preview) and [firestore-preview.js](../public/js/firestore-preview.js). The two pages call `startShop()` before drawing the cards. Without preview mode, the function draws them immediately.

1. `await fetch(...)` waits for one response. A 403 means the request reached Firestore but the rules refused access. The page displays a notice and keeps its samples.
2. `readWave()` checks the document path and publication flag. It finds each of the five choices by ID, so a different array order cannot assign the wrong price.
3. `map()` builds a new list. Only a fully validated list replaces `product.variants`. The homepage and catalogue can then use the same price helpers as before.

**Try it.** The first variant has a new price and the last one has negative stock. Predict which price appears for the first variant, then run the invalid example. Explain why replacing one item at a time would give an inconsistent result.

## 13 · How does the shop recognise a returning guest?

Open [guest.js](../public/js/guest.js) and [bag.js](../public/js/bag.js). Follow one click on a heart.

1. `guestSession()` waits for Firebase to restore a previous visitor. Only a visitor without a session needs a new anonymous user ID.
2. `selectGuest()` uses this ID in the local storage keys. The first guest can keep selections made before the feature was introduced.
3. `saveShop()` updates the screen and browser cache. `queueGuestSave()` saves a pending copy until Firestore confirms the write.
4. `startGuest()` restores pending changes before accepting a server copy. The server rules compare the authenticated UID with the document path.

**Try it.** A guest saves two wigs, loses connectivity and removes one. Why must the new list survive until the server confirms it? Why would clearing every browser record also remove the ability to recover an anonymous account?

## 14 · How does an account keep the guest bag?

Start with [accounts.js](../public/js/accounts.js). Creating a new account links a credential to the guest UID. Signing into an existing account changes the UID. Before switching, the page keeps the guest selections. After authentication, it stores a pending import for that account and reloads.

A Firestore transaction reads the saved bag, combines quantities by variant and saves a receipt under the destination UID. The receipt identifies the original guest. If a request succeeded but the browser missed the response, the retry sees that receipt and skips the addition. Sold-out rows need review before checkout.

**Try it.** Put one Sleek Bob in the guest bag, create an email account and repeat the selection in a separate browser profile. Sign into that existing account and check the combined quantity. Refresh twice. Explain why the quantity stays at two. A customer login does not grant access to the dashboard.
