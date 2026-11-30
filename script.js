const $ = function (id) { return document.getElementById(id); };
const root = document.documentElement;
const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function setTheme(theme) {
  root.dataset.theme = theme;
  $("theme").textContent = theme === "dark" ? "Light mode" : "Dark mode";
}
let saved = "light";
try { saved = localStorage.getItem("theme") || "light"; } catch (e) {}
setTheme(saved);
$("theme").addEventListener("click", function () {
  const theme = root.dataset.theme === "dark" ? "light" : "dark";
  setTheme(theme);
  try { localStorage.setItem("theme", theme); } catch (e) {}
});

function setMenu(open) {
  $("nav").classList.toggle("open", open);
  $("menu").setAttribute("aria-expanded", open);
  $("menu").textContent = open ? "Close" : "Menu";
}
$("menu").addEventListener("click", function () {
  setMenu(!$("nav").classList.contains("open"));
});
$("nav").addEventListener("click", function (e) {
  if (e.target.tagName === "A") setMenu(false);
});

const links = document.querySelectorAll("nav a");
const sections = document.querySelectorAll("main section");
function onScroll() {
  const max = root.scrollHeight - window.innerHeight;
  $("progress").style.width = (max > 0 ? window.scrollY / max * 100 : 0) + "%";
  $("top").classList.toggle("show", window.scrollY > 500);
  let current = "";
  sections.forEach(function (s) {
    if (s.getBoundingClientRect().top <= window.innerHeight * 0.4) current = s.id;
  });
  if (max > 0 && window.scrollY >= max - 2) current = "contact";
  links.forEach(function (a) {
    a.classList.toggle("active", a.getAttribute("href") === "#" + current);
  });
}
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

if (!reduced) {
  const words = ["Aspiring Web Developer", "PHP and MySQL Learner", "Volleyball and Basketball Fan"];
  let word = 0;
  let length = words[0].length;
  let deleting = true;
  const type = function () {
    length += deleting ? -1 : 1;
    $("typed").textContent = words[word].slice(0, length);
    let wait = deleting ? 35 : 70;
    if (!deleting && length === words[word].length) {
      deleting = true;
      wait = 2000;
    } else if (deleting && length === 0) {
      deleting = false;
      word = (word + 1) % words.length;
      wait = 300;
    }
    setTimeout(type, wait);
  };
  setTimeout(type, 2200);

  const photo = $("photo");
  const intro = $("home");
  intro.addEventListener("pointermove", function (e) {
    if (e.pointerType !== "mouse") return;
    const x = e.clientX / window.innerWidth - 0.5;
    const y = (e.clientY - intro.getBoundingClientRect().top) / intro.offsetHeight - 0.5;
    photo.style.transform = "perspective(800px) rotateY(" + x * 10 + "deg) rotateX(" + y * -10 + "deg)";
  });
  intro.addEventListener("pointerleave", function () {
    photo.style.transform = "";
  });

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08 });
    sections.forEach(function (s) {
      const box = s.querySelector(".wrap");
      box.classList.add("reveal");
      observer.observe(box);
    });
  }
}

const chips = document.querySelectorAll(".chip");
const projects = document.querySelectorAll(".project");
function filter(skill) {
  let count = 0;
  projects.forEach(function (p) {
    const match = !skill || p.dataset.skills.split(" ").includes(skill);
    p.hidden = !match;
    if (match) count++;
  });
  chips.forEach(function (c) {
    c.setAttribute("aria-pressed", c.dataset.skill === skill);
  });
  $("filter-note").hidden = !skill;
  $("filter-text").textContent = skill ? "Showing " + count + (count === 1 ? " project" : " projects") + " with " + skill + "." : "";
}
chips.forEach(function (chip) {
  chip.addEventListener("click", function () {
    const active = chip.getAttribute("aria-pressed") === "true";
    filter(active ? "" : chip.dataset.skill);
    if (!active) {
      const box = $("projects").querySelector(".wrap");
      box.classList.add("in");
      $("projects").scrollIntoView();
    }
  });
});
$("clear").addEventListener("click", function () { filter(""); });

$("copy").addEventListener("click", function () {
  const button = $("copy");
  const done = function (text) {
    button.textContent = text;
    setTimeout(function () { button.textContent = "Copy email"; }, 2000);
  };
  if (!navigator.clipboard) return done("Copy it manually");
  navigator.clipboard.writeText(button.dataset.email).then(
    function () { done("Copied!"); },
    function () { done("Copy it manually"); }
  );
});

const images = Array.from(document.querySelectorAll(".zoom"));
let index = 0;
function show(i) {
  index = (i + images.length) % images.length;
  $("viewer-img").src = images[index].src;
  $("viewer-img").alt = images[index].alt;
}
images.forEach(function (img, i) {
  img.tabIndex = 0;
  const open = function () {
    show(i);
    $("viewer").showModal();
  };
  img.addEventListener("click", open);
  img.addEventListener("keydown", function (e) {
    if (e.key === "Enter") open();
  });
});
$("prev").addEventListener("click", function () { show(index - 1); });
$("next").addEventListener("click", function () { show(index + 1); });
$("close").addEventListener("click", function () { $("viewer").close(); });
$("viewer").addEventListener("click", function (e) {
  if (e.target === $("viewer")) $("viewer").close();
});
document.addEventListener("keydown", function (e) {
  if (!$("viewer").open) return;
  if (e.key === "ArrowLeft") show(index - 1);
  if (e.key === "ArrowRight") show(index + 1);
});
