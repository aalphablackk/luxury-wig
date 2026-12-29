// The browser handles keyboard focus and Escape. Only the named action proceeds.
function confirmAction(title, message, action) {
  const dialog = document.createElement("dialog");
  dialog.className = "confirmation";
  dialog.setAttribute("aria-labelledby", "confirmTitle");
  dialog.setAttribute("aria-describedby", "confirmMessage");
  dialog.innerHTML = `
    <h2 id="confirmTitle"></h2>
    <p id="confirmMessage"></p>
    <form method="dialog">
      <button value="cancel" autofocus>Cancel</button>
      <button value="confirm" class="primary"></button>
    </form>`;
  dialog.querySelector("h2").textContent = title;
  dialog.querySelector("p").textContent = message;
  dialog.querySelector(".primary").textContent = action || "Done";
  if (!action) dialog.querySelector("[value=cancel]").remove();
  document.body.append(dialog);
  return new Promise((resolve) => {
    dialog.onclose = () => {
      dialog.remove();
      resolve(dialog.returnValue === "confirm");
    };
    dialog.showModal();
  });
}
