(() => {
  const anchor = document.body.dataset.anchor;
  if (anchor) {
    requestAnimationFrame(() => document.getElementById(anchor)?.scrollIntoView());
  }

  const filters = [...document.querySelectorAll(".filter")];
  const cards = [...document.querySelectorAll(".project-card")];
  filters.forEach(button => button.addEventListener("click", () => {
    filters.forEach(item => item.classList.toggle("active", item === button));
    const chosen = button.dataset.filter;
    cards.forEach(card => card.classList.toggle("hidden", chosen !== "all" && card.dataset.category !== chosen));
  }));

  // Load video only when a project enters the viewport; avoids downloading all reels at once.
  const media = document.querySelectorAll(".project-media video");
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) {
        const video = entry.target;
        if (video.readyState === 0) video.load();
        observer.unobserve(video);
      }
    }), { rootMargin: "160px" });
    media.forEach(video => observer.observe(video));
  } else media.forEach(video => video.load());

  media.forEach(video => {
    const projectMedia = video.closest(".project-media");
    video.addEventListener("loadedmetadata", () => {
      if (!video.videoWidth || !video.videoHeight) return;
      projectMedia.style.aspectRatio = `${video.videoWidth} / ${video.videoHeight}`;
      const ratio = projectMedia.querySelector(".video-ratio");
      if (ratio) {
        const divisor = (a, b) => b ? divisor(b, a % b) : a;
        const factor = divisor(video.videoWidth, video.videoHeight);
        ratio.textContent = `${video.videoWidth / factor}:${video.videoHeight / factor}`;
        projectMedia.classList.add("has-metadata");
      }
    }, { once: true });
    video.addEventListener("loadeddata", () => projectMedia.classList.add("has-video"), { once: true });
    video.addEventListener("error", () => projectMedia.classList.remove("has-video"));
    const card = video.closest(".project-card");
    card.querySelector(".project-open").addEventListener("mouseenter", () => {
      if (window.matchMedia("(hover:hover)").matches && video.readyState >= 2) video.play().catch(() => {});
    });
    card.querySelector(".project-open").addEventListener("mouseleave", () => { video.pause(); video.currentTime = 0; });
  });

  const modal = document.querySelector(".video-modal");
  const modalVideo = modal.querySelector("video");
  const closeModal = () => { modal.classList.remove("open"); modal.setAttribute("aria-hidden", "true"); modalVideo.pause(); modalVideo.removeAttribute("src"); modalVideo.load(); document.body.style.overflow = ""; };
  document.querySelectorAll(".project-open").forEach(button => button.addEventListener("click", () => {
    const card = button.closest(".project-card");
    const source = `/static/videos/${card.dataset.video}`;
    modal.querySelector(".modal-title").textContent = card.dataset.title;
    modalVideo.src = source;
    modal.classList.add("open"); modal.setAttribute("aria-hidden", "false"); document.body.style.overflow = "hidden";
    modalVideo.play().catch(() => {});
  }));
  modal.querySelector(".modal-close").addEventListener("click", closeModal);
  modal.addEventListener("click", event => { if (event.target === modal) closeModal(); });
  document.addEventListener("keydown", event => { if (event.key === "Escape") closeModal(); });

  const toggle = document.querySelector(".menu-toggle");
  const navLinks = document.querySelector(".nav-links");
  if (toggle && navLinks) {
    toggle.addEventListener("click", () => {
      const open = navLinks.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(open));
    });
    navLinks.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
      navLinks.classList.remove("open"); toggle.setAttribute("aria-expanded", "false");
    }));
  }
})();
