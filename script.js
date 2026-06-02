const root = document.documentElement;
const body = document.body;
const header = document.querySelector("[data-header]");
const navToggle = document.querySelector("[data-nav-toggle]");
const themeToggle = document.querySelector("[data-theme-toggle]");
const testimonials = Array.from(document.querySelectorAll(".testimonial"));
const quoteForm = document.querySelector("[data-quote-form]");
const formNote = document.querySelector("[data-form-note]");
const lightbox = document.querySelector("[data-lightbox]");
const lightboxImage = document.querySelector("[data-lightbox-img]");
const lightboxTitle = document.querySelector("[data-lightbox-title]");
const lightboxClose = document.querySelector("[data-lightbox-close]");

const primaryPhone = "263774526119";

function setHeaderState() {
  header?.classList.toggle("scrolled", window.scrollY > 20);
}

setHeaderState();
window.addEventListener("scroll", setHeaderState, { passive: true });

navToggle?.addEventListener("click", () => {
  const isOpen = body.classList.toggle("nav-open");
  navToggle.setAttribute("aria-expanded", String(isOpen));
});

document.querySelectorAll(".site-nav a").forEach((link) => {
  link.addEventListener("click", () => {
    body.classList.remove("nav-open");
    navToggle?.setAttribute("aria-expanded", "false");
  });
});

const savedTheme = localStorage.getItem("bopets-theme");
if (savedTheme === "dark") {
  root.dataset.theme = "dark";
}

themeToggle?.addEventListener("click", () => {
  const nextTheme = root.dataset.theme === "dark" ? "light" : "dark";
  if (nextTheme === "dark") {
    root.dataset.theme = "dark";
    localStorage.setItem("bopets-theme", "dark");
  } else {
    root.removeAttribute("data-theme");
    localStorage.setItem("bopets-theme", "light");
  }
});

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.14 }
);

document.querySelectorAll(".reveal").forEach((element) => revealObserver.observe(element));

let testimonialIndex = 0;

function showTestimonial(index) {
  testimonialIndex = (index + testimonials.length) % testimonials.length;
  testimonials.forEach((testimonial, itemIndex) => {
    testimonial.classList.toggle("active", itemIndex === testimonialIndex);
  });
}

document.querySelector("[data-next]")?.addEventListener("click", () => showTestimonial(testimonialIndex + 1));
document.querySelector("[data-prev]")?.addEventListener("click", () => showTestimonial(testimonialIndex - 1));

if (testimonials.length > 1) {
  window.setInterval(() => showTestimonial(testimonialIndex + 1), 6500);
}

document.querySelectorAll("[data-gallery] .gallery-item").forEach((item) => {
  item.addEventListener("click", () => {
    const src = item.dataset.src;
    const title = item.dataset.title || "BOPETS project image";
    lightboxImage.src = src;
    lightboxImage.alt = title;
    lightboxTitle.textContent = title;
    lightbox?.classList.add("open");
    lightbox?.setAttribute("aria-hidden", "false");
  });
});

function closeLightbox() {
  lightbox?.classList.remove("open");
  lightbox?.setAttribute("aria-hidden", "true");
  if (lightboxImage) {
    lightboxImage.removeAttribute("src");
    lightboxImage.alt = "Selected BOPETS gallery image preview";
  }
}

lightboxClose?.addEventListener("click", closeLightbox);
lightbox?.addEventListener("click", (event) => {
  if (event.target === lightbox) {
    closeLightbox();
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeLightbox();
  }
});

document.querySelectorAll("[data-form-action]").forEach((button) => {
  button.addEventListener("click", () => {
    quoteForm.dataset.intent = button.dataset.formAction;
  });
});

quoteForm?.addEventListener("submit", (event) => {
  event.preventDefault();
  const formData = new FormData(quoteForm);
  const intent = quoteForm.dataset.intent || "service";
  const label = {
    service: "Service Request",
    hire: "Equipment Hire Request",
    emergency: "Emergency Assistance"
  }[intent] || "Service Request";

  const value = (name) => String(formData.get(name) || "").trim();

  const requiredLines = [
    `BOPETS ${label}`,
    "Hello BOPETS, I need assistance with heavy equipment.",
    `Name: ${value("name")}`,
    `Phone: ${value("phone")}`,
    `Machine: ${value("equipment")}`,
    `Location: ${value("location")}`,
    `Service Needed: ${value("service")}`,
    `Urgency: ${value("urgency")}`
  ];

  const optionalLines = [
    ["Company", value("company")],
    ["Email", value("email")],
    ["Problem / Request", value("problem")],
    ["Additional Details", value("message")]
  ]
    .filter(([, text]) => text)
    .map(([labelText, text]) => `${labelText}: ${text}`);

  const lines = [...requiredLines, ...optionalLines, "Please respond with the next step."];

  const message = encodeURIComponent(lines.join("\n"));
  formNote.textContent = "Opening WhatsApp with a clean BOPETS request summary...";
  window.open(`https://wa.me/${primaryPhone}?text=${message}`, "_blank", "noopener");
});

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("sw.js").catch(() => {
      // The site still works normally if service workers are unavailable.
    });
  });
}
