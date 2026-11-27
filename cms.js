// Shared helpers for the site and the admin page.
// Content lives in content.json. The admin page stores an unpublished draft in
// localStorage so you can preview changes before committing content.json.
const CMS_DRAFT_KEY = "nyo-cms-draft";
const CMS_VOTES_KEY = "nyo-nyang-votes";
// Folder that contains cms.js, content.json and index.html (works from /admin/ too)
const CMS_ROOT = document.currentScript ? new URL(".", document.currentScript.src).href : "";

// Resize and compress an image file to a JPEG data URL, so uploads stay small.
function cmsCompressImage(file, maxSize = 1200, quality = 0.85) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = () => {
      const img = new Image();
      img.onerror = reject;
      img.onload = () => {
        const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext("2d");
        ctx.fillStyle = "#fff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

const CMS_FALLBACK = {
  header: { title: "Meme Zone", tagline: "" },
  hero: { title: "", subtitle: "", image: "" },
  footer: { line1: "", line2: "", bg: "#ff6b9d" },
  memes: []
};

async function cmsLoad({ preview = false } = {}) {
  if (preview) {
    try {
      const draft = JSON.parse(localStorage.getItem(CMS_DRAFT_KEY));
      if (draft) return draft;
    } catch (e) { /* no draft */ }
  }
  try {
    const res = await fetch(CMS_ROOT + "content.json", { cache: "no-store" });
    if (res.ok) return await res.json();
  } catch (e) { /* offline or file:// */ }
  return structuredClone(CMS_FALLBACK);
}

// Only allow image sources we expect: uploaded data URLs, https URLs, or paths inside the repo.
// Anything else (javascript:, odd schemes, quotes) becomes an empty string.
function cmsSafeImage(src) {
  const s = String(src ?? "").trim();
  if (/^data:image\/(png|jpe?g|gif|webp);base64,[A-Za-z0-9+/=]+$/.test(s)) return s;
  if (/^https:\/\/[^\s"'<>()\\]+$/.test(s)) return s;
  if (/^(local|images)\/[A-Za-z0-9._\/-]+$/.test(s)) return s;
  return "";
}

function cmsEscape(str) {
  return String(str ?? "").replace(/[&<>"']/g, c =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function cmsNewId() {
  return "m" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}
