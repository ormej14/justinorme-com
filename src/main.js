const dialog = document.querySelector("#sample-dialog");
const openButton = document.querySelector("#open-sample");
const form = document.querySelector("#sample-form");
const confirmCard = document.querySelector("#confirm-card");
const summaryEl = document.querySelector("#request-summary");
const copyButton = document.querySelector("#copy-request");
const emailLink = document.querySelector("#email-request");
const copyStatus = document.querySelector("#copy-status");
const editButton = document.querySelector("#edit-request");
const JUSTIN_EMAIL = "justinormetouring@gmail.com";

const fields = {
  churchName: {
    input: document.querySelector("#church-name"),
    error: document.querySelector("#church-name-error"),
    message: "Please enter the church name.",
  },
  email: {
    input: document.querySelector("#email"),
    error: document.querySelector("#email-error"),
    message: "Please enter a valid email address.",
  },
  streamLink: {
    input: document.querySelector("#stream-link"),
    error: document.querySelector("#stream-link-error"),
    message: "Please enter a public livestream link, starting with https://.",
  },
};

function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function isValidUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

function setError(field, message) {
  field.input.setAttribute("aria-invalid", message ? "true" : "false");
  field.error.hidden = !message;
  field.error.textContent = message || "";
}

function validate() {
  let firstInvalid = null;
  const churchName = fields.churchName.input.value.trim();
  const email = fields.email.input.value.trim();
  const streamLink = fields.streamLink.input.value.trim();

  setError(fields.churchName, churchName ? "" : fields.churchName.message);
  setError(fields.email, isValidEmail(email) ? "" : fields.email.message);
  setError(fields.streamLink, isValidUrl(streamLink) ? "" : fields.streamLink.message);

  for (const field of Object.values(fields)) {
    if (field.input.getAttribute("aria-invalid") === "true" && !firstInvalid) {
      firstInvalid = field.input;
    }
  }

  if (firstInvalid) {
    firstInvalid.focus();
    return null;
  }

  return { churchName, email, streamLink };
}

function resetDialog() {
  form.hidden = false;
  confirmCard.hidden = true;
  copyStatus.textContent = "";
}

openButton.addEventListener("click", () => {
  resetDialog();
  dialog.showModal();
  fields.churchName.input.focus();
});

dialog.addEventListener("close", resetDialog);

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const data = validate();
  if (!data) return;

  const summary = [
    "Free Monday sample request",
    `To: ${JUSTIN_EMAIL}`,
    `Church: ${data.churchName}`,
    `Email: ${data.email}`,
    `Livestream: ${data.streamLink}`,
  ].join("\n");

  summaryEl.textContent = summary;
  emailLink.href = `mailto:${JUSTIN_EMAIL}?subject=${encodeURIComponent(
    `Free Monday sample — ${data.churchName}`,
  )}&body=${encodeURIComponent(summary)}`;

  form.hidden = true;
  confirmCard.hidden = false;
  copyStatus.textContent = "";
});

copyButton.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(summaryEl.textContent);
    copyStatus.textContent = "Copied. Paste this into an email to justinormetouring@gmail.com.";
  } catch {
    copyStatus.textContent = "Copy didn’t work in this browser. You can still select the note above.";
  }
});

editButton.addEventListener("click", () => {
  confirmCard.hidden = true;
  form.hidden = false;
  fields.churchName.input.focus();
});

for (const field of Object.values(fields)) {
  field.input.addEventListener("input", () => {
    if (field.input.getAttribute("aria-invalid") === "true") {
      validate();
    }
  });
}
