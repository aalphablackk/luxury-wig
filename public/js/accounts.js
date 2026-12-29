// Registration is optional. Existing accounts receive the guest's selections once.
let changingAccount = false;

function combinedLists(account, guest) {
  const rows = restoreBag(account.bag);
  for (const incoming of restoreBag(guest.bag)) {
    const current = rows.find((row) => row.id === incoming.id);
    const stock = findItem(incoming.id).option.stock;
    if (current) {
      const total = current.quantity + incoming.quantity;
      // Retain an unavailable row for review, never silently discard it.
      current.quantity = stock > 0 ? Math.min(total, stock) : total;
    } else {
      if (stock > 0) incoming.quantity = Math.min(incoming.quantity, stock);
      rows.push(incoming);
    }
  }
  const keys = restoreWishlist(account.saved);
  for (const key of restoreWishlist(guest.saved)) {
    if (!keys.includes(key)) keys.push(key);
  }
  return { bag: rows, saved: keys };
}

function importKey(uid) {
  return shopId + "-import-" + uid;
}

async function importGuest(database, uid) {
  const key = importKey(uid);
  const pending = localStorage.getItem(key);
  if (!pending) return;
  const source = JSON.parse(pending);
  const receipt = database.doc("users/" + uid + "/imports/" + source.uid);
  const target = database.doc("users/" + uid + "/shopping/current");
  // Both writes commit together. Retrying after a lost response cannot double quantities.
  await database.runTransaction(async (transaction) => {
    if ((await transaction.get(receipt)).exists) return;
    const snapshot = await transaction.get(target);
    const account = snapshot.exists ? snapshot.data() : { bag: [], saved: [] };
    transaction.set(target, combinedLists(account, source));
    transaction.set(receipt, { done: true });
  });
  localStorage.removeItem(key);
}

let shopAuth;
let adminTabOpen = false;
let customerIsAdmin = false;

function refreshSessionNav() {
  const user = shopAuth?.currentUser;
  const signedIn = user && !user.isAnonymous;
  byId("adminLink").hidden = !adminTabOpen && !customerIsAdmin;
  byId("account").hidden = !shopAuth || (adminTabOpen && !signedIn);
  byId("account").textContent = signedIn ? "My account" : "Log in";
  byId("navLogout").hidden = !signedIn && !adminTabOpen;
  byId("navLogout").onclick = async () => {
    closeMenus();
    if (!await confirmAction("Log out?", "End your shop and dashboard sessions in this browser.", "Log out")) return;
    if (signedIn) {
      if (savingGuest || localStorage.getItem(guestPendingKey)) {
        confirmAction("Still saving", "Reconnect and wait for your selections to finish saving before logging out.");
        return;
      }
      try {
        adminChannel?.postMessage("logout");
        await shopAuth.signOut();
        window.location.reload();
      } catch {
        confirmAction("Logout failed", "Please try again.");
      }
    } else {
      adminChannel?.postMessage("logout");
      adminTabOpen = false;
      refreshSessionNav();
    }
  };
}

async function setupAccount(auth) {
  shopAuth = auth;
  refreshSessionNav();
  byId("account").onclick = () => showAccount(auth);
  const user = auth.currentUser;
  if (!user || user.isAnonymous) return;
  try {
    for (const seat of ["owner", "admin"]) {
      const record = await auth.app.firestore().doc("access/" + seat).get({ source: "server" }).catch(() => null);
      if (record?.data()?.uid === user.uid && record.data().active === true && user === auth.currentUser) {
        customerIsAdmin = true;
        refreshSessionNav();
        break;
      }
    }
  } catch {
    // If permission cannot be checked, keep the dashboard shortcut hidden.
  }
}

function showAccount(auth) {
  const user = auth.currentUser;
  const guest = !user || user.isAnonymous;
  openDrawer("My account", guest ? `
    <p>Save your bag and wishlist across devices. You can still order as a guest.</p>
    <form id="accountForm">
      <label>Email<input id="customerEmail" type="email" autocomplete="email" required></label>
      <label>Password<input id="customerPassword" type="password" autocomplete="current-password" required minlength="6"></label>
      <button class="primary" type="submit">Sign in</button>
      <button class="secondary" type="submit" value="register">Create account</button>
      <button class="link" type="button" id="resetPassword">Forgot password?</button>
      <button class="secondary" type="button" id="googleLogin">Continue with Google</button>
    </form>
    <p class="note">Signing in combines your guest selections with your saved items. Duplicate quantities are limited to available stock. Review your bag before ordering.</p>`
    : '<p id="identity"></p><button class="primary" id="signOutCustomer">Sign out</button>');
  const feedback = document.createElement("p");
  feedback.setAttribute("role", "status");
  inside.appendChild(feedback);

  async function change(action) {
    if (changingAccount) return;
    if (savingGuest || localStorage.getItem(guestPendingKey)) {
      feedback.textContent = "Wait for your selections to finish saving, then try again.";
      return;
    }
    const source = { uid: user?.uid || crypto.randomUUID(), bag, saved };
    changingAccount = true;
    drawer.inert = true;
    feedback.textContent = "Checking your account…";
    try {
      const result = await action();
      if (result && result.user.uid !== source.uid && (bag.length || saved.length)) {
        localStorage.setItem(importKey(result.user.uid), JSON.stringify(source));
        if (!user) {
          localStorage.removeItem(bagKey);
          localStorage.removeItem(savedKey);
        }
      }
      window.location.reload();
    } catch (error) {
      changingAccount = false;
      drawer.inert = false;
      const messages = {
        "auth/email-already-in-use": "That email already has an account. Choose Sign in.",
        "auth/popup-closed-by-user": "Sign-in cancelled. Your selections are still here.",
        "auth/weak-password": "Choose a stronger password.",
        "auth/internal-error": "The sign-in service could not load. Retry or use email.",
      };
      feedback.textContent = messages[error.code] || "Could not complete sign-in. Check your details and try again.";
    }
  }

  if (!guest) {
    byId("identity").textContent = user.email || "Signed in";
    byId("signOutCustomer").onclick = () => change(() => auth.signOut());
    return;
  }
  const email = byId("customerEmail");
  const password = byId("customerPassword");
  byId("accountForm").onsubmit = (event) => {
    event.preventDefault();
    if (event.submitter?.value === "register") {
      if (!user) return change(() => auth.createUserWithEmailAndPassword(email.value.trim(), password.value));
      const credential = firebase.auth.EmailAuthProvider.credential(email.value.trim(), password.value);
      change(() => user.linkWithCredential(credential));
    } else {
      change(() => auth.signInWithEmailAndPassword(email.value.trim(), password.value));
    }
  };
  byId("googleLogin").onclick = () => change(async () => {
    try {
      if (!user) return await auth.signInWithPopup(new firebase.auth.GoogleAuthProvider());
      return await user.linkWithPopup(new firebase.auth.GoogleAuthProvider());
    } catch (error) {
      if (error.code !== "auth/credential-already-in-use" || !error.credential) throw error;
      return auth.signInWithCredential(error.credential);
    }
  });
  byId("resetPassword").onclick = async () => {
    if (!email.reportValidity()) return;
    try {
      await auth.sendPasswordResetEmail(email.value.trim());
      feedback.textContent = "If the account exists, check your email for the reset link.";
    } catch {
      feedback.textContent = "Could not request a reset. Check your email and connection.";
    }
  };
}

if (adminChannel) {
  adminChannel.onmessage = event => {
    if (!["active", "inactive"].includes(event.data)) return;
    adminTabOpen = event.data === "active";
    refreshSessionNav();
  };
  window.addEventListener("pageshow", () => {
    adminTabOpen = false;
    refreshSessionNav();
    adminChannel.postMessage("check");
  });
}
