import { supabase, isSupabaseConfigured } from './supabase.js';

// Original visual & interactive page behaviors
const rm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const io = new IntersectionObserver(
  (entries) =>
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in');
        io.unobserve(entry.target);
      }
    }),
  { threshold: 0.2 }
);
document.querySelectorAll('.rv,.beat').forEach((el) => io.observe(el));

const bar = document.getElementById('bar');
const down = document.getElementById('down');
const glow = document.getElementById('torch');

addEventListener(
  'scroll',
  () => {
    const h = document.documentElement;
    const maxScroll = h.scrollHeight - h.clientHeight;
    bar.style.width = maxScroll > 0 ? `${(h.scrollTop / maxScroll) * 100}%` : '0%';
    down.classList.toggle('gone', h.scrollTop > 80);
  },
  { passive: true }
);

if (!rm) {
  addEventListener('pointermove', (e) => {
    glow.style.setProperty('--x', `${e.clientX}px`);
    glow.style.setProperty('--y', `${e.clientY}px`);
  });
}

const links = [...document.querySelectorAll('nav li a')];
const so = new IntersectionObserver(
  (entries) =>
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        links.forEach((a) =>
          a.classList.toggle('on', a.getAttribute('href') === `#${entry.target.id}`)
        );
      }
    }),
  { rootMargin: '-45% 0px -50% 0px' }
);
document.querySelectorAll('section').forEach((s) => so.observe(s));

// Shrink demo: first-person scene
const fp = document.getElementById('stage');
const relic = document.getElementById('shrink');
if (fp && relic) {
  const fx = document.getElementById('fp-fx');
  const relicText = document.getElementById('relic-text');
  const consequence = document.getElementById('consequence');
  const COPY = {
    normal: {
      btn: 'Click here',
      text: '<strong>Normal size.</strong> You jump 2 m and the passage is too narrow to enter.',
      label: 'A dark stone wall with one narrow, glowing passage. Click the button to shrink and move into the light.',
    },
    small: {
      btn: 'Click to restore',
      text: '<strong>Shrunk.</strong> You are a fifth of your size: the passage is wide enough to walk through and you jump 5 m, but your view narrows and the ability goes on cooldown.',
      label: 'Shrunk to a fifth of your size. The wall towers overhead and the glowing passage now stands open.',
    },
  };
  const wait = (ms) => new Promise((r) => setTimeout(r, rm ? 0 : ms));

  // ambient golden dust and twinkling glints (animate only while the scene is on screen)
  const dust = fp.querySelector('.fp-dust');
  for (let i = 0; i < 18; i += 1) {
    const p = document.createElement('i');
    p.style.setProperty('--x', `${Math.round(Math.random() * 100)}%`);
    p.style.setProperty('--z', `${(2 + Math.random() * 3).toFixed(1)}px`);
    p.style.setProperty('--d', `${(8 + Math.random() * 8).toFixed(1)}s`);
    p.style.setProperty('--dl', `-${(Math.random() * 12).toFixed(1)}s`);
    p.style.setProperty('--dx', `${Math.round(Math.random() * 80 - 40)}px`);
    dust.append(p);
  }
  const glints = document.getElementById('fp-glints');
  for (let i = 0; i < 16; i += 1) {
    const g = document.createElement('i');
    g.style.setProperty('--x', `${(50 + (Math.random() - 0.5) * 46).toFixed(1)}%`);
    g.style.setProperty('--y', `${(58 + (Math.random() - 0.5) * 62).toFixed(1)}%`);
    g.style.setProperty('--z', `${(8 + Math.random() * 18).toFixed(0)}px`);
    g.style.setProperty('--d', `${(1.6 + Math.random() * 2.4).toFixed(1)}s`);
    g.style.setProperty('--dl', `-${(Math.random() * 4).toFixed(1)}s`);
    glints.append(g);
  }
  new IntersectionObserver((es) => es.forEach((e) => fp.classList.toggle('live', e.isIntersecting)), { threshold: 0.15 }).observe(fp);

  const apply = (key) => {
    const c = COPY[key];
    relicText.textContent = c.btn;
    consequence.innerHTML = c.text;
    fp.setAttribute('aria-label', c.label);
  };

  // sparks: pulled into the light (charge) or thrown out of it (release)
  const sparks = (count, inward) => {
    if (rm) return;
    const box = fp.getBoundingClientRect();
    const reach = Math.max(box.width, box.height);
    for (let i = 0; i < count; i += 1) {
      const s = document.createElement('i');
      s.className = 'fp-spark';
      fx.append(s);
      const a = Math.random() * Math.PI * 2;
      const r = (inward ? 0.35 : 0.12) * reach + Math.random() * (inward ? 0.35 : 0.5) * reach;
      const far = `translate(${Math.cos(a) * r}px, ${Math.sin(a) * r * 0.75}px)`;
      const frames = inward
        ? [{ transform: `${far} scale(.4)`, opacity: 0 }, { opacity: 1, offset: 0.25 }, { transform: 'translate(0,0) scale(1.2)', opacity: 1 }]
        : [{ transform: 'translate(0,0) scale(1.4)', opacity: 1 }, { transform: `${far} scale(.15)`, opacity: 0 }];
      const anim = s.animate(frames, {
        duration: inward ? 520 + Math.random() * 120 : 1000 + Math.random() * 900,
        easing: inward ? 'cubic-bezier(.6,0,.9,.6)' : 'cubic-bezier(.12,.7,.25,1)',
        delay: Math.random() * (inward ? 80 : 160),
        fill: 'forwards',
      });
      anim.onfinish = () => s.remove();
    }
  };

  const flash = (ey) => {
    fx.style.setProperty('--ey', ey);
    fx.classList.remove('go');
    void fx.offsetWidth; // restart the CSS animations
    fx.classList.add('go');
  };

  let busy = false;
  relic.addEventListener('click', async () => {
    if (busy) return;
    busy = true;
    relic.setAttribute('aria-disabled', 'true');
    const toSmall = !fp.classList.contains('small');

    if (toSmall) {
      // 1. charge: the room dims, the entrance swells, sparks are drawn into it
      fp.classList.add('charging');
      sparks(22, true);
      await wait(560);
      // 2. release: flash, shockwave, light streak, camera kick, then the long push-in
      flash('77%');
      sparks(30, false);
      fp.classList.remove('charging');
      fp.classList.add('shake');
      fp.classList.add('small');
      relic.setAttribute('aria-pressed', 'true');
      await wait(1300);
      fp.classList.remove('shake');
      apply('small');
      await wait(1700);
    } else {
      flash('59%');
      sparks(18, false);
      fp.classList.remove('small');
      relic.setAttribute('aria-pressed', 'false');
      await wait(900);
      apply('normal');
      await wait(1800);
    }
    busy = false;
    relic.removeAttribute('aria-disabled');
  });
}

// Lightbox for gallery and level art
const lb = document.getElementById('lightbox');
if (lb) {
  const lbImg = document.getElementById('lb-img');
  const lbCap = document.getElementById('lb-cap');
  let opener = null;
  const openLb = (src, alt, cap, from) => {
    lbImg.src = src;
    lbImg.alt = alt || '';
    lbCap.textContent = cap || '';
    opener = from;
    lb.showModal();
  };
  document.querySelectorAll('.g-open').forEach((b) => {
    b.addEventListener('click', () => {
      const im = b.querySelector('img');
      openLb(b.dataset.full || im.src, im.alt, b.dataset.cap, b);
    });
  });
  document.querySelectorAll('img.art[data-full]').forEach((im) => {
    im.addEventListener('click', () => openLb(im.dataset.full, im.alt, im.alt, null));
  });
  document.getElementById('lb-close').addEventListener('click', () => lb.close());
  lb.addEventListener('click', (e) => { if (e.target === lb) lb.close(); });
  lb.addEventListener('close', () => { lbImg.removeAttribute('src'); if (opener) opener.focus(); });
}

// Video: prefer Supabase Storage if preview.mp4 is uploaded, fall back cleanly to local assets/preview.mp4
const vid = document.getElementById('vid');
if (vid && isSupabaseConfigured) {
  const { data } = supabase.storage.from('synapse-media').getPublicUrl('preview.mp4');
  if (data?.publicUrl) {
    fetch(data.publicUrl, { method: 'HEAD' })
      .then((res) => {
        if (res.ok) vid.src = data.publicUrl;
      })
      .catch(() => {
        // Local assets/preview.mp4 remains active
      });
  }
}
