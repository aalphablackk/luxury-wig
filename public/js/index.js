// Homepage only. The selected position belongs to the five featured products.
let current = 2; // Start with Body Wave. Counting starts at zero.
let showingBack = false;
const rail = byId("rail");

// Create each print once. Later we only change its position and the details.
function buildGallery() {
  let portraits = "";
  let dots = "";
  featured.forEach((product, index) => {
    portraits += `
      <button class="print" id="print${index}" aria-label="${product.name}" data-action="choose" data-key="${index}">
        <span class="hook"></span>
        <span class="paper">
          <img src="${photo(product, false, {})}" alt="" fetchpriority="${index === current ? "high" : "auto"}">
          <img class="reverse" fetchpriority="low" data-src="${photo(product, true, {})}" alt="">
        </span>
      </button>`;
    dots += `<button id="dot${index}" aria-label="Show ${product.name}" data-action="choose" data-key="${index}"></button>`;
  });
  rail.innerHTML += portraits;
  byId("dots").innerHTML = dots;
}

// Five possible places, relative to the chosen print. Wrap around at either end.
function choose(index) {
  current = index;
  byId("back").hidden = !featured[current].hasBack;
  byId("front").hidden = !featured[current].hasBack;
  arrangePortraits();
  turn(false);
  showCaption(featured[current]);
}

function arrangePortraits() {
  featured.forEach((product, index) => {
    let place = index - current;
    if (place > featured.length / 2) place -= featured.length;
    if (place < -featured.length / 2) place += featured.length;
    byId("print" + index).dataset.place = place;
    byId("print" + index).setAttribute("aria-pressed", index === current);
    byId("dot" + index).setAttribute("aria-pressed", index === current);
  });
}

// Give the last word of the style name the italic treatment.
function showCaption(product) {
  byId("hero").style.backgroundColor = product.wall;
  const words = product.name.split(" ");
  const lastWord = words.pop();
  byId("name").textContent = words.join(" ") + " ";
  const accent = document.createElement("em");
  accent.textContent = lastWord;
  byId("name").appendChild(accent);
  const offer = offerFor(product);
  byId("spec").textContent = offer.label;
  byId("price").textContent = offer.priceText;
  // Alternate two identical CSS animations to replay the entrance on each selection.
  byId("caption").classList.toggle("replay");
}

function move(step) {
  let next = current + step;
  if (next === featured.length) next = 0;
  if (next < 0) next = featured.length - 1;
  choose(next);
}

function turn(back) {
  // Fetch a reverse photo only when the shopper asks to see it.
  if (back) {
    const index = current;
    const image = byId("print" + index).querySelector(".reverse");
    if (!image.src) {
      image.onerror = () => {
        image.removeAttribute("src");
        if (current !== index || !showingBack) return;
        turn(false);
        confirmAction("Photo unavailable", "Please check your connection and try again.");
      };
      image.src = image.dataset.src;
    }
  }
  showingBack = back;
  rail.classList.toggle("turned", back);
  byId("front").setAttribute("aria-pressed", !back);
  byId("back").setAttribute("aria-pressed", back);
}

byId("hero").addEventListener("keydown", (event) => {
  stopShow();
  if (event.key === "ArrowRight") move(1);
  if (event.key === "ArrowLeft") move(-1);
});

// A horizontal swipe changes looks. Let the page handle vertical scrolling.
let startX;
let startY;
rail.addEventListener("touchstart", (event) => {
  startX = event.touches[0].clientX;
  startY = event.touches[0].clientY;
});
rail.addEventListener(
  "touchend",
  (event) => {
    const distanceX = event.changedTouches[0].clientX - startX;
    const distanceY = event.changedTouches[0].clientY - startY;
    if (Math.abs(distanceX) > 42 && Math.abs(distanceX) > Math.abs(distanceY)) {
      if (event.cancelable) event.preventDefault();
      stopShow();
      move(distanceX < 0 ? 1 : -1);
    }
  },
  { passive: false },
);

// Optional slideshow. It runs only when the visitor explicitly presses Play.
let timer = null;
const play = byId("play");

function stopShow() {
  clearInterval(timer);
  timer = null;
  play.setAttribute("aria-pressed", "false");
  play.setAttribute("aria-label", "Play slideshow");
  byId("caption").setAttribute("aria-live", "polite");
}

play.onclick = function () {
  if (timer !== null) {
    stopShow();
    return;
  }
  timer = setInterval(() => move(1), 5000);
  play.setAttribute("aria-pressed", "true");
  play.setAttribute("aria-label", "Pause slideshow");
  byId("caption").setAttribute("aria-live", "off");
};

document.addEventListener("click", (event) => {
  if (!play.contains(event.target)) stopShow();
});
document.addEventListener("visibilitychange", stopShow);

// Render the homepage once. New selections only change the gallery and caption.
startShop(function () {
  buildStyleLinks();
  if (!featured.length) {
    byId("hero").hidden = true;
    byId("products").textContent = catalogueOffline ? "" : "No products available yet.";
    watchReveals();
    return;
  }
  current = Math.min(current, featured.length - 1);
  if (featured.length === 1) document.querySelector(".controls").hidden = true;
  buildGallery();
  choose(current);
  byId("products").innerHTML = featured
    .map((product) => productCard(offerFor(product)))
    .join("");
  watchReveals();
});
