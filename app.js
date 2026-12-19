// Continuum — light table + lightbox
(function () {
  const images = window.CONTINUUM_IMAGES || [];
  const grid = document.getElementById("grid");
  const lightbox = document.getElementById("lightbox");
  const large = document.getElementById("large");
  const caption = document.getElementById("caption");
  const count = document.getElementById("count");
  const prevBtn = document.getElementById("prev");
  const nextBtn = document.getElementById("next");
  const closeBtn = document.getElementById("close");
  const fsBtn = document.getElementById("fullscreen");

  let current = 0; // position in the displayed order
  let lastFocus = null;

  // Background choice: white (default), gold, or black.
  // Applied as data-bg on <html>; the CSS variables cascade into the lightbox,
  // including native full screen.
  const BG_KEY = "continuum-bg";
  const BG_CHOICES = ["white", "gold", "black"];
  const bgButtons = document.querySelectorAll("[data-bg-choice]");

  function setBackground(choice) {
    if (!BG_CHOICES.includes(choice)) choice = "white";
    document.documentElement.dataset.bg = choice;
    bgButtons.forEach((b) => {
      b.setAttribute("aria-pressed", String(b.dataset.bgChoice === choice));
    });
    try {
      localStorage.setItem(BG_KEY, choice);
    } catch (e) {
      // Storage may be unavailable (e.g. some file:// setups); the choice still applies this visit.
    }
  }

  bgButtons.forEach((b) => {
    b.addEventListener("click", () => setBackground(b.dataset.bgChoice));
  });

  let savedBg = "white";
  try {
    savedBg = localStorage.getItem(BG_KEY) || "white";
  } catch (e) {}
  setBackground(savedBg);

  // Display order: a shuffled list of indices into `images`.
  // Randomised on every page load and whenever the Shuffle button is pressed.
  function shuffledOrder() {
    const idx = images.map((_, i) => i);
    for (let i = idx.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [idx[i], idx[j]] = [idx[j], idx[i]];
    }
    return idx;
  }

  let order = shuffledOrder();

  // Build the light table from the current order
  function renderGrid() {
    grid.replaceChildren();
    order.forEach((imageIndex, pos) => {
      const item = images[imageIndex];
      const li = document.createElement("li");
      const btn = document.createElement("button");
      btn.type = "button";
      btn.setAttribute("aria-label", `Open ${item.title || "image " + (pos + 1)}`);

      const img = document.createElement("img");
      img.src = item.thumb || item.src;
      img.alt = item.alt || item.title || "";
      img.loading = "lazy";
      img.decoding = "async";

      btn.appendChild(img);
      btn.addEventListener("click", () => open(pos, btn));
      li.appendChild(btn);
      grid.appendChild(li);
    });
  }

  function show(pos) {
    current = (pos + images.length) % images.length;
    const item = images[order[current]];
    large.src = item.src;
    large.alt = item.alt || item.title || "";
    caption.textContent = item.title || "";
    count.textContent = `${current + 1} / ${images.length}`;
  }

  function open(pos, trigger) {
    lastFocus = trigger || document.activeElement;
    show(pos);
    lightbox.classList.remove("ui-hidden");
    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
    closeBtn.focus();
  }

  function close() {
    if (document.fullscreenElement) {
      document.exitFullscreen();
    }
    lightbox.hidden = true;
    large.removeAttribute("src");
    document.body.style.overflow = "";
    if (lastFocus) lastFocus.focus();
  }

  // Reshuffle the grid. If the lightbox is open, keep showing the same image.
  function shuffle() {
    const shownImage = order[current];
    order = shuffledOrder();
    renderGrid();
    if (isOpen()) {
      show(order.indexOf(shownImage));
    }
  }

  // Full screen the lightbox when it's open, otherwise the whole page.
  // Exits whatever is currently full screen.
  function toggleFullscreen() {
    if (document.fullscreenElement) {
      document.exitFullscreen();
      return;
    }
    const target = isOpen() ? lightbox : document.documentElement;
    if (target.requestFullscreen) {
      target.requestFullscreen().catch(() => {});
    }
  }

  function isOpen() {
    return !lightbox.hidden;
  }

  renderGrid();

  document.querySelectorAll("[data-shuffle]").forEach((b) => {
    b.addEventListener("click", shuffle);
  });

  closeBtn.addEventListener("click", close);
  prevBtn.addEventListener("click", () => show(current - 1));
  nextBtn.addEventListener("click", () => show(current + 1));
  fsBtn.addEventListener("click", toggleFullscreen);
  document.querySelectorAll("[data-fullscreen-toggle]").forEach((b) => {
    b.addEventListener("click", toggleFullscreen);
  });

  // On phones the photo fills the screen, so a tap toggles the controls.
  // On larger screens, clicking the backdrop closes the lightbox.
  const isPhone = () => window.matchMedia("(max-width: 600px)").matches;

  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) {
      close();
    } else if (e.target.classList.contains("lightbox-stage") || e.target === large) {
      if (isPhone()) {
        lightbox.classList.toggle("ui-hidden");
      } else if (e.target.classList.contains("lightbox-stage")) {
        close();
      }
    }
  });

  // Swipe left or right to change image (phones)
  let touchX = null;
  let touchY = null;
  lightbox.addEventListener("touchstart", (e) => {
    touchX = e.touches[0].clientX;
    touchY = e.touches[0].clientY;
  }, { passive: true });
  lightbox.addEventListener("touchend", (e) => {
    if (touchX === null) return;
    const dx = e.changedTouches[0].clientX - touchX;
    const dy = e.changedTouches[0].clientY - touchY;
    touchX = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) {
      show(dx < 0 ? current + 1 : current - 1);
    }
  }, { passive: true });

  // iPhones can't full screen a web page, so hide the Full screen buttons there.
  const fsSupported =
    !!(document.fullscreenEnabled || document.webkitFullscreenEnabled) &&
    !/iPhone|iPod/.test(navigator.userAgent);
  if (!fsSupported) {
    fsBtn.hidden = true;
    document.querySelectorAll("[data-fullscreen-toggle]").forEach((b) => {
      b.hidden = true;
    });
  }

  document.addEventListener("keydown", (e) => {
    if (!isOpen()) return;
    if (e.key === "Escape") {
      // When in native fullscreen, the browser uses Esc to leave fullscreen first.
      if (!document.fullscreenElement) close();
    } else if (e.key === "ArrowLeft") {
      show(current - 1);
    } else if (e.key === "ArrowRight") {
      show(current + 1);
    } else if (e.key === "f" || e.key === "F") {
      toggleFullscreen();
    }
  });

  // Keep every full screen button label in sync
  document.addEventListener("fullscreenchange", () => {
    const label = document.fullscreenElement ? "Exit full screen" : "Full screen";
    fsBtn.setAttribute("aria-label", label);
    fsBtn.title = label;
    document.querySelectorAll("[data-fullscreen-toggle]").forEach((b) => {
      b.setAttribute("aria-label", label);
      b.title = label;
    });
  });
})();
