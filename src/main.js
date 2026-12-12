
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

// Shrink demo: the same room seen from two eye heights (an illustration, not gameplay).
// Camera looks level; lowering the eye moves each depth layer up by (focal/depth) * drop,
// so near stones move most, the wall less and the far chamber least. Nothing is scaled.
const fp = document.getElementById('stage');
const relic = document.getElementById('shrink');
if (fp && relic) {
  const svg = fp.querySelector('.fp-svg');
  const relicText = document.getElementById('relic-text');
  const consequence = document.getElementById('consequence');
  const COPY = {
    normal: {
      btn: 'Shrink',
      text: '<strong>Normal size.</strong> You jump 2 m and the passage is too narrow to enter.',
      label: 'A low stone passage in a dark wall, seen from standing height. Use the button to shrink.',
    },
    small: {
      btn: 'Return to full size',
      text: '<strong>Shrunk.</strong> You are a fifth of your size: the passage is wide enough to walk through and you jump 5 m, but your view narrows and the ability goes on cooldown.',
      label: 'The same wall seen from a fifth of the height. Your eye level now lines up with the passage and the chamber beyond is in view.',
    },
  };
  const H = 280, K = 190, K_FAR = 60, SMALL = 0.2; // horizon y, wall px per eye-height, chamber px, shrunk eye height
  // [x offset at wall depth, depth ratio (>1 is nearer), half width, height in eye-heights]
  const STONES = [[-260, 1.25, 16, .05], [150, 1.4, 22, .07], [-120, 1.6, 12, .035], [260, 1.9, 15, .045], [-30, 2.3, 14, .05], [-340, 2.8, 26, .08], [90, 3.2, 20, .06], [330, 3.8, 30, .09], [-180, 4.5, 24, .07]];
  const HOLE = 'M455 0V-62Q455 -105 500 -105Q545 -105 545 -62V0Z';
  svg.innerHTML = `<defs>
    <pattern id="fp-b" width="80" height="40" patternUnits="userSpaceOnUse"><rect width="80" height="40" fill="#161922"/><rect x="1" y="1" width="78" height="18" fill="#252a35"/><rect x="-39" y="21" width="78" height="18" fill="#1f232d"/><rect x="41" y="21" width="78" height="18" fill="#2b303c"/><path d="M0 0H80M0 20H80M40 20V40M0 40H80" stroke="#050609" stroke-width="2.2" fill="none"/></pattern>
    <radialGradient id="fp-g"><stop offset="0" stop-color="#ffa94d" stop-opacity=".5"/><stop offset="1" stop-color="#ffa94d" stop-opacity="0"/></radialGradient>
    <radialGradient id="fp-st" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="#5d626f"/><stop offset="1" stop-color="#15171c"/></radialGradient>
    <radialGradient id="fp-tun" cx=".5" cy=".55" r=".75"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset=".55" stop-color="#000" stop-opacity=".12"/><stop offset="1" stop-color="#000" stop-opacity=".88"/></radialGradient>
    <linearGradient id="fp-fl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0d0f13"/><stop offset=".4" stop-color="#08090c"/></linearGradient>
    <linearGradient id="fp-ce" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#030304"/><stop offset="1" stop-color="#030304" stop-opacity="0"/></linearGradient>
    <linearGradient id="fp-bw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6b4a2c"/><stop offset="1" stop-color="#1f140b"/></linearGradient>
  </defs>
  <rect width="1000" height="560" fill="#06070a"/>
  <g id="fp-c"><rect x="380" y="140" width="240" height="200" fill="url(#fp-bw)"/><rect x="-400" y="340" width="1800" height="600" fill="#1d130b"/><ellipse cx="500" cy="340" rx="220" ry="80" fill="url(#fp-g)"/></g>
  <rect id="fp-fr" x="-400" y="470" width="1800" height="700" fill="url(#fp-fl)"/>
  <path id="fp-fln" fill="none" stroke="#040507" stroke-width="1.6"/>
  <g id="fp-w">
    <path fill-rule="evenodd" fill="url(#fp-b)" d="M-1600 -900H2600V0H-1600Z ${HOLE}"/>
    <rect x="-1600" y="-900" width="4200" height="900" fill="url(#fp-ce)" opacity=".75"/>
    <g fill="#14161b" stroke="#06070a" stroke-width="2"><rect x="226" y="-900" width="64" height="900"/><rect x="710" y="-900" width="64" height="900"/></g>
    <path d="${HOLE}" fill="url(#fp-tun)"/><path d="${HOLE}" fill="none" stroke="#020203" stroke-width="12" opacity=".7"/><path d="${HOLE}" fill="none" stroke="#e8b45a" stroke-width="1.5" opacity=".28"/>
    <g class="fp-fl"><circle cx="405" cy="-70" r="70" fill="url(#fp-g)"/><circle cx="595" cy="-70" r="70" fill="url(#fp-g)"/></g>
    <g fill="#0e0f13" stroke="#050608"><path d="M396 -78h18l-3 26h-12z"/><path d="M586 -78h18l-3 26h-12z"/></g>
    <g fill="#ffb04a"><ellipse cx="405" cy="-84" rx="3.5" ry="6"/><ellipse cx="595" cy="-84" rx="3.5" ry="6"/></g>
    <g class="fp-rune" fill="none" stroke="#9a7be0" stroke-width="2" stroke-linecap="round"><path d="M500 -148V-132M488 -140H512M492 -148L508 -132M508 -148L492 -132"/><circle cx="500" cy="-140" r="16"/></g>
    <ellipse cx="500" cy="10" rx="130" ry="14" fill="url(#fp-g)" opacity=".5"/>
  </g>
  <g id="fp-s"></g>
  <g opacity=".35"><line x1="0" x2="1000" y1="${H}" y2="${H}" stroke="#9a7be0" stroke-dasharray="4 8"/><text x="22" y="${H - 8}" fill="#b9a4f0" font-size="14" font-family="Alegreya, Georgia, serif">Eye level</text></g>`;
  const q = (id) => svg.querySelector(id);
  const wall = q('#fp-w'), far = q('#fp-c'), floorRect = q('#fp-fr'), floorLines = q('#fp-fln'), stones = q('#fp-s');
  const render = (e) => {
    const yb = H + K * e;
    wall.setAttribute('transform', `translate(0 ${yb.toFixed(1)})`);
    far.setAttribute('transform', `translate(0 ${(K_FAR * (e - 1)).toFixed(1)})`);
    floorRect.setAttribute('y', yb.toFixed(1));
    let d = '';
    for (const r of [1, 1.12, 1.3, 1.58, 2, 2.8, 4.5, 9]) { const y = H + K * e * r; if (y < 640) d += `M-400 ${y.toFixed(1)}H1400`; }
    const rf = (640 - H) / (K * e);
    for (let i = -12; i <= 12; i += 1) { const x0 = 500 + i * 90; d += `M${x0} ${yb.toFixed(1)}L${(500 + (x0 - 500) * rf).toFixed(1)} 640`; }
    floorLines.setAttribute('d', d);
    stones.innerHTML = STONES.map(([o, r, w, h]) => {
      const y = H + K * e * r, ry = h * K * r, rx = w * r, cx = 500 + o * r;
      if (y - ry > 570) return '';
      return `<ellipse cx="${cx.toFixed(1)}" cy="${(y - ry * .5).toFixed(1)}" rx="${rx.toFixed(1)}" ry="${ry.toFixed(1)}" fill="url(#fp-st)" stroke="#050608" stroke-width="1.5"/><ellipse cx="${(cx - rx * .25).toFixed(1)}" cy="${(y - ry * .85).toFixed(1)}" rx="${(rx * .45).toFixed(1)}" ry="${(ry * .22).toFixed(1)}" fill="#e8b45a" opacity=".12"/>`;
    }).join('');
  };
  let eye = 1;
  render(eye);

  const wait = (ms) => new Promise((r) => setTimeout(r, rm ? 0 : ms));
  const glide = (to, ms) => new Promise((done) => {
    if (rm) { eye = to; render(eye); done(); return; }
    const from = eye, t0 = performance.now();
    const step = (t) => {
      const p = Math.min(1, (t - t0) / ms);
      const k = p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
      eye = from + (to - from) * k;
      render(eye);
      if (p < 1) requestAnimationFrame(step); else done();
    };
    requestAnimationFrame(step);
  });
  const apply = (key) => {
    const c = COPY[key];
    relicText.textContent = c.btn;
    consequence.innerHTML = c.text;
    fp.setAttribute('aria-label', c.label);
  };

  let busy = false;
  relic.addEventListener('click', async () => {
    if (busy) return;
    busy = true;
    relic.setAttribute('aria-disabled', 'true');
    const toSmall = !fp.classList.contains('small');
    if (toSmall) {
      fp.classList.add('charging'); // violet rune glow, brief
      await wait(450);
      fp.classList.remove('charging');
      fp.classList.add('small');
      await glide(SMALL, 2400);
      apply('small');
    } else {
      fp.classList.remove('small');
      await glide(1, 2000);
      apply('normal');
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

// Video: prefer Supabase Storage if preview.mp4 is uploaded, fall back cleanly to local assets/preview.mp4.
// The public URL is plain string building, so supabase-js is not needed on first load.
const vid = document.getElementById('vid');
const sbUrl = import.meta.env.VITE_SUPABASE_URL;
if (vid && sbUrl) {
  const publicUrl = `${sbUrl}/storage/v1/object/public/synapse-media/preview.mp4`;
  fetch(publicUrl, { method: 'HEAD' })
    .then((res) => { if (res.ok) vid.src = publicUrl; })
    .catch(() => { /* local assets/preview.mp4 stays active */ });
}

// Leaderboard: load supabase-js and the board only when the section is near the viewport.
const lbSection = document.getElementById('leaderboard');
if (lbSection) {
  const lbIo = new IntersectionObserver((entries) => {
    if (!entries.some((e) => e.isIntersecting)) return;
    lbIo.disconnect();
    import('./leaderboard.js').then((mod) => mod.initLeaderboard());
  }, { rootMargin: '600px 0px' });
  lbIo.observe(lbSection);
}
