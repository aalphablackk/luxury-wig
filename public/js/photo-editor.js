// Cloudinary handles its own login. No API secret or unsigned preset is needed.
const cloudInput = document.getElementById("cloudName");
const mainPhotos = document.getElementById("mainPhotos");
const photoHint = document.getElementById("photoHint");
let libraryReady;
let activePicker;
let library;
let libraryCloud;

function loadMediaLibrary() {
  if (window.cloudinary?.openMediaLibrary) return Promise.resolve();
  if (!libraryReady) {
    libraryReady = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "https://media-library.cloudinary.com/global/all.js";
      script.onload = resolve;
      script.onerror = () => {
        libraryReady = null;
        reject(new Error("Cloudinary unavailable"));
      };
      document.head.append(script);
    });
  }
  return libraryReady;
}

async function choosePhoto(control) {
  const cloud = cloudInput.value.trim();
  if (!/^[a-z0-9_-]{1,60}$/i.test(cloud)) {
    cloudInput.focus();
    photoHint.textContent = "Enter the cloud name from your Cloudinary console first.";
    return;
  }
  const session = token;
  control.disabled = true;
  try {
    await loadMediaLibrary();
    if (!token || token !== session || !control.isConnected || itemForm.hidden) return;
    try { localStorage.setItem("shop-photo-cloud", cloud); } catch {}
    activePicker = control;
    if (library && libraryCloud === cloud) {
      library.show();
    } else {
      libraryCloud = cloud;
      library = window.cloudinary.openMediaLibrary({
        cloud_name: cloud, multiple: false, insert_caption: "Use photo",
      }, {
        insertHandler(result) {
          if (!token || itemForm.hidden || !activePicker?.isConnected || cloud !== libraryCloud) return;
          const asset = result.assets?.[0];
          if (asset?.resource_type !== "image" || cloudOfPhoto(asset.secure_url) !== cloud) {
            confirmAction("Choose a public image", "Select a JPG, PNG, WebP, AVIF or HEIC photo from this cloud.");
            return;
          }
          const input = activePicker.closest(".photoField").querySelector("input");
          input.value = asset.secure_url;
          input.dispatchEvent(new Event("change"));
          activePicker = null;
        },
      });
    }
  } catch {
    confirmAction("Could not open Cloudinary", "You can paste the original HTTPS image URL from your Media Library instead.");
  } finally {
    control.disabled = false;
  }
}

function photoField(title, key, initial = "", isMainFront = false) {
  const field = document.createElement("div");
  field.className = "photoField";
  field.innerHTML = `
    <label><span></span><input type="url" maxlength="600" placeholder="Paste Cloudinary URL"></label>
    <img hidden alt="">
    <div class="row">
      <button type="button" class="link">Upload or choose</button>
      <button type="button" class="link" hidden>Remove</button>
    </div>
    <small role="status"></small>`;
  const input = field.querySelector("input");
  const status = field.querySelector("small");
  const [choose, remove] = field.querySelectorAll("button");
  field.querySelector("span").textContent = title;
  input.dataset.photo = key;
  input.value = initial;
  choose.onclick = () => choosePhoto(choose);
  remove.onclick = () => {
    input.value = "";
    preview();
    input.focus();
  };
  function preview() {
    const value = input.value.trim();
    const url = cloudPhoto(value);
    const image = new Image();
    image.hidden = true;
    image.alt = title;
    field.querySelector("img").replaceWith(image);
    remove.hidden = !value;
    input.dataset.ready = "";
    if (isMainFront) {
      pictureMenu.required = catalogue.useSamples && !value;
      pictureMenu.disabled = Boolean(value);
      pictureMenu.onchange();
    }
    if (!value) {
      status.textContent = "";
      return;
    }
    if (!url) {
      status.textContent = "Use an original public Cloudinary image URL.";
      return;
    }
    status.textContent = "Checking photo…";
    image.onload = () => {
      if (!field.contains(image)) return;
      image.hidden = false;
      input.dataset.ready = value;
      status.textContent = "Ready";
    };
    image.onerror = () => {
      if (field.contains(image)) status.textContent = "Could not load this photo. Check the URL or replace it.";
    };
    image.src = url;
  }
  input.oninput = input.onchange = preview;
  preview();
  return field;
}

function editPhotos(item) {
  activePicker = null;
  let savedCloud = "";
  try { savedCloud = localStorage.getItem("shop-photo-cloud") || ""; } catch {}
  cloudInput.value = cloudOfPhoto(item?.frontPhoto) || savedCloud;
  photoHint.textContent = "Use your cloud name only. Sign in to Cloudinary when prompted. Removing a photo here leaves the original in Cloudinary.";
  mainPhotos.replaceChildren(
    photoField("Front photo", "frontPhoto", item?.frontPhoto, true),
    photoField("Back photo (optional)", "backPhoto", item?.backPhoto)
  );
}
