function shopName(settings) {
  return typeof settings.name === "string" && settings.name.trim() || "Shop";
}

// Only international digits go into the WhatsApp link.
function orderNumber(value) {
  if (typeof value !== "string") return "";
  const digits = value.trim().replace(/^\+/, "");
  return /^[1-9][0-9]{7,14}$/.test(digits) ? digits : "";
}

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

function renderBrand(settings) {
  const name = shopName(settings);
  document.title = document.getElementById("rail")
    ? name + " — " + catalogue.collection
    : "All " + catalogue.items + " — " + name;

  document.querySelectorAll(".logo").forEach((logo) => {
    logo.setAttribute("aria-label", name + " home");
    logo.title = name;
    // Keep the italic ending for names with an underscore.
    const split = name.lastIndexOf("_") + 1;
    logo.textContent = split ? name.slice(0, split) : name;
    if (split) {
      const ending = document.createElement("em");
      ending.textContent = name.slice(split);
      logo.appendChild(ending);
    }
  });

  const links = document.getElementById("socials");
  links.replaceChildren();
  for (const platform of ["Instagram", "TikTok", "Facebook"]) {
    const url = profileLink(platform, settings[platform.toLowerCase()]);
    if (!url) continue;
    const link = document.createElement("a");
    link.href = url;
    link.textContent = platform;
    link.className = "link";
    links.appendChild(link);
  }
  links.hidden = !links.childElementCount;
}

renderBrand(store);

document.querySelectorAll("[data-copy]").forEach((element) => {
  const key = element.dataset.copy;
  element.textContent = key === "choice" ? catalogue.second.label.toLowerCase() : catalogue[key];
});
