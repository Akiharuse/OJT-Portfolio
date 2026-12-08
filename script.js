const menuToggle = document.querySelector("#menu-toggle");
const navLinks = document.querySelector("#nav-links");
const navItems = document.querySelectorAll(".nav-link");
const contactForm = document.querySelector("#contact-form");
const feedback = document.querySelector("#form-feedback");
const backToTop = document.querySelector("#back-to-top");

menuToggle.addEventListener("click", () => {
  const isOpen = navLinks.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "Close navigation menu" : "Open navigation menu");
});

navItems.forEach((link) => {
  link.addEventListener("click", () => {
    navLinks.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
  });
});

contactForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = document.querySelector("#name").value.trim();
  if (!name) return;
  feedback.textContent = `Thanks, ${name}! Your message has been recorded for this demo.`;
  contactForm.reset();
});

document.querySelector("#year").textContent = new Date().getFullYear();

const revealObserver = new IntersectionObserver((entries, observer) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });

document.querySelectorAll(".reveal").forEach((element) => revealObserver.observe(element));

const sections = document.querySelectorAll("main section[id]");
const sectionObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      navItems.forEach((link) => {
        link.classList.toggle("active", link.getAttribute("href") === `#${entry.target.id}`);
      });
    }
  });
}, { rootMargin: "-35% 0px -55% 0px" });
sections.forEach((section) => sectionObserver.observe(section));

window.addEventListener("scroll", () => {
  backToTop.classList.toggle("visible", window.scrollY > 500);
}, { passive: true });
backToTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));


// Persistent light/dark theme preference
const themeToggle = document.querySelector("#theme-toggle");
const themeIcon = themeToggle?.querySelector(".theme-icon");
const themeLabel = themeToggle?.querySelector(".theme-label");
const themeMeta = document.querySelector("#theme-color-meta");
function applyTheme(theme, save = false) {
  document.documentElement.dataset.theme = theme;
  const isLight = theme === "light";
  if (themeIcon) themeIcon.textContent = isLight ? "☀" : "☾";
  if (themeLabel) themeLabel.textContent = isLight ? "Light mode" : "Dark mode";
  if (themeToggle) {
    const label = isLight ? "Switch to dark mode" : "Switch to light mode";
    themeToggle.setAttribute("aria-label", label);
    themeToggle.setAttribute("title", label);
    themeToggle.setAttribute("aria-pressed", String(isLight));
  }
  if (themeMeta) themeMeta.setAttribute("content", isLight ? "#f5f7fb" : "#090d18");
  if (save) {
    try { localStorage.setItem("portfolio-theme", theme); } catch (error) { /* Storage may be unavailable. */ }
  }
}
let savedTheme = "dark";
try {
  savedTheme = localStorage.getItem("portfolio-theme") || (window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark");
} catch (error) { /* Use dark mode when storage is unavailable. */ }
applyTheme(savedTheme);
themeToggle?.addEventListener("click", () => {
  const nextTheme = document.documentElement.dataset.theme === "light" ? "dark" : "light";
  applyTheme(nextTheme, true);
});


// Fetch public GitHub repositories at runtime (no API token required).
async function fetchRepositories() {
  const list = document.getElementById("repo-list");
  const status = document.getElementById("repo-status");
  if (!list || !status) return;
  try {
    const repos = [];
    let page = 1;
    while (true) {
      const response = await fetch(`https://api.github.com/users/EddHill/repos?type=owner&sort=updated&per_page=100&page=${page}`, {
        headers: { Accept: "application/vnd.github+json" }
      });
      if (!response.ok) throw new Error(`GitHub API: ${response.status}`);
      const batch = await response.json();
      if (!Array.isArray(batch)) throw new Error("Unexpected GitHub response");
      repos.push(...batch);
      if (batch.length < 100) break;
      page++;
    }
    list.replaceChildren();
    for (const repo of repos) {
      const card = document.createElement("article");
      card.className = "repo-card";
      const title = document.createElement("h3");
      title.textContent = repo.name;
      const description = document.createElement("p");
      description.textContent = repo.description || "No description provided.";
      const meta = document.createElement("p");
      meta.className = "repo-meta";
      meta.textContent = `${repo.language || "Language not specified"} · ★ ${repo.stargazers_count}`;
      const link = document.createElement("a");
      link.href = repo.html_url;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = "View repository ↗";
      card.append(title, description, meta, link);
      list.append(card);
    }
    status.textContent = repos.length ? `${repos.length} public ${repos.length === 1 ? "repository" : "repositories"}` : "No public repositories yet.";
  } catch (error) {
    status.textContent = "Unable to load repositories right now. You can still view them directly on GitHub.";
  }
}
fetchRepositories();
