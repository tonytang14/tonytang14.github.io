(function () {
  const form = document.querySelector(".contact-form");
  const nextInput = document.querySelector('input[name="_next"]');
  const successMessage = document.querySelector(".contact-success");

  if (nextInput && window.location.href.startsWith("http")) {
    const returnUrl = new URL(window.location.href);
    returnUrl.search = "?sent=1";
    nextInput.value = returnUrl.toString();
  }

  if (new URLSearchParams(window.location.search).get("sent") === "1" && successMessage) {
    successMessage.hidden = false;
    if (form) {
      form.reset();
    }
  }

  const attachment = form?.querySelector("#contact-attachment");
  const hint = form?.querySelector("#contact-attachment-hint");
  const clearFiles = form?.querySelector(".contact-clear-files");
  if (!attachment || !hint || !clearFiles) return;

  const defaultHint = hint.textContent;
  const maxBytes = 10_000_000;

  function updateAttachments() {
    const files = Array.from(attachment.files);
    const totalBytes = files.reduce((sum, file) => sum + file.size, 0);
    const error = totalBytes > maxBytes
      ? "Attachments exceed 10 MB. Choose fewer or smaller files."
      : "";

    attachment.setCustomValidity(error);
    attachment.setAttribute("aria-invalid", String(Boolean(error)));
    hint.textContent = error || defaultHint;
    clearFiles.hidden = !files.length;
  }

  attachment.addEventListener("change", updateAttachments);
  clearFiles.addEventListener("click", () => {
    attachment.value = "";
    updateAttachments();
    attachment.focus();
  });
  form.addEventListener("reset", () => queueMicrotask(updateAttachments));
  updateAttachments();
})();
