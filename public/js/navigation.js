// Adapted from the Atlas example. One floating panel changes size for each menu.
const nav = byId("nav");
const drop = byId("drop");
const hamburger = byId("hamburger");
const triggers = nav.querySelectorAll("[data-menu]");
let openButton = null;
let closeTimer;

function closeDropdown() {
  clearTimeout(closeTimer);
  if (openButton) openButton.setAttribute("aria-expanded", "false");
  openButton = null;
  drop.hidden = true;
}

function closeMenus() {
  closeDropdown();
  nav.classList.remove("open");
  hamburger.setAttribute("aria-expanded", "false");
}

function openMenu(button) {
  clearTimeout(closeTimer);
  if (openButton === button) return;
  openButton = button;
  triggers.forEach((trigger) => {
    trigger.setAttribute("aria-expanded", trigger === button);
    byId(trigger.dataset.menu).hidden = trigger !== button;
  });
  drop.hidden = false;
  const panel = byId(button.dataset.menu);
  const box = button.getBoundingClientRect();
  // Keep both ends of the panel on the screen.
  const left = box.left + (box.width - panel.offsetWidth) / 2;
  const rightLimit =
    document.documentElement.clientWidth - panel.offsetWidth - 12;
  drop.style.left = Math.max(12, Math.min(left, rightLimit)) + "px";
  drop.style.width = panel.offsetWidth + "px";
  drop.style.height = panel.offsetHeight + "px";
}

triggers.forEach((button) => {
  button.addEventListener("pointerenter", (event) => {
    if (event.pointerType === "mouse") openMenu(button);
  });
  button.addEventListener("click", (event) => {
    // A mouse may have opened this already by hovering.
    if (
      openButton === button &&
      (event.detail === 0 || event.pointerType === "touch")
    ) {
      closeDropdown();
    } else {
      openMenu(button);
    }
  });
  button.addEventListener("keydown", (event) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      openMenu(button);
      byId(button.dataset.menu).querySelector("button, a")?.focus();
    }
  });
});

hamburger.onclick = function () {
  const visible = nav.classList.toggle("open");
  hamburger.setAttribute("aria-expanded", visible);
  closeDropdown();
  if (visible) openMenu(triggers[0]);
};

nav.addEventListener("pointerleave", (event) => {
  if (event.pointerType === "mouse") {
    closeTimer = setTimeout(closeDropdown, 200);
  }
});
nav.addEventListener("pointerenter", () => clearTimeout(closeTimer));
nav.querySelector("a").onpointerenter = closeDropdown;
nav.querySelector("a").onclick = closeMenus;
document.addEventListener("pointerdown", (event) => {
  if (!nav.contains(event.target) && !hamburger.contains(event.target)) {
    closeMenus();
  }
});
document.addEventListener("focusin", (event) => {
  if (!nav.contains(event.target) && event.target !== hamburger) closeMenus();
});
document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  if (nav.classList.contains("open")) hamburger.focus();
  else if (openButton) openButton.focus();
  closeMenus();
});
window.addEventListener("resize", closeMenus);

// Preview a hairstyle by hovering over or tabbing to its name.
function buildStyleLinks() {
  featured.forEach((product, index) => {
    const button = document.createElement("button");
    button.textContent = product.name;

    function previewPhoto() {
      byId("navPhoto").src = photo(product, false);
    }

    button.onfocus = previewPhoto;
    button.onpointerenter = previewPhoto;
    button.onclick = function () {
      if (!byId("rail")) {
        showProduct(product);
        return;
      }
      choose(index);
      closeMenus();
      byId("print" + index).focus({ preventScroll: true });
      byId("hero").scrollIntoView({ block: "nearest" });
    };
    byId("styleLinks").appendChild(button);
  });

  const shopLink = document.createElement("a");
  shopLink.href = connection?.project === "demo-bceehairluxe" ? "catalogue.html?emulator=1" : "catalogue.html";
  shopLink.textContent = "All " + catalogue.items;
  shopLink.onclick = closeMenus;
  byId("styleLinks").appendChild(shopLink);
  byId("navPhoto").hidden = !featured.length;
  if (featured.length) byId("navPhoto").src = photo(featured[0]);
}

for (const collection of collections) {
  const button = document.createElement("button");
  const image = document.createElement("img");
  image.loading = "lazy";
  image.src = "images/" + collection.photo + ".webp";
  image.alt = "";
  button.append(image, collection.title);
  button.onclick = () => showList(collection.title);
  byId("edits").appendChild(button);
}

for (const topic of Object.keys(guides)) {
  const button = document.createElement("button");
  button.textContent = guides[topic][0];
  button.onclick = () => openGuide(topic);
  byId("guide").appendChild(button);
}
