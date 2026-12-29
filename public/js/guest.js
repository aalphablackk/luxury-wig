// Hosted visitors can shop locally without an anonymous account.
// The SDK owns the anonymous session. Never copy tokens into shopping data.
let guestRecord;
let guestPendingKey;
let savingGuest = false;

function guestNotice(text) {
  const status = byId("guestStatus");
  status.hidden = false;
  status.textContent = text;
}

function loadLibrary(part) {
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    // Download together, then execute in insertion order (app before auth).
    script.async = false;
    script.src = "demo-sdk/firebase-" + part + "-compat.js";
    script.onload = resolve;
    script.onerror = reject;
    document.head.appendChild(script);
  });
}

async function guestSession() {
  await Promise.all(["app", "auth", "firestore"].map(loadLibrary));
  const demo = connection.project === "demo-bceehairluxe";
  let config = { projectId: connection.project, apiKey: "demo-key", authDomain: connection.project + ".firebaseapp.com" };
  if (!demo) {
    const response = await fetch("/__/firebase/init.json", { redirect: "error", cache: "no-store" });
    if (!response.ok) throw new Error("Missing Hosting configuration");
    config = await response.json();
    if (config.projectId !== connection.project || !config.apiKey) throw new Error("Unexpected project");
  }
  const app = firebase.initializeApp(config, shopId + (demo ? "-demo" : "-shop"));
  const auth = app.auth();
  const database = app.firestore();
  if (demo) {
    auth.useEmulator("http://127.0.0.1:9099", { disableWarnings: true });
    database.useEmulator("127.0.0.1", 8080);
  }

  // Wait for a returning session before creating another guest.
  const existing = await new Promise((resolve, reject) => {
    const unsubscribe = auth.onAuthStateChanged((user) => {
      unsubscribe();
      resolve(user);
    }, reject);
  });
  if (!existing && !demo) return { auth, database, uid: null };
  const user = existing || (await auth.signInAnonymously()).user;
  return { auth, database, uid: user.uid };
}

function withDeadline(task) {
  let timer;
  const timeout = new Promise((resolve, reject) => {
    timer = setTimeout(() => reject(new Error("Guest connection timed out")), 4500);
  });
  return Promise.race([task, timeout]).finally(() => clearTimeout(timer));
}

function selectGuest(uid) {
  const prefix = shopId + "-guest-" + uid;
  const imported = shopId + "-guest-imported";
  const firstVisit = connection.project === "demo-bceehairluxe" && !localStorage.getItem(imported);
  bagKey = prefix + "-bag";
  savedKey = prefix + "-saved";
  guestPendingKey = prefix + "-pending";
  if (firstVisit) {
    // Adopt earlier browser selections only once, never for a later identity.
    cacheShop();
    localStorage.setItem(imported, "yes");
  } else {
    bag = restoreBag();
    saved = restoreWishlist();
  }
  refreshCounts();
}

// Keep a pending copy through reloads. An older write cannot clear a newer edit.
function queueGuestSave() {
  if (!guestRecord) return;
  try {
    localStorage.setItem(guestPendingKey, JSON.stringify({ bag, saved }));
    flushGuest();
  } catch {
    guestNotice("Shopping on this page only. Browser storage is unavailable.");
  }
}

async function flushGuest() {
  if (!guestRecord || savingGuest) return;
  savingGuest = true;
  try {
    let pending = localStorage.getItem(guestPendingKey);
    while (pending) {
      guestNotice(navigator.onLine ? "Saving guest selections…" : "Offline. Changes stay on this device.");
      const data = JSON.parse(pending);
      await guestRecord.set({ bag: restoreBag(data.bag), saved: restoreWishlist(data.saved) });
      if (localStorage.getItem(guestPendingKey) === pending) localStorage.removeItem(guestPendingKey);
      pending = localStorage.getItem(guestPendingKey);
    }
    guestNotice(shopAuth?.currentUser?.isAnonymous ? "Guest bag and wishlist saved." : "Account bag and wishlist saved.");
  } catch {
    guestNotice("Saved on this device. Reconnect or reload to retry.");
  } finally {
    savingGuest = false;
  }
}

async function startGuest() {
  try {
    const { auth, database, uid } = await withDeadline(guestSession());
    if (!uid) {
      setupAccount(auth);
      auth.onAuthStateChanged(user => {
        if (user && !changingAccount) window.location.reload();
      });
      return;
    }
    selectGuest(uid);
    guestRecord = database.doc("users/" + uid + "/shopping/current");
    auth.onAuthStateChanged((user) => {
      if (!changingAccount && user?.uid !== uid) window.location.reload();
    });
    setupAccount(auth);
    if (!auth.currentUser.isAnonymous && localStorage.getItem(importKey(uid))) {
      try {
        await withDeadline(importGuest(database, uid));
      } catch {
        guestRecord = null;
        guestNotice("Your guest items are waiting. Reconnect and reload to finish combining them.");
        return;
      }
    }
    window.addEventListener("online", flushGuest);
    window.addEventListener("offline", () => guestNotice("Offline. Changes stay on this device."));
    if (localStorage.getItem(guestPendingKey)) {
      flushGuest();
      return;
    }
    const snapshot = await withDeadline(guestRecord.get({ source: "server" }));
    // A neighbouring tab may have saved while this page was loading.
    if (localStorage.getItem(guestPendingKey)) {
      syncShop();
      flushGuest();
      return;
    }
    if (!snapshot.exists) {
      queueGuestSave();
      return;
    }
    const data = snapshot.data();
    bag = restoreBag(data.bag);
    saved = restoreWishlist(data.saved);
    cacheShop();
    refreshCounts();
    guestNotice(auth.currentUser.isAnonymous ? "Guest bag and wishlist restored." : "Account bag and wishlist restored.");
  } catch {
    guestNotice("Account sync unavailable. You can still shop on this device.");
    if (byId("account").hidden) {
      byId("account").hidden = false;
      byId("account").onclick = () => window.location.reload();
      byId("account").textContent = "Retry login";
    }
  }
}
