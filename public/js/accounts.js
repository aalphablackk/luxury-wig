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
let stopRoleChecks = () => {};

// Create the shortcut only for a server-confirmed role on this shop account.
function watchDashboardAccess(auth) {
  stopRoleChecks();
  const user = auth.currentUser;
  if (!user || user.isAnonymous) return;

  const roles = new Set();
  const link = document.createElement("a");
  link.id = "adminLink";
  link.href = "/admin";
  link.textContent = "Admin dashboard";
  let watching = true;

  function update(seat, snapshot) {
    if (!watching) return;
    const role = snapshot?.data();
    if (role?.uid === user.uid && role.active === true &&
        !snapshot.metadata.fromCache && !snapshot.metadata.hasPendingWrites) {
      roles.add(seat);
    } else {
      roles.delete(seat);
    }
    if (roles.size && auth.currentUser === user) {
      if (!link.isConnected) byId("sessionNav").prepend(link);
    } else link.remove();
  }

  const listeners = ["owner", "admin"].map(seat =>
    auth.app.firestore().doc("access/" + seat).onSnapshot(
      { includeMetadataChanges: true },
      snapshot => update(seat, snapshot),
      () => update(seat, null)
    )
  );
  stopRoleChecks = () => {
    watching = false;
    link.remove();
    listeners.forEach(unsubscribe => unsubscribe());
  };
}

window.addEventListener("pagehide", () => stopRoleChecks());
window.addEventListener("pageshow", event => {
  if (event.persisted && shopAuth) watchDashboardAccess(shopAuth);
});

function setupAccount(auth) {
  shopAuth = auth;
  const user = auth.currentUser;
  const signedIn = user && !user.isAnonymous;
  const account = byId("account");
  account.hidden = false;
  account.textContent = signedIn ? "My account" : "Log in";
  account.onclick = () => showAccount(auth);
  byId("navLogout").hidden = !signedIn;
  if (!signedIn) return;

  watchDashboardAccess(auth);
  auth.onAuthStateChanged(current => {
    if (current?.uid !== user.uid) stopRoleChecks();
  });
  byId("navLogout").onclick = () => logOut(auth);
}

async function logOut(auth) {
  if (changingAccount) return;
  const pending = savingGuest || localStorage.getItem(guestPendingKey);
  const message = "End your shop and dashboard sessions in this browser." +
    (pending ? " Unsynced selections will stay on this device until you sign in again." : "");
  if (!await confirmAction("Log out?", message, "Log out")) return;
  changingAccount = true;
  try {
    adminChannel?.postMessage("logout");
    await auth.signOut();
    window.location.reload();
  } catch {
    changingAccount = false;
    confirmAction("Logout failed", "Please try again.");
  }
}

function showAccount(auth) {
  const user = auth.currentUser;
  const guest = !user || user.isAnonymous;
  openDrawer("My account", guest ? `
    <p>Save your bag and wishlist across devices. You can still order as a guest.</p>
    <form id="accountForm" method="post" novalidate>
      <label>Email<input id="customerEmail" type="email" autocomplete="email" placeholder="name@example.com" maxlength="254" aria-describedby="customerEmailError" required></label>
      <small class="fieldError" id="customerEmailError" role="alert"></small>
      <label>Password<input id="customerPassword" type="password" autocomplete="current-password" aria-describedby="customerPasswordError passwordChecks" required></label>
      <small class="fieldError" id="customerPasswordError" role="alert"></small>
      <div id="newPasswordHelp" hidden>
        <strong>Your password needs</strong>
        <ul id="passwordChecks"></ul>
      </div>
      <button class="primary" type="submit" id="submitAccount">Sign in</button>
      <button class="secondary" type="button" id="changeMode">Create account</button>
      <button class="link" type="button" id="resetPassword">Forgot password?</button>
      <button class="secondary" type="button" id="googleLogin">Continue with Google</button>
    </form>
    <p class="note">Signing in combines your guest selections with your saved items. Duplicate quantities are limited to available stock. Review your bag before ordering.</p>`
    : '<p id="identity"></p><button class="primary" id="signOutCustomer">Sign out</button>');
  const feedback = document.createElement("p");
  feedback.setAttribute("role", "status");
  feedback.className = "accountNotice";
  if (guest) byId("submitAccount").before(feedback);
  else inside.appendChild(feedback);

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
        "auth/email-already-in-use": "This email is already registered. Sign in or reset your password.",
        "auth/account-exists-with-different-credential": "Sign in with the method you originally used for this email.",
        "auth/invalid-credential": "Sign-in failed. Check your email and password.",
        "auth/user-not-found": "Sign-in failed. Check your email and password.",
        "auth/wrong-password": "Sign-in failed. Check your email and password.",
        "auth/invalid-email": "Enter a valid email address.",
        "auth/too-many-requests": "Too many attempts. Wait before trying again.",
        "auth/network-request-failed": "Check your internet connection and try again.",
        "auth/password-does-not-meet-requirements": "Check all the password requirements and try again.",
        "auth/popup-blocked": "Allow the Google sign-in window or use email.",
        "auth/popup-closed-by-user": "Sign-in cancelled. Your selections are still here.",
        "auth/weak-password": "Choose a stronger password.",
        "auth/internal-error": "The sign-in service could not load. Retry or use email.",
      };
      feedback.textContent = messages[error.code] || "Could not complete sign-in. Check your details and try again.";
    }
  }

  if (!guest) {
    byId("identity").textContent = user.email || "Signed in";
    byId("signOutCustomer").onclick = () => logOut(auth);
    return;
  }
  const email = byId("customerEmail");
  const password = byId("customerPassword");
  let registering = false;
  bindEmail(email);
  passwordChecklist(password, byId("passwordChecks"));
  byId("changeMode").onclick = () => {
    registering = !registering;
    feedback.textContent = "";
    byId("drawerTitle").textContent = registering ? "Create account" : "My account";
    byId("submitAccount").textContent = registering ? "Create account" : "Sign in";
    byId("changeMode").textContent = registering ? "Back to sign in" : "Create account";
    byId("newPasswordHelp").hidden = !registering;
    byId("resetPassword").hidden = registering;
    password.autocomplete = registering ? "new-password" : "current-password";
    password.value = "";
    password.oninput();
    if (email.value) password.focus();
    else email.focus();
  };
  byId("accountForm").onsubmit = (event) => {
    event.preventDefault();
    feedback.textContent = "";
    if (!checkCredentials(email, password, registering)) return;
    if (registering) {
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
    email.value = cleanEmail(email.value);
    const error = emailError(email.value);
    showFieldError(email, error);
    if (error) return email.focus();
    byId("resetPassword").disabled = true;
    try {
      await auth.sendPasswordResetEmail(email.value.trim());
      feedback.textContent = "If the account exists, check your email for the reset link.";
    } catch {
      feedback.textContent = "Could not request a reset. Check your connection and try again.";
    } finally {
      if (byId("resetPassword")) byId("resetPassword").disabled = false;
    }
  };
}
