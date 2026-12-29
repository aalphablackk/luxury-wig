// Signup, sign-in, reset and business contact forms share one address format.
function cleanEmail(value) {
  return value.trim().toLowerCase();
}

function emailError(value) {
  const email = cleanEmail(value);
  if (!email) return "Enter your email address.";
  if (/\s/.test(email)) return "Remove spaces inside the email address.";
  const parts = email.split("@");
  if (parts.length !== 2 || !parts[0] || !parts[1]) return "Use one @ between your name and domain.";
  const [name, domain] = parts;
  if (email.length > 254 || name.length > 64) return "This email address is too long.";
  if (!/^[a-z0-9.!#$%&'*+/=?^_{}|~`-]+$/.test(name) || /^\.|\.\.|\.$/.test(name)) {
    return "Check the part before @. Avoid leading, trailing or repeated dots.";
  }
  const labels = domain.split(".");
  if (labels.length < 2 || !/^[a-z]{2,63}$/.test(labels.at(-1)) ||
      !labels.every(label => /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(label))) {
    return "Enter a complete domain such as example.com.";
  }
  return "";
}

// Match the symbols accepted by Firebase Password Policy. Spaces alone do not count.
const passwordRules = [
  ["6 or more characters", value => value.length >= 6],
  ["An uppercase letter", value => /[A-Z]/.test(value)],
  ["A lowercase letter", value => /[a-z]/.test(value)],
  ["A number", value => /[0-9]/.test(value)],
  ["A symbol such as !, @ or #", value => /[!@#$%^&*()_\-{}[\]|\\:;'"<>,.?/~`]/.test(value)],
];

function showFieldError(input, message) {
  const output = document.getElementById(input.id + "Error");
  output.textContent = message;
  input.setAttribute("aria-invalid", String(Boolean(message)));
}

function bindEmail(input) {
  input.onblur = () => {
    input.value = cleanEmail(input.value);
    showFieldError(input, emailError(input.value));
  };
  input.oninput = () => {
    if (input.getAttribute("aria-invalid") === "true") showFieldError(input, emailError(input.value));
  };
}

function checkCredentials(email, password, register = false) {
  email.value = cleanEmail(email.value);
  const invalid = emailError(email.value);
  showFieldError(email, invalid);
  let message = password.value ? "" : "Enter your password.";
  if (register && password.value && !passwordRules.every(([, check]) => check(password.value))) {
    message = "Complete the remaining requirements below.";
  }
  showFieldError(password, message);
  if (invalid) email.focus();
  else if (message) password.focus();
  return !invalid && !message;
}

function passwordChecklist(password, list) {
  const entries = passwordRules.map(([label]) => {
    const entry = document.createElement("li");
    entry.textContent = label;
    list.append(entry);
    return entry;
  });
  password.oninput = () => {
    showFieldError(password, "");
    passwordRules.forEach(([label, check], index) => {
      const ok = check(password.value);
      entries[index].textContent = (ok ? "✓ " : "○ ") + label;
      entries[index].classList.toggle("met", ok);
    });
  };
  password.oninput();
}
