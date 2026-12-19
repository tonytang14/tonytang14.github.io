(function () {
  const dialog = document.querySelector(".zoom-dialog");
  if (!dialog?.showModal) return;

  const media = dialog.querySelector("img, iframe");
  const openLink = dialog.querySelector(".zoom-open");
  const close = dialog.querySelector(".zoom-close");
  const smallScreen = window.matchMedia("(max-width: 900px)");
  const viewport = dialog.querySelector(".image-viewport");
  const imageButton = dialog.querySelector(".zoom-image");

  function magnify(enlarged, x = 0.5, y = 0.5) {
    imageButton.classList.toggle("is-enlarged", enlarged);
    imageButton.setAttribute("aria-label", enlarged ? "Zoom out" : "Zoom in");
    // Keep the selected part of the drawing in view as its size changes.
    viewport.scrollLeft = viewport.scrollWidth * x - viewport.clientWidth / 2;
    viewport.scrollTop = viewport.scrollHeight * y - viewport.clientHeight / 2;
  }

  imageButton?.addEventListener("click", (event) => {
    const { left, top, width, height } = media.getBoundingClientRect();
    const enlarge = !imageButton.classList.contains("is-enlarged");
    if (event.detail === 0) magnify(enlarge);
    else magnify(enlarge, (event.clientX - left) / width, (event.clientY - top) / height);
  });
  if (imageButton) {
    media.addEventListener("load", () => magnify(smallScreen.matches));
  }

  document.querySelectorAll(".image-zoom-trigger, .pdf-zoom-trigger").forEach((trigger) => {
    trigger.addEventListener("click", (event) => {
      if (trigger.matches("a")) {
        // Keep native link behavior on phones and for opening a separate tab.
        if (smallScreen.matches || !navigator.pdfViewerEnabled ||
            event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        media.title = trigger.querySelector("img").alt;
        media.src = trigger.href + "#page=1&view=FitH&navpanes=0";
        openLink.href = trigger.href;
        openLink.textContent = media.title;
      } else {
        media.src = trigger.dataset.zoomSrc;
        media.alt = trigger.dataset.zoomAlt;
      }
      dialog.showModal();
    });
  });

  close.addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target !== dialog) return;
    const { left, right, top, bottom } = dialog.getBoundingClientRect();
    if (event.clientX < left || event.clientX > right ||
        event.clientY < top || event.clientY > bottom) dialog.close();
  });
  dialog.addEventListener("close", () => media.removeAttribute("src"));
})();
