// Resolve the same path as the photo on the page, including any shop subfolder.
function photoLink(image) {
  const url = new URL(image, document.baseURI);
  if (url.protocol === "http:" || url.protocol === "https:") return url.href;
  return "";
}

function buildOrder(rows) {
  if (!rows.length) return;
  const lines = ["Hello " + shopName(store) + ", please confirm availability for these items."];
  const pictures = [];
  const links = [];
  let subtotal = 0;

  for (const row of rows) {
    const item = findItem(row.id);
    if (!item || !Number.isInteger(row.quantity) || row.quantity < 1) return;
    const { product, option } = item;
    if (row.quantity > option.stock) return;

    const image = photo(product, false, option);
    const amount = option.price * row.quantity;
    subtotal += amount;
    const label = product.name + " · " + description(option);
    lines.push("", label, row.quantity + " × " + money(option.price) + " = " + money(amount));
    // Two lengths can share the same photo. List that link only once.
    const url = photoLink(image);
    if (url && !links.includes(url)) links.push(url);
    pictures.push({ label, image, id: option.id });
  }
  lines.push("", (typeof catalogueVersion !== "undefined" && catalogueVersion ? "Subtotal: " : "Sample subtotal: ") + money(subtotal));
  lines.push("Please confirm the final price and delivery fee before payment.");
  const message = lines.join("\n");
  const heading = links.length === 1 ? "Photo" : "Photos";
  let withLinks = message;
  if (links.length) withLinks += "\n\n" + heading + "\n" + links.join("\n");
  return { message, withLinks, pictures };
}

function previewOrder(rows) {
  const order = buildOrder(rows);
  if (!order) return;
  const fromBag = rows === bag;
  const pictures = order.pictures.map((picture) => `
    <div class="result">
      <img src="${picture.image}" alt="${picture.label}">
      <div>${picture.label}
        <div class="photo-actions">
          <a class="link" href="${picture.image}" target="_blank" rel="noopener">View photo</a>
          <a class="link" href="${picture.image}" download="${picture.id}.webp">Save photo</a>
        </div>
      </div>
    </div>`).join("");

  openDrawer("WhatsApp preview", `
    <p class="note">Review the photos and message. Nothing has been sent.</p>
    ${pictures}
    <label class="message-label" for="message">Order message</label>
    <textarea id="message" readonly rows="7"></textarea>
    <label class="photo-toggle">
      <input type="checkbox" id="includeLinks"> Include photo links in the message
    </label>
    <p class="note" id="linkHint" role="status" hidden></p>
    <button class="primary" id="whatsapp" hidden>Checkout on WhatsApp</button>
    <button class="secondary" id="copy">Copy message</button>
    <button class="secondary" id="share" hidden>Share with photos</button>
    <p class="note" role="status" id="orderNote"></p>
    <button class="link" id="returnToShop">Back to ${fromBag ? "bag" : "selection"}</button>`);

  const checkout = byId("whatsapp");
  const toggle = byId("includeLinks");
  const hint = byId("linkHint");
  const host = window.location.hostname;
  const local = host === "localhost" || host === "127.0.0.1" || host === "[::1]";
  toggle.disabled = order.withLinks === order.message;
  if (toggle.disabled) {
    hint.hidden = false;
    hint.textContent = "Open the shop with Live Server to test photo links.";
  } else if (local) {
    hint.textContent = "These links only work on this device. Attach the photos to share them with someone else.";
  }

  // The preview, copy button and WhatsApp link all use the same text.
  function updateMessage() {
    const text = toggle.checked ? order.withLinks : order.message;
    if (local) hint.hidden = !toggle.checked;
    byId("message").value = text;
    byId("copy").textContent = "Copy message";
  }

  toggle.onchange = updateMessage;
  updateMessage();
  byId("copy").onclick = copyMessage;
  byId("returnToShop").onclick = function () {
    if (fromBag) return showBag();
    const quantity = selectedQuantity;
    showProduct(selectedProduct, false, rows[0].id, true);
    selectedQuantity = quantity;
    updateDetails();
  };

  checkout.hidden = !connection;
  const note = byId("orderNote");
  note.textContent = connection
    ? "WhatsApp will open with your draft. Review it there and tap Send."
    : "Preview only. You can copy the draft or save the photos.";
  checkout.onclick = async function () {
    checkout.disabled = true;
    note.textContent = "Checking the shop’s WhatsApp number…";
    try {
      const [number, inventory] = await Promise.all([readRecipient(), readInventory("published")]);
      if (inventory.version !== catalogueVersion) {
        note.textContent = "The catalogue changed. Refresh the page and review your bag before ordering.";
        return;
      }
      // A shopper may close the drawer or start a different order during the read.
      if (!drawer.open || byId("whatsapp") !== checkout) return;
      const latest = buildOrder(rows);
      if ((fromBag && rows !== bag) || !latest || latest.withLinks !== order.withLinks) {
        note.textContent = "Your order changed. Reopen the bag to review it.";
        return;
      }
      const link = orderLink(number, toggle.checked ? latest.withLinks : latest.message);
      if (!link) {
        note.textContent = "WhatsApp orders are unavailable. You can still copy your draft.";
        return;
      }
      note.textContent = "Opening WhatsApp…";
      window.location.assign(link);
    } catch {
      note.textContent = "Could not verify the shop number. Retry or copy your draft.";
    } finally {
      checkout.disabled = false;
    }
  };
  preparePhotoShare(order);
}

async function copyMessage() {
  const field = byId("message");
  const button = byId("copy");
  try {
    await navigator.clipboard.writeText(field.value);
    button.textContent = "Message copied";
  } catch {
    field.select();
    button.textContent = "Text selected · Copy manually";
  }
}

// Optional device feature. Prepare files before the click so sharing starts on a user action.
async function preparePhotoShare(order) {
  if (!navigator.share || !navigator.canShare) return;
  const share = byId("share");
  const note = byId("orderNote");
  const files = [];
  const added = [];
  try {
    for (const picture of order.pictures) {
      if (added.includes(picture.image)) continue;
      added.push(picture.image);
      const response = await fetch(picture.image);
      if (!response.ok) return;
      const image = await response.blob();
      files.push(new File([image], picture.id + ".webp", { type: image.type }));
    }
    const content = { files, text: order.message };
    if (!navigator.canShare(content)) return;
    // Sharing files already includes the photos, so use the short caption.
    share.hidden = false;
    share.onclick = async function () {
      try {
        await navigator.share(content);
      } catch (error) {
        if (error.name !== "AbortError") note.textContent = "Save the photos and copy the message to share manually.";
      }
    };
  } catch {
    // Local files and some devices only support the manual fallback.
  }
}
