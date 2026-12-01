/*
 * Gardawatch Certificate Portal — data layer
 * -------------------------------------------------
 * Storage is localStorage for this prototype so it runs with no backend.
 * Every function below is async and only touches this file, so swapping
 * the body of each function for a fetch() call to your Supabase project
 * (or a Discord-bot API) later does not require changing apply.html or
 * portal.html at all.
 */

const STORAGE_KEY = "gardawatch_certificate_applications";
const OFFICER_KEY = "gardawatch_officer_session";

function readAll() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  } catch (e) {
    return [];
  }
}

function writeAll(list) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
}

function pad(n) { return String(n).padStart(3, "0"); }

function nextReference() {
  const year = new Date().getFullYear();
  const all = readAll().filter(a => a.reference.startsWith(String(year)));
  return `${year}-${pad(all.length + 1)}`;
}

function formatDate(d) {
  const months = ["January","February","March","April","May","June","July",
    "August","September","October","November","December"];
  const dt = new Date(d);
  return `${dt.getDate()} ${months[dt.getMonth()]} ${dt.getFullYear()}`;
}

const DB = {
  async submitApplication({ robloxUsername, robloxId, purpose, otherSpecify }) {
    const record = {
      reference: nextReference(),
      robloxUsername: robloxUsername.trim(),
      robloxId: robloxId.trim(),
      purpose,
      otherSpecify: otherSpecify ? otherSpecify.trim() : "",
      status: "pending",
      submittedAt: new Date().toISOString(),
      officerUsername: "",
      officerRank: "",
      officerNotes: "",
      decidedAt: null
    };
    const all = readAll();
    all.unshift(record);
    writeAll(all);
    return record;
  },

  async getByReference(reference) {
    return readAll().find(a => a.reference === reference.trim()) || null;
  },

  async listPending() {
    return readAll().filter(a => a.status === "pending")
      .sort((a, b) => new Date(a.submittedAt) - new Date(b.submittedAt));
  },

  async listAll() {
    return readAll().sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt));
  },

  async decide(reference, { status, officerUsername, officerRank, officerNotes }) {
    const all = readAll();
    const idx = all.findIndex(a => a.reference === reference);
    if (idx === -1) throw new Error("Application not found");
    all[idx] = {
      ...all[idx],
      status,
      officerUsername: officerUsername.trim(),
      officerRank: officerRank.trim(),
      officerNotes: officerNotes ? officerNotes.trim() : "",
      decidedAt: new Date().toISOString()
    };
    writeAll(all);
    return all[idx];
  }
};

const OfficerSession = {
  isSignedIn() { return sessionStorage.getItem(OFFICER_KEY) === "1"; },
  signIn() { sessionStorage.setItem(OFFICER_KEY, "1"); },
  signOut() { sessionStorage.removeItem(OFFICER_KEY); }
};

// Prototype passcode gate only — this is NOT real auth. For production, wire
// the officer portal up to the same login your Discord bot / Supabase project
// already uses (see README.md).
const OFFICER_PASSCODE = "GARDA2026";

function purposeLabel(a) {
  if (a.purpose === "OTHER" && a.otherSpecify) return `OTHER — ${a.otherSpecify}`;
  return a.purpose;
}

function escapeHtml(str) {
  return String(str ?? "").replace(/[&<>"']/g, c => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[c]));
}
