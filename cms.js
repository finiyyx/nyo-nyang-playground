// Shared helpers for the site and the admin page.
// Content lives in content.json. The admin page stores an unpublished draft in
// localStorage so you can preview changes before committing content.json.
const CMS_DRAFT_KEY = "nyo-cms-draft";
const CMS_VOTES_KEY = "nyo-nyang-votes";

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
    const res = await fetch("content.json", { cache: "no-store" });
    if (res.ok) return await res.json();
  } catch (e) { /* offline or file:// */ }
  return structuredClone(CMS_FALLBACK);
}

function cmsEscape(str) {
  return String(str ?? "").replace(/[&<>"']/g, c =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function cmsNewId() {
  return "m" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}
