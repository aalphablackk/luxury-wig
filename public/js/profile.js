function profileLink(platform, value) {
  if (!value) return "";
  try {
    const url = new URL(value);
    const domain = platform.toLowerCase() + ".com";
    if (url.hostname !== domain && url.hostname !== "www." + domain) return "";
    if (url.protocol !== "https:" || url.username || url.password || url.port) return "";
    return url.pathname === "/" ? "" : url.href;
  } catch {
    return "";
  }
}

// Keep public information separate from checkout permissions.
const profileKeys = ["name", "logo", "accent", "heading", "announcement", "email", "address",
  "instagram", "tiktok", "facebook", "about", "delivery", "returns"];

function logoLink(value) {
  try {
    const url = new URL(value);
    if (url.protocol === "https:" && !url.username && !url.password) return url.href;
  } catch {
    return "";
  }
  return "";
}

function brandingUrl() {
  return settingsUrl().replace("/settings/store", "/settings/branding");
}

async function readProfile() {
  const response = await fetch(brandingUrl(), {
    cache: "no-store", redirect: "error", signal: AbortSignal.timeout(6000),
  });
  if (response.status === 404) return {};
  if (!response.ok) throw new Error("Store information unavailable");
  const record = await response.json();
  const profile = {};
  for (const key of profileKeys) {
    const value = record.fields?.[key]?.stringValue;
    if (typeof value === "string") profile[key] = value;
  }
  return profile;
}

// Shop logout also closes open dashboard sessions. This channel never grants access.
const adminChannel = typeof BroadcastChannel === "function" && typeof connection !== "undefined" && connection
  ? new BroadcastChannel("shop-dashboard") : null;
