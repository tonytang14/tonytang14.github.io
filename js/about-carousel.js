(function () {
  const carousel = document.querySelector(".about-photo-wrap");
  const frame = carousel.querySelector(".about-photo");
  const photos = [...frame.querySelectorAll("img")];
  const controls = carousel.querySelector(".photo-controls");
  const dotGroup = controls.querySelector(".photo-dots");
  const spacing = 360 / photos.length;
  let current = 0;
  let turn = 0;

  const dots = photos.map((photo, index) => {
    photo.style.setProperty("--photo-offset", `${index * spacing}deg`);
    const button = document.createElement("button");
    button.type = "button";
    button.setAttribute("aria-label", `Show photo ${index + 1} of ${photos.length}: ${photo.alt}`);
    button.addEventListener("click", () => show(index));
    dotGroup.append(button);
    return button;
  });

  function show(index) {
    if (index === current) return;
    // Keep the angle continuous across the last/first boundary, including dot clicks.
    let steps = index - current;
    if (Math.abs(steps) > photos.length / 2) steps -= Math.sign(steps) * photos.length;
    turn -= steps * spacing;
    frame.style.setProperty("--photo-turn", `${turn}deg`);

    photos[current].setAttribute("aria-hidden", "true");
    dots[current].removeAttribute("aria-current");
    current = (index + photos.length) % photos.length;
    photos[current].removeAttribute("aria-hidden");
    dots[current].setAttribute("aria-current", "true");
  }

  controls.querySelector(".photo-prev").addEventListener("click", () => show(current - 1));
  controls.querySelector(".photo-next").addEventListener("click", () => show(current + 1));
  controls.addEventListener("keydown", (event) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    show(current + (event.key === "ArrowLeft" ? -1 : 1));
    if (dotGroup.contains(event.target)) dots[current].focus();
  });

  let start;
  frame.addEventListener("pointerdown", (event) => {
    if (!event.isPrimary || event.button !== 0) return;
    start = { x: event.clientX, y: event.clientY };
    frame.setPointerCapture(event.pointerId);
  });
  frame.addEventListener("pointerup", (event) => {
    if (!event.isPrimary || !start) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    start = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) show(current + (dx < 0 ? 1 : -1));
  });
  frame.addEventListener("pointercancel", () => { start = null; });

  dots[current].setAttribute("aria-current", "true");
  controls.hidden = false;
})();
