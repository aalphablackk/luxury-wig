// The current owner and any selected files live only in this dashboard tab.
const backupPanel = document.getElementById("backups");
const backupStatus = document.getElementById("backupStatus");
const backupFile = document.getElementById("backupFile");
const restoreForm = document.getElementById("restoreForm");
const restorePassword = document.getElementById("restorePassword");
let backupOwner;
let preview;
let safety;

function clearBackupPreview() {
  preview = safety = null;
  document.getElementById("backupPreview").hidden = true;
  document.getElementById("backupSummary").textContent = "";
  document.getElementById("backupContents").textContent = "";
  restoreForm.reset();
  restoreForm.hidden = true;
  backupStatus.textContent = "";
}

function setBackupOwner(user) {
  clearBackupPreview();
  backupFile.value = "";
  document.getElementById("restorePanel").open = false;
  backupPanel.hidden = !user;
  backupOwner = user ? { uid: user.localId, email: user.email } : null;
  if (user) showBackupReminder();
}

function showBackupReminder(downloaded = false) {
  const key = [connection.project, shopId, backupOwner.uid, "backup-date"].join("-");
  let last = 0;
  try {
    if (downloaded) localStorage.setItem(key, String(Date.now()));
    last = Number(localStorage.getItem(key));
  } catch {
    // Private browsing may prevent the date from being saved.
  }
  const week = 7 * 24 * 60 * 60 * 1000;
  document.getElementById("backupReminder").textContent = !last || Date.now() - last >= week
    ? "Weekly reminder · Save a backup today."
    : "Last download requested on this browser · " + new Date(last).toLocaleDateString(shopLocale);
}

function downloadShop(data, purpose) {
  const file = new Blob([JSON.stringify(data)], { type: "application/json" });
  if (file.size > backupLimit) throw new Error("The shop exceeds the backup size limit.");
  const link = document.createElement("a");
  link.href = URL.createObjectURL(file);
  link.download = shopId + "-" + purpose + "-" + data.created.replace(/[:.]/g, "-") + ".json";
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(link.href), 60000);
  return link.download;
}

async function readBackupFile(file) {
  if (!file || !file.name.toLowerCase().endsWith(".json")) throw new Error("Choose a JSON backup file.");
  if (!file.size || file.size > backupLimit) throw new Error("Choose a non-empty file up to 3 MB.");
  return file.text();
}

function checkoutLabel(number) {
  return number ? "+" + number : "Disabled";
}

// Lock the controls during each operation and discard results from an expired login.
async function backupTask(message, action) {
  const owner = backupOwner;
  if (!owner || !token || backupPanel.inert) return;
  const active = () => owner === backupOwner && Boolean(token);
  backupPanel.inert = true;
  backupStatus.textContent = message;
  try {
    await action(owner, active);
  } catch (error) {
    if (!active()) return;
    if (error instanceof SyntaxError || error instanceof TypeError) {
      backupStatus.textContent = "Could not read the file or contact Firebase. Check both before retrying.";
    } else {
      backupStatus.textContent = error.message;
    }
  } finally {
    backupPanel.inert = false;
  }
}

function readCurrentShop(owner, active) {
  return captureShop(token, owner.uid, () => {
    if (!active()) return false;
    backupStatus.textContent = "Still waiting for Firebase. Retrying once…";
    return true;
  });
}

document.getElementById("downloadBackup").onclick = () => backupTask("Preparing backup…", async (owner, active) => {
  const snapshot = await readCurrentShop(owner, active);
  if (!active()) return;
  const name = downloadShop(snapshot.data, "backup");
  showBackupReminder(true);
  backupStatus.textContent = "Check your downloads for " + name;
});

backupFile.onchange = clearBackupPreview;
document.getElementById("previewBackup").onclick = () => backupTask("Checking backup…", async (owner, active) => {
  clearBackupPreview();
  backupStatus.textContent = "Checking backup…";
  const contents = await readBackupFile(backupFile.files[0]);
  if (!active()) return;
  const data = validateBackup(JSON.parse(contents));
  const current = await readCurrentShop(owner, active);
  if (!active()) return;
  preview = { data, current };
  document.getElementById("backupSummary").textContent = [
    data.branding.name + " · " + new Date(data.created).toLocaleString(shopLocale),
    data.published.length + " published · " + data.drafts.length + " drafts",
    "WhatsApp now · " + checkoutLabel(current.data.whatsapp),
    "After restore · " + checkoutLabel(data.whatsapp),
    "This replaces all saved products and shop settings. Unsaved edits will be lost.",
  ].join("\n");
  document.getElementById("backupContents").textContent = JSON.stringify(data, null, 2);
  document.getElementById("backupPreview").hidden = false;
  backupStatus.textContent = "Preview ready. No changes made.";
});

document.getElementById("safetyDownload").onclick = () => {
  if (!preview || !backupOwner) return;
  restoreForm.reset();
  const name = downloadShop(preview.current.data, "before-restore");
  safety = JSON.stringify(preview.current.data);
  restoreForm.hidden = false;
  backupStatus.textContent = "Keep this safety copy and select it above · " + name;
};

restoreForm.onsubmit = event => {
  event.preventDefault();
  backupTask("Verifying safety copy…", async (owner, active) => {
    const target = preview;
    const password = restorePassword.value;
    restorePassword.value = "";
    const copy = await readBackupFile(document.getElementById("safetyFile").files[0]);
    if (!active() || !target || !safety) return;
    if (copy !== safety) throw new Error("Select the matching before-restore file from this preview.");

    const verifiedAt = Date.now();
    const response = await passwordLogin(owner.email, password);
    if (!response.ok) throw new Error("Owner verification failed. Check your password or try again later.");
    const user = await response.json();
    if (!active() || target !== preview) return;
    if (user.localId !== owner.uid || await dashboardAccess(user) !== "owner") {
      throw new Error("Active owner access required.");
    }
    if (!active()) return;
    const confirmed = await confirmAction("Replace shop data?",
      "All products, drafts and branding will be replaced. WhatsApp after restore · " +
      checkoutLabel(target.data.whatsapp) + ". Check this destination before continuing.", "Restore shop");
    if (!active() || !confirmed) {
      if (active()) backupStatus.textContent = "Restore cancelled. No changes made.";
      return;
    }

    if (Date.now() - verifiedAt > 5 * 60 * 1000) {
      throw new Error("Confirmation expired. Verify your password again.");
    }
    document.querySelector("main").inert = true;
    try {
      await replaceShop(target.data, target.current.versions, user.idToken);
      if (active()) {
        signOut();
        notice.textContent = "Shop restored. Sign in again to review products and verify WhatsApp.";
      }
    } catch (error) {
      clearBackupPreview();
      if (error instanceof TypeError || error.name === "TimeoutError") {
        throw new Error("Restore unconfirmed. Reload and check the shop before retrying.");
      }
      throw error;
    } finally {
      document.querySelector("main").inert = false;
    }
  });
};
