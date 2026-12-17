const FALLBACK = {
  profile: "../../../../.grok/agent-host-daemon/projects/C-Users-adrian-OneDrive-Desktop-PROJECTS-portfolio/assets/image-975bff46-1395-4418-9d4b-1d823e197ddb.jpg",
  mata: "../../../../.grok/agent-host-daemon/projects/C-Users-adrian-OneDrive-Desktop-PROJECTS-portfolio/assets/image-3ff44dfa-fe5c-42ad-8306-9dbb517e40d9.jpg",
  mariosoft: "../../../../.grok/agent-host-daemon/projects/C-Users-adrian-OneDrive-Desktop-PROJECTS-portfolio/assets/image-933c2eb0-8470-4077-b060-3a2cd68464c7.jpg",
  cubeworks: "../../../../.grok/agent-host-daemon/projects/C-Users-adrian-OneDrive-Desktop-PROJECTS-portfolio/assets/image-1e655ba9-49e1-486d-8191-2fc43502d61e.jpg",
  sansan: "../../../../.grok/agent-host-daemon/projects/C-Users-adrian-OneDrive-Desktop-PROJECTS-portfolio/assets/image-32e2e77c-519c-4405-b9fa-dc74150f92bf.png",
  anjo: "../../../../.grok/agent-host-daemon/projects/C-Users-adrian-OneDrive-Desktop-PROJECTS-portfolio/assets/image-bca1e620-9901-4346-8d76-ae00b2c9e335.jpg",
  rivan: "../../../../.grok/agent-host-daemon/projects/C-Users-adrian-OneDrive-Desktop-PROJECTS-portfolio/assets/image-ecf62a35-2df3-4881-9964-3a5a45ecbb4d.jpg",
  pagasa: "../../../../.grok/agent-host-daemon/projects/C-Users-adrian-OneDrive-Desktop-PROJECTS-portfolio/assets/image-d62dbf55-fd81-4792-a69f-54b1c12ac568.jpg",
  certificate: "../../../../.grok/agent-host-daemon/projects/C-Users-adrian-OneDrive-Desktop-PROJECTS-portfolio/assets/image-ed2390f7-51c2-4243-93ec-e4f19d352af1.png"
};

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const stops = [...document.querySelectorAll(".stop")];
const modal = document.querySelector("#journal");
const journalPhoto = document.querySelector("#journal-photo");
const journalFigure = document.querySelector("#journal-figure");
let openIndex = -1;
let lastTrigger = null;

function attachFallback(img) {
  img.addEventListener("error", () => {
    const fb = FALLBACK[img.dataset.key];
    if (!fb || img.dataset.phase === "fb") return;
    img.dataset.phase = "fb";
    img.src = fb;
  });
}

document.querySelectorAll("img[data-key]").forEach(attachFallback);

function fileFor(key) {
  return `images/${key}.${key === "sansan" ? "png" : "jpg"}`;
}

function fillJournal(index) {
  const stop = stops[index];
  const count = stops.length;
  const prev = stops[(index - 1 + count) % count];
  const next = stops[(index + 1) % count];
  openIndex = index;

  journalPhoto.dataset.key = stop.dataset.key;
  journalPhoto.dataset.phase = "";
  journalPhoto.alt = `Photo from ${stop.dataset.name}`;
  journalPhoto.src = fileFor(stop.dataset.key);
  journalFigure.classList.toggle("is-logo", stop.dataset.fit === "contain");

  document.querySelector("#journal-index").textContent = `Entry ${String(index + 1).padStart(2, "0")} / ${String(count).padStart(2, "0")}`;
  document.querySelector("#journal-when").textContent = stop.dataset.when;
  document.querySelector("#journal-title").textContent = stop.dataset.name;
  const where = stop.dataset.where ? ` · ${stop.dataset.where}` : "";
  document.querySelector("#journal-meta").textContent = `${stop.dataset.time} · ${stop.dataset.kind}${where}`;
  document.querySelector("#journal-body").innerHTML = stop.querySelector(".source").innerHTML;

  document.querySelector("#prev-entry strong").textContent = prev.dataset.short;
  document.querySelector("#next-entry strong").textContent = next.dataset.short;

  const page = document.querySelector(".notebook-page");
  page.scrollTop = 0;
  if (!reduceMotion) {
    const book = document.querySelector(".notebook");
    book.style.animation = "none";
    void book.offsetWidth;
    book.style.animation = "";
  }
}

function openJournal(index, trigger) {
  lastTrigger = trigger || stops[index].querySelector("button");
  fillJournal(index);
  modal.hidden = false;
  document.body.classList.add("lock");
  document.querySelector("#journal .close").focus();
}

function closeJournal() {
  modal.hidden = true;
  document.body.classList.remove("lock");
  if (lastTrigger) lastTrigger.focus();
}

document.querySelectorAll(".stop .print").forEach((button) => {
  button.addEventListener("click", () => {
    const index = stops.indexOf(button.closest(".stop"));
    openJournal(index, button);
  });
});

modal.addEventListener("click", (event) => {
  if (event.target.closest("[data-close]")) closeJournal();
});

document.querySelector("#prev-entry").addEventListener("click", () => {
  fillJournal((openIndex - 1 + stops.length) % stops.length);
});
document.querySelector("#next-entry").addEventListener("click", () => {
  fillJournal((openIndex + 1) % stops.length);
});

const certModal = document.querySelector("#certificate-modal");
const openCertificate = document.querySelector("#open-certificate");

function closeCertificate() {
  certModal.hidden = true;
  if (modal.hidden) document.body.classList.remove("lock");
  openCertificate.focus();
}

openCertificate.addEventListener("click", () => {
  certModal.hidden = false;
  document.body.classList.add("lock");
  certModal.querySelector(".close").focus();
});

certModal.addEventListener("click", (event) => {
  if (event.target.closest("[data-close-cert]")) closeCertificate();
});

document.addEventListener("keydown", (event) => {
  if (!certModal.hidden && event.key === "Escape") {
    closeCertificate();
    return;
  }
  if (modal.hidden) return;
  if (event.key === "Escape") closeJournal();
  if (event.key === "ArrowRight") fillJournal((openIndex + 1) % stops.length);
  if (event.key === "ArrowLeft") fillJournal((openIndex - 1 + stops.length) % stops.length);
  if (event.key !== "Tab") return;

  const focusable = [...modal.querySelectorAll("button")].filter((el) => el.offsetParent !== null);
  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
});

document.querySelectorAll("[data-goto]").forEach((button) => {
  button.addEventListener("click", () => {
    const target = document.getElementById(button.dataset.goto);
    if (!target) return;
    target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
  });
});

const progress = document.querySelector(".progress");
const nav = document.querySelector(".nav");
function onScroll() {
  const height = document.documentElement.scrollHeight - window.innerHeight;
  progress.style.transform = `scaleX(${height > 0 ? window.scrollY / height : 0})`;
  nav.classList.toggle("scrolled", window.scrollY > 12);
}
onScroll();
window.addEventListener("scroll", onScroll, { passive: true });

if (!reduceMotion && "IntersectionObserver" in window) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("in");
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.16 });
  document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));
} else {
  document.querySelectorAll(".reveal").forEach((el) => el.classList.add("in"));
}

if (!reduceMotion) {
  document.querySelectorAll(".print").forEach((card) => {
    card.addEventListener("mousemove", (event) => {
      const rect = card.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `rotateY(${x * 7}deg) rotateX(${-y * 7}deg) translateY(-4px)`;
    });
    card.addEventListener("mouseleave", () => {
      card.style.transform = "";
    });
  });
  document.querySelector(".prints")?.parentElement && document.querySelectorAll(".prints").forEach((grid) => {
    grid.style.perspective = "1100px";
  });
}
