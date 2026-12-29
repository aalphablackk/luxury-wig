function shopName(settings) {
  return typeof settings.name === "string" && settings.name.trim() || "Shop";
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

  renderSocialLinks(settings);
}

function renderSocialLinks(settings) {
  const links = document.getElementById("socials");
  links.replaceChildren();
  for (const platform of ["Instagram", "TikTok", "Facebook"]) {
    const key = platform.toLowerCase();
    const url = profileLink(platform, settings[key]);
    if (!url) continue;

    const link = document.createElement("a");
    link.href = url;
    link.title = platform;
    link.setAttribute("aria-label", platform);
    const icon = document.createElement("img");
    icon.src = "icons/" + key + ".svg";
    icon.alt = "";
    link.appendChild(icon);
    links.appendChild(link);
  }
  links.hidden = !links.childElementCount;
}

renderBrand(store);
document.querySelectorAll("[data-menu]").forEach(button => {
  if (button.dataset.menu === "edits" && !collections.length) button.hidden = true;
  if (button.dataset.menu === "guide" && !Object.keys(guides).length) button.hidden = true;
});
document.querySelectorAll(".feature-banner").forEach(section => {
  section.hidden = !Object.keys(guides).length;
});

document.querySelectorAll("[data-copy]").forEach((element) => {
  const key = element.dataset.copy;
  element.textContent = key === "choice" ? catalogue.second.label.toLowerCase() : catalogue[key];
});

function showInformation(profile) {
  Object.assign(store, profile);
  renderBrand(store);
  if (profile.logo && logoLink(profile.logo)) {
    document.querySelectorAll(".logo").forEach((link) => {
      const image = document.createElement("img");
      image.alt = shopName(store);
      image.referrerPolicy = "no-referrer";
      image.onload = () => link.replaceChildren(image);
      image.src = logoLink(profile.logo);
    });
  }
  if (/^#[0-9a-f]{6}$/.test(profile.accent)) {
    document.documentElement.style.setProperty("--wine", profile.accent);
  }
  const banner = document.getElementById("announcement");
  banner.textContent = profile.announcement || "";
  banner.hidden = !profile.announcement;
  const heading = document.getElementById("featuredHeading");
  if (heading && profile.heading) heading.textContent = profile.heading;

  const business = document.getElementById("business");
  const topics = {
    About: profile.about, Delivery: profile.delivery, Returns: profile.returns,
    Contact: [profile.email, profile.address].filter(Boolean).join("\n"),
  };
  for (const [title, text] of Object.entries(topics)) {
    if (!text) continue;
    const details = document.createElement("details");
    const summary = document.createElement("summary");
    summary.textContent = title;
    const paragraph = document.createElement("p");
    paragraph.textContent = text;
    details.append(summary, paragraph);
    business.append(details);
    business.hidden = false;
  }
}

if (typeof connection !== "undefined" && connection) {
  readProfile().then(showInformation).catch(() => {
    // Keep the local storefront usable if the public settings cannot load.
  });
}
