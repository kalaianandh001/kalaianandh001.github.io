// Paste your form service URL here (for example, from Formspree) to receive real emails.
// While it is empty, the form opens a draft in the visitor's email app.
const FORM_ENDPOINT = "";
const MY_EMAIL = "kalaianandh001@gmail.com";

document.documentElement.classList.add("js");

// ===== Mobile menu =====
const toggle = document.querySelector(".nav-toggle");
const menu = document.querySelector(".nav-menu");

function setMenu(open) {
  menu.classList.toggle("open", open);
  toggle.setAttribute("aria-expanded", open);
  toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
}

toggle.addEventListener("click", () => setMenu(!menu.classList.contains("open")));
menu.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && menu.classList.contains("open")) {
    setMenu(false);
    toggle.focus();
  }
});

// ===== Active link highlighting and back-to-top =====
const sections = document.querySelectorAll("main section[id]");
const links = document.querySelectorAll(".nav-menu a");
const toTop = document.getElementById("to-top");

function onScroll() {
  let current = sections[0].id;
  sections.forEach((section) => {
    if (section.getBoundingClientRect().top <= window.innerHeight * 0.35) current = section.id;
  });
  // At the very bottom, highlight the last section
  if (window.innerHeight + window.scrollY >= document.body.scrollHeight - 4) {
    current = sections[sections.length - 1].id;
  }
  links.forEach((link) => {
    const active = link.getAttribute("href") === "#" + current;
    link.classList.toggle("active", active);
    if (active) link.setAttribute("aria-current", "true");
    else link.removeAttribute("aria-current");
  });
  toTop.hidden = window.scrollY < 500;
}
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

toTop.addEventListener("click", () => window.scrollTo({ top: 0 }));

// ===== Scroll reveal =====
const revealItems = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0 });
  revealItems.forEach((item) => observer.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add("visible"));
}

// ===== Contact form =====
const form = document.getElementById("contact-form");
const statusText = document.getElementById("form-status");
const fields = ["name", "email", "subject", "message"].map((id) => document.getElementById(id));

function validate(field) {
  const value = field.value.trim();
  let error = "";
  if (!value) error = "Enter your " + field.id + ".";
  else if (field.id === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
    error = "Enter a valid email, like name@example.com.";
  } else if (field.id === "message" && value.length < 10) {
    error = "Write at least 10 characters.";
  }
  document.getElementById(field.id + "-error").textContent = error;
  field.setAttribute("aria-invalid", Boolean(error));
  return !error;
}

fields.forEach((field) => field.addEventListener("input", () => {
  if (field.getAttribute("aria-invalid") === "true") validate(field);
}));

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  statusText.textContent = "";
  const invalid = fields.filter((field) => !validate(field));
  if (invalid.length) {
    invalid[0].focus();
    return;
  }
  const [name, email, subject, message] = fields.map((field) => field.value.trim());

  if (!FORM_ENDPOINT) {
    const body = `${message}\n\nFrom: ${name} (${email})`;
    window.location.href = `mailto:${MY_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    statusText.textContent = "Not sent yet. Press send in your email app, or email " + MY_EMAIL + " directly.";
    return;
  }

  const button = form.querySelector("button");
  button.disabled = true;
  try {
    const response = await fetch(FORM_ENDPOINT, {
      method: "POST",
      headers: { Accept: "application/json" },
      body: new FormData(form),
    });
    if (!response.ok) throw new Error("Request failed");
    form.reset();
    statusText.textContent = "Message sent.";
  } catch (error) {
    statusText.textContent = "Message not sent. Try again, or email " + MY_EMAIL + " directly.";
  } finally {
    button.disabled = false;
  }
});

document.getElementById("year").textContent = new Date().getFullYear();
