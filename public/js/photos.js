// Keep original Cloudinary URLs in Firestore. Deliver smaller WebP copies.
function cloudOfPhoto(value) {
  if (typeof value !== "string" || value.length > 600) return "";
  const match = value.match(/^https:\/\/res[.]cloudinary[.]com\/([a-z0-9_-]+)\/image\/upload\/(?:v[0-9]+\/)?([a-zA-Z0-9._%~-]+\/)*[a-zA-Z0-9._%~-]+[.](?:jpg|jpeg|png|webp|avif|heic|heif)$/i);
  if (!match || value.trim() !== value || /%(?!20)/i.test(value)) return "";
  return new URL(value).href === value ? match[1] : "";
}

function cloudPhoto(value) {
  if (!cloudOfPhoto(value)) return "";
  return value.replace("/image/upload/", "/image/upload/c_limit,w_1200,h_1600,q_auto,f_webp/");
}
