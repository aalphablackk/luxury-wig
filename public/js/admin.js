// Keep the admin session in this tab's memory. Reloading requires another sign-in.
const login = document.getElementById("login");
const settings = document.getElementById("settings");
const notice = document.getElementById("status");
const numberInput = settings.elements.number;
const disable = document.getElementById("disable");
let token = "";
let sessionTimer;
const overview = document.getElementById("overview");
const editor = document.getElementById("editor");
const profileForm = document.getElementById("profile");
const profileStatus = document.getElementById("profileStatus");
const logout = document.getElementById("logout");
const shopTitle = document.getElementById("shopTitle");

async function prepareLogin() {
  if (!connection) {
    notice.textContent = "Store settings are offline. Sign-in is disabled.";
    return;
  }
  if (connection.project === "demo-bceehairluxe") {
    document.getElementById("shopLink").href = "/index.html?emulator=1";
    notice.textContent = "Local demo only. Use your local owner or admin account.";
  } else {
    notice.textContent = "Checking store configuration…";
    try {
      const response = await fetch("/__/firebase/init.json", {
        cache: "no-store", redirect: "error", signal: AbortSignal.timeout(8000),
      });
      if (!response.ok) throw new Error();
      const config = await response.json();
      if (config.projectId !== connection.project ||
          typeof config.apiKey !== "string" || !config.apiKey.trim()) throw new Error();
      connection.key = config.apiKey;
      notice.textContent = "Sign in with your owner or admin account.";
    } catch {
      notice.textContent = "Could not verify the store configuration. Refresh to retry.";
      return;
    }
  }
  bindEmail(login.elements.email);
  login.elements.password.oninput = () => showFieldError(login.elements.password, "");
  login.hidden = false;
}

function previewNumber() {
  const number = orderNumber(numberInput.value);
  document.getElementById("destination").textContent = number
    ? "Orders will open in WhatsApp for +" + number
    : "Enter a valid international number.";
  settings.querySelector(".primary").disabled = !number;
}
numberInput.oninput = previewNumber;

function signOut() {
  token = "";
  setBackupOwner(null);
  clearTimeout(sessionTimer);
  overview.hidden = editor.hidden = logout.hidden = profileForm.hidden = true;
  stockPanel.hidden = true;
  stockItems = [];
  itemForm.reset();
  variantList.replaceChildren();
  stockList.replaceChildren();
  closeItem();
  profileForm.reset();
  shopTitle.textContent = "Store settings";
  shopTitle.hidden = document.getElementById("dashboardLabel").hidden = true;
  document.title = "Sign in";
  document.getElementById("panelTitle").textContent = "Sign in";
  settings.reset();
  settings.hidden = true;
  login.hidden = false;
  notice.textContent = "Signed out.";
}
document.getElementById("logout").onclick = signOut;

// The form reflects the grant. Firestore enforces the permission on every save.
async function dashboardAccess(user) {
  for (const seat of ["owner", "admin"]) {
    const url = settingsUrl().replace("/settings/store", "/access/" + seat);
    const response = await fetch(url, {
      headers: { Authorization: "Bearer " + user.idToken }, cache: "no-store",
      signal: AbortSignal.timeout(6000), redirect: "error",
    });
    if (!response.ok) continue;
    const fields = (await response.json()).fields;
    if (fields?.uid?.stringValue === user.localId && fields.active?.booleanValue === true) {
      return seat;
    }
  }
}

function showPermissions(seat) {
  const owner = seat === "owner";
  document.getElementById("seat").textContent = owner
    ? "Owner · Products, storefront and checkout"
    : "Administrator · Products and storefront only";
  numberInput.readOnly = !owner;
  settings.querySelector(".primary").hidden = !owner;
  disable.hidden = !owner;
  document.getElementById("hint").textContent = owner
    ? "Include the country code. Use 8 to 15 digits without spaces or a leading zero."
    : "Only the owner can change the WhatsApp number or disable checkout.";
  document.getElementById("destination").hidden = !owner;
}

function passwordLogin(email, password) {
  return fetch(connection.auth + "/v1/accounts:signInWithPassword?key=" + encodeURIComponent(connection.key), {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password, returnSecureToken: true }),
    signal: AbortSignal.timeout(10000), redirect: "error",
  });
}

login.onsubmit = async function (event) {
  event.preventDefault();
  if (login.hidden || !connection?.key || login.querySelector("button").disabled) return;
  if (!checkCredentials(login.elements.email, login.elements.password)) return;
  const button = login.querySelector("button");
  button.disabled = true;
  notice.textContent = "Checking access…";
  try {
    const response = await passwordLogin(login.elements.email.value, login.elements.password.value);
    if (!response.ok) {
      const error = await response.json();
      notice.textContent = error.error?.message?.startsWith("TOO_MANY_ATTEMPTS")
        ? "Too many attempts. Wait and try again."
        : "Sign-in failed. Check your email and password.";
      return;
    }
    const user = await response.json();
    const access = await dashboardAccess(user);
    if (!access) throw new Error();
    showPermissions(access);
    const current = await readRecipient();
    token = user.idToken;
    setBackupOwner(access === "owner" ? user : null);
    numberInput.value = current ? "+" + current : "";
    previewNumber();
    notice.textContent = current ? "Current destination is +" + current : "Checkout is disabled.";
    login.hidden = true;
    settings.hidden = false;
    sessionTimer = setTimeout(signOut, 55 * 60 * 1000);
    overview.hidden = logout.hidden = false;
    shopTitle.hidden = document.getElementById("dashboardLabel").hidden = false;
    document.title = "Store settings · Admin";
    document.getElementById("panelTitle").textContent = "WhatsApp orders";
    document.getElementById("stock").hidden = true;
    closeItem();
    openInventory();
    loadEditor();
  } catch {
    notice.textContent = "Could not verify dashboard access. Check your account and connection.";
  } finally {
    login.elements.password.value = "";
    if (login.hidden) login.reset();
    button.disabled = false;
  }
};

async function saveRecipient(number) {
  if (!token || numberInput.readOnly) return;
  const confirmed = number
    ? await confirmAction("Save WhatsApp number?", "New orders will open in WhatsApp for +" + number + ".", "Save number")
    : await confirmAction("Disable checkout?", "Customers will no longer be able to open orders in WhatsApp from the shop.", "Disable checkout");
  if (!confirmed) return;
  document.querySelector("main").inert = true;
  notice.textContent = "Saving…";
  try {
    const response = await fetch(settingsUrl() + "?updateMask.fieldPaths=whatsapp", {
      method: "PATCH",
      headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" },
      body: JSON.stringify({ fields: { whatsapp: { stringValue: number } } }),
      signal: AbortSignal.timeout(8000), redirect: "error",
    });
    if (response.status === 401 || response.status === 403) {
      signOut();
      notice.textContent = "Access expired or was revoked. Sign in again.";
      confirmAction("Sign in again", notice.textContent);
      return;
    }
    if (!response.ok) throw new Error();
    numberInput.value = number ? "+" + number : "";
    previewNumber();
    notice.textContent = number ? "Saved. Orders now go to +" + number : "Checkout is disabled.";
    if (number) confirmAction("Number saved", "WhatsApp orders will now open for +" + number + ".");
    else confirmAction("Checkout disabled", "Customers can still preview their order and copy the message.");
  } catch {
    notice.textContent = "Save unconfirmed. Sign in again to check the current number.";
    confirmAction("Could not confirm save", notice.textContent);
  } finally {
    document.querySelector("main").inert = false;
  }
}

settings.onsubmit = function (event) {
  event.preventDefault();
  const number = orderNumber(numberInput.value);
  if (number && !numberInput.readOnly) saveRecipient(number);
};
disable.onclick = () => saveRecipient("");


function showStock(items) {
  const inventory = document.getElementById("inventory");
  inventory.replaceChildren();
  let available = 0;
  for (const product of items) {
    const count = product.variants.reduce((sum, option) => sum + option.stock, 0);
    if (count > 0) available++;
    const row = document.createElement("p");
    row.textContent = product.name + " · " + (count ? count + " in stock" : "Sold out");
    inventory.append(row);
  }
  document.getElementById("total").textContent = items.length;
  document.getElementById("available").textContent = available;
  document.getElementById("sold").textContent = items.length - available;
}

async function loadEditor() {
  const session = token;
  editor.hidden = false;
  profileStatus.textContent = "Loading storefront…";
  try {
    const profile = await readProfile();
    if (session !== token) return;
    shopTitle.textContent = profile.name || store.name;
    for (const key of profileKeys) {
      const input = profileForm.elements.namedItem(key);
      input.value = profile[key] || store[key] || input.defaultValue || "";
    }
    if (!profile.accent) profileForm.elements.accent.value = "#64172d";
    profileStatus.textContent = "";
    profileForm.hidden = false;
  } catch {
    if (session === token) profileStatus.textContent = "Storefront unavailable. Reload and sign in again to retry.";
  }
}

function profileError(input) {
  if (input.name === "email" && input.value.trim()) return emailError(input.value);
  if (!input.validity.valid) return "Check the format of this field.";
  const value = input.value.trim();
  if (input.name === "name" && !value) return "Enter your business name.";
  if (!value) return "";
  if (input.name === "logo" && !logoLink(value)) return "Use an HTTPS image URL.";
  if (["instagram", "facebook", "tiktok"].includes(input.name) && !profileLink(input.name, value)) {
    return "Use the full HTTPS profile link for " + input.name + ".";
  }
  return "";
}

profileForm.onsubmit = async function (event) {
  event.preventDefault();
  if (!token || profileForm.hidden || editor.hidden) return;
  const fields = {};
  for (const key of profileKeys) {
    const input = profileForm.elements.namedItem(key);
    const error = profileError(input);
    if (error) {
      const group = input.closest("details");
      if (group) group.open = true;
      input.focus();
      profileStatus.textContent = error;
      return;
    }
    fields[key] = { stringValue: key === "email" ? cleanEmail(input.value) : input.value.trim() };
  }
  if (!await confirmAction("Publish storefront?", "Customers will see these details when they next load the shop.", "Publish")) return;
  document.querySelector("main").inert = true;
  profileStatus.textContent = "Saving…";
  try {
    const response = await fetch(brandingUrl(), {
      method: "PATCH", headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" },
      body: JSON.stringify({ fields }), signal: AbortSignal.timeout(8000), redirect: "error",
    });
    if ([401, 403].includes(response.status)) {
      signOut();
      notice.textContent = "Save denied. Check dashboard access and sign in again.";
      return;
    }
    if (!response.ok) throw new Error();
    shopTitle.textContent = fields.name.stringValue;
    profileStatus.textContent = "Storefront saved. Refresh any open shop tabs.";
    confirmAction("Storefront updated", profileStatus.textContent);
  } catch {
    profileStatus.textContent = "Save unconfirmed. Check the storefront before retrying.";
    confirmAction("Check your connection", profileStatus.textContent);
  } finally {
    document.querySelector("main").inert = false;
  }
};

if (adminChannel) {
  adminChannel.onmessage = event => {
    if (token && event.data === "logout") signOut();
  };
  window.addEventListener("pagehide", () => {
    if (token) signOut();
  });
}
prepareLogin();
