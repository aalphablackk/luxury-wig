// Only the two official Hosting domains may use the real store.
const storeProject = "bceehairluxe";

function settingsConnection(location) {
  const local = location.hostname === "127.0.0.1" || location.hostname === "localhost";
  if (local) {
    // Local dashboard links work directly. Storefront previews still opt in.
    const admin = ["/admin", "/admin/", "/admin.html"].includes(location.pathname);
    if (location.protocol !== "http:") return;
    if (!admin && new URLSearchParams(location.search).get("emulator") !== "1") return;
    return {
      project: "demo-bceehairluxe",
      database: "http://127.0.0.1:8080",
      auth: "http://127.0.0.1:9099/identitytoolkit.googleapis.com",
      key: "demo-key",
    };
  }
  const storeHosts = [storeProject + ".web.app", storeProject + ".firebaseapp.com"];
  if (location.protocol === "https:" && storeHosts.includes(location.hostname)) {
    return {
      project: storeProject,
      database: "https://firestore.googleapis.com",
      auth: "https://identitytoolkit.googleapis.com",
    };
  }
}

const connection = settingsConnection(window.location);

function settingsUrl() {
  return connection.database + "/v1/projects/" + connection.project +
    "/databases/(default)/documents/settings/store";
}

function orderNumber(value) {
  if (typeof value !== "string") return "";
  const digits = value.trim().replace(/^\+/, "");
  return /^[1-9][0-9]{7,14}$/.test(digits) ? digits : "";
}

async function readRecipient() {
  if (!connection) return "";
  const response = await fetch(settingsUrl(), {
    cache: "no-store", redirect: "error", signal: AbortSignal.timeout(6000),
  });
  if (response.status === 404) return "";
  if (!response.ok) throw new Error("Could not check the store number.");
  const record = await response.json();
  return orderNumber(record.fields?.whatsapp?.stringValue);
}

function orderLink(number, message) {
  const digits = orderNumber(number);
  if (!digits || !message) return "";
  return "https://wa.me/" + digits + "?text=" + encodeURIComponent(message);
}
