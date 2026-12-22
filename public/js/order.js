// Leave this blank until the owner confirms the public WhatsApp number.
const businessNumber = "";
// These sample files are public. A localhost or file URL would fail on another phone.
const pictureBase = "https://raw.githubusercontent.com/aalphablackk/luxury-wig/94f4f62fbe751c8eba11f8a248cab54c9364fd77/public/";

function buildOrder(rows) {
  if (!rows.length) return;
  const lines = ["Hello bcee_hairluxe, please confirm availability for these items."];
  const pictures = [];
  let subtotal = 0;

  for (const row of rows) {
    const item = findItem(row.id);
    if (!item || !Number.isInteger(row.quantity) || row.quantity < 1) return;
    const { wig, option } = item;
    if (row.quantity > option.stock) return;

    const image = photo(wig, false, option);
    const amount = option.price * row.quantity;
    subtotal += amount;
    const label = wig.name + " · " + description(option);
    lines.push("", label, row.quantity + " × " + money(option.price) + " = " + money(amount));
    lines.push("Photo: " + pictureBase + image);
    pictures.push({ label, image, id: option.id });
  }
  lines.push("", "Sample subtotal: " + money(subtotal));
  lines.push("Please confirm the final price and delivery fee before payment.");
  return { message: lines.join("\n"), pictures };
}

function previewOrder(rows) {
  const order = buildOrder(rows);
  if (!order) return;
  const fromBag = rows === bag;
  const pictures = order.pictures.map((picture) => `
    <div class="result">
      <img src="${picture.image}" alt="${picture.label}">
      <div>${picture.label}
        <a class="link" href="${picture.image}" download="${picture.id}.webp">Save photo</a>
      </div>
    </div>`).join("");

  openDrawer("WhatsApp preview", `
    <p class="note">Review the photos and message. Nothing has been sent.</p>
    ${pictures}
    <label class="message-label" for="message">Order message</label>
    <textarea id="message" readonly rows="7"></textarea>
    <button class="primary" id="copy">Copy message</button>
    <button class="secondary" id="share" hidden>Share with photos</button>
    <a class="secondary" id="whatsapp" hidden>Open WhatsApp</a>
    <p class="note" role="status" id="orderNote"></p>
    <button class="link" id="returnToShop">Back to ${fromBag ? "bag" : "selection"}</button>`);

  byId("message").value = order.message;
  byId("copy").onclick = copyMessage;
  byId("returnToShop").onclick = function () {
    if (fromBag) return showBag();
    const quantity = selectedQuantity;
    showProduct(selectedWig, false, rows[0].id, true);
    selectedQuantity = quantity;
    updateDetails();
  };

  if (businessNumber) {
    const link = byId("whatsapp");
    link.href = "https://wa.me/" + businessNumber + "?text=" + encodeURIComponent(order.message);
    link.hidden = false;
    byId("orderNote").textContent = "WhatsApp opens a draft with photo links. Review it before sending.";
  } else {
    byId("orderNote").textContent = "Preview only. No shop number is connected. The message includes photo links.";
  }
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
  try {
    for (const picture of order.pictures) {
      const response = await fetch(picture.image);
      if (!response.ok) return;
      const image = await response.blob();
      files.push(new File([image], picture.id + ".webp", { type: image.type }));
    }
    const content = { files, text: order.message };
    if (!navigator.canShare(content)) return;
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
