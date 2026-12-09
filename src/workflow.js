import './journey.js';

// Reading-progress bar in the nav
const bar = document.getElementById('bar');
addEventListener(
  'scroll',
  () => {
    const h = document.documentElement;
    const max = h.scrollHeight - h.clientHeight;
    bar.style.width = max > 0 ? `${(h.scrollTop / max) * 100}%` : '0%';
  },
  { passive: true }
);

// Highlight the nav link for the part of the page being read
const links = [...document.querySelectorAll('nav li a[href^="#"]')];
const ids = links.map((a) => a.getAttribute('href').slice(1));
const so = new IntersectionObserver(
  (entries) =>
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        links.forEach((a) => a.classList.toggle('on', a.getAttribute('href') === `#${entry.target.id}`));
      }
    }),
  { rootMargin: '-45% 0px -50% 0px' }
);
ids.forEach((id) => {
  const el = document.getElementById(id);
  if (el) so.observe(el);
});
