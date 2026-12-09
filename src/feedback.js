import { supabase, isSupabaseConfigured } from './supabase.js';

/* ------------------------------------------------------------------
   Content: edit these to change the questionnaire
------------------------------------------------------------------ */
const QUESTIONS = [
  { key: 'overall', short: 'Overall', q: 'Overall, how much did you enjoy Synapse?', low: 'Not at all', high: 'A lot' },
  { key: 'puzzles', short: 'Puzzles', q: 'How well designed were the puzzles?', low: 'Poor', high: 'Excellent' },
  { key: 'controls', short: 'Controls', q: 'How did the game controls feel?', low: 'Frustrating', high: 'Smooth' },
  { key: 'visuals', short: 'Visuals', q: 'How did the environment and visual effects look?', low: 'Poor', high: 'Excellent' },
  { key: 'sound', short: 'Sound', q: 'How was the sound and music?', low: 'Poor', high: 'Excellent' },
  { key: 'difficulty', short: 'Difficulty', q: 'How well balanced was the difficulty?', low: 'Badly balanced', high: 'Well balanced' },
  { key: 'rewards', short: 'Rewards', q: 'How satisfying were the achievements and rewards?', low: 'Not satisfying', high: 'Very satisfying' },
  { key: 'explore', short: 'Exploring', q: 'How motivated were you to keep exploring?', low: 'Not at all', high: 'Very motivated' },
];

const DEFAULT_LEVELS = [
  { slug: 'prisoner-trail', kicker: 'Tutorial', title: 'Prisoner Trail' },
  { slug: 'prison-spire', kicker: 'Level 1', title: 'Prison Spire' },
  { slug: 'the-cave', kicker: 'Level 2', title: 'The Cave' },
  { slug: 'warmage-court', kicker: 'Level 3', title: 'Warmage Court' },
];

const ANON = 'Anonymous';
const NO_COMMENT = '(No written comment)';
const PAGE = 20;

/* ------------------------------------------------------------------
   Helpers
------------------------------------------------------------------ */
const $ = (id) => document.getElementById(id);
const reduceMotion = matchMedia('(prefers-reduced-motion:reduce)').matches;
let levels = [...DEFAULT_LEVELS];
let rows = [];
let shown = PAGE;

function h(tag, props = {}, ...kids) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v === undefined || v === null || v === false) continue;
    if (k === 'class') node.className = v;
    else if (k === 'text') node.textContent = v;
    else node.setAttribute(k, v === true ? '' : v);
  }
  kids.flat(Infinity).forEach((kid) => kid != null && kid !== false && node.append(kid.nodeType ? kid : document.createTextNode(String(kid))));
  return node;
}

function setStatus(msg, type = '') {
  const el = $('feedback-status');
  el.hidden = !msg;
  el.textContent = msg || '';
  el.className = `status-msg${type ? ` ${type}` : ''}`;
}

const levelTitle = (slug) => {
  const l = levels.find((x) => x.slug === slug);
  return l ? `${l.kicker}: ${l.title}` : 'General';
};

function formatDate(iso) {
  try {
    return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(iso));
  } catch {
    return '';
  }
}

/* ------------------------------------------------------------------
   Form
------------------------------------------------------------------ */
function renderQuestions() {
  $('q-list').append(
    ...QUESTIONS.map((it, i) =>
      h(
        'li',
        { class: 'q', 'data-key': it.key },
        h('fieldset', { class: 'rate' },
          h('legend', {}, h('span', { class: 'q-num', 'aria-hidden': 'true', text: String(i + 1) }), h('span', { class: 'q-text', text: it.q })),
          h(
            'div',
            { class: 'scale' },
            [1, 2, 3, 4, 5].map((n) => [
              h('input', { type: 'radio', name: `r-${it.key}`, id: `r-${it.key}-${n}`, value: String(n) }),
              h('label', { for: `r-${it.key}-${n}` }, h('span', { class: 'vh', text: `${n} out of 5` }), h('span', { 'aria-hidden': 'true', text: String(n) })),
            ])
          ),
          h('div', { class: 'ends', 'aria-hidden': 'true' }, h('span', { text: it.low }), h('span', { text: it.high }))
        )
      )
    )
  );
}

function renderStages() {
  const sel = $('fb-level');
  const prev = sel.value;
  sel.replaceChildren(h('option', { value: '', text: 'The whole game' }), ...levels.map((l) => h('option', { value: l.slug, text: `${l.kicker}: ${l.title}` })));
  if (prev) sel.value = prev;
}

function updateProgress() {
  const answered = QUESTIONS.filter((it) => document.querySelector(`input[name="r-${it.key}"]:checked`)).length;
  $('q-count').textContent = `${answered} of ${QUESTIONS.length} answered`;
  $('q-bar-fill').style.width = `${(answered / QUESTIONS.length) * 100}%`;
  document.querySelectorAll('.q').forEach((q) => {
    if (q.querySelector('input:checked')) q.classList.remove('bad');
  });
}

async function submit(e) {
  e.preventDefault();
  if (!isSupabaseConfigured) {
    setStatus('Feedback is not available right now. Please try again later.', 'err');
    return;
  }

  const ratings = {};
  const missing = [];
  document.querySelectorAll('.q').forEach((q) => {
    const picked = q.querySelector('input:checked');
    q.classList.toggle('bad', !picked);
    if (picked) ratings[q.dataset.key] = Number(picked.value);
    else missing.push(q);
  });
  if (missing.length) {
    setStatus(`Please answer every question. ${missing.length} still to go.`, 'err');
    missing[0].scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
    missing[0].querySelector('input').focus({ preventScroll: true });
    return;
  }

  const name = $('fb-name').value.trim() || ANON;
  const comment = $('fb-comment').value.trim();
  const row = {
    user_id: null,
    player_name: name,
    level_slug: $('fb-level').value || null,
    category: $('fb-category').value,
    rating: ratings.overall,
    comment: comment.length >= 3 ? comment : NO_COMMENT,
  };

  const btn = $('fb-send');
  btn.disabled = true;
  setStatus('');

  let { error } = await supabase.from('playtest_feedback').insert({ ...row, ratings });
  if (error && /ratings/i.test(error.message || '')) {
    // The optional "ratings" column is not in the database yet; the overall rating still saves.
    ({ error } = await supabase.from('playtest_feedback').insert(row));
  }
  btn.disabled = false;

  if (error) {
    setStatus(`Could not send your feedback: ${error.message}`, 'err');
    return;
  }

  $('feedback-form').reset();
  $('fb-counter').textContent = '0 / 600';
  updateProgress();
  setStatus('Thank you! Your feedback has been sent and now appears under "What players say".', 'ok');
  $('feedback-status').scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
  await loadFeedback();
}

/* ------------------------------------------------------------------
   Community list
------------------------------------------------------------------ */
const stars = (n) => '\u2605'.repeat(n) + '\u2606'.repeat(5 - n);

function renderSummary(list) {
  const box = $('rv-sum');
  box.replaceChildren();
  if (!list.length) return;
  const avg = list.reduce((t, r) => t + r.rating, 0) / list.length;
  box.append(
    h('strong', { class: 'rv-avg', text: avg.toFixed(1) }),
    h('div', {}, h('span', { class: 'stars', 'aria-hidden': 'true', text: stars(Math.round(avg)) }), h('span', { class: 'rv-n', text: `average from ${list.length} ${list.length === 1 ? 'note' : 'notes'}` }))
  );
}

function renderList() {
  const root = $('feedback-list');
  root.replaceChildren();
  if (!rows.length) {
    root.append(h('div', { class: 'empty-state', text: 'No feedback yet. Be the first to share your thoughts.' }));
    $('rv-more').hidden = true;
    return;
  }
  rows.slice(0, shown).forEach((item) => {
    const hasText = item.comment && item.comment !== NO_COMMENT;
    const detail = item.ratings && typeof item.ratings === 'object'
      ? QUESTIONS.filter((q) => q.key !== 'overall' && item.ratings[q.key]).map((q) => h('li', {}, h('span', { text: q.short }), h('b', { text: String(item.ratings[q.key]) })))
      : [];
    root.append(
      h(
        'article',
        { class: 'fb-item' },
        h('div', { class: 'fb-top' }, h('strong', { text: (item.player_name || '').trim() || ANON }), h('span', { class: 'stars', 'aria-label': `${item.rating} out of 5 stars`, text: stars(item.rating) })),
        h('div', { class: 'fb-meta' }, h('span', { class: 'badge violet', text: item.category }), h('span', { class: 'badge', text: item.level_slug ? levelTitle(item.level_slug) : 'Whole game' }), h('span', { text: formatDate(item.created_at) })),
        hasText ? h('p', { class: 'fb-comment', text: item.comment }) : h('p', { class: 'fb-comment none', text: 'No written comment.' }),
        detail.length ? h('ul', { class: 'fb-detail', 'aria-label': 'Ratings by question' }, detail) : null
      )
    );
  });
  $('rv-more').hidden = rows.length <= shown;
}

async function loadFeedback() {
  if (!isSupabaseConfigured) {
    $('feedback-list').replaceChildren(h('div', { class: 'empty-state', text: 'Comments are not available right now.' }));
    return;
  }
  const filter = $('fb-filter').value;
  const build = (cols) => {
    let q = supabase.from('playtest_feedback').select(cols).order('created_at', { ascending: false }).limit(200);
    if (filter !== 'all') q = q.eq('category', filter);
    return q;
  };
  let { data, error } = await build('id, player_name, level_slug, rating, category, comment, created_at, ratings');
  if (error) ({ data, error } = await build('id, player_name, level_slug, rating, category, comment, created_at'));
  if (error) {
    $('feedback-list').replaceChildren(h('div', { class: 'status-msg err', text: `Could not load comments: ${error.message}` }));
    return;
  }
  rows = data || [];
  renderSummary(rows);
  renderList();
}

async function loadLevels() {
  if (!isSupabaseConfigured) return;
  const { data, error } = await supabase.from('levels').select('slug, kicker, title, sort_order').order('sort_order', { ascending: true });
  if (!error && Array.isArray(data) && data.length) levels = data;
}

/* ------------------------------------------------------------------
   Boot
------------------------------------------------------------------ */
renderQuestions();
renderStages();
updateProgress();

$('feedback-form').addEventListener('submit', submit);
$('feedback-form').addEventListener('change', updateProgress);
$('fb-comment').addEventListener('input', (e) => {
  $('fb-counter').textContent = `${e.target.value.length} / 600`;
});
$('fb-filter').addEventListener('change', () => {
  shown = PAGE;
  loadFeedback();
});
$('rv-more').addEventListener('click', () => {
  shown += PAGE;
  renderList();
});

// Reading-progress bar and nav highlight
const bar = $('bar');
addEventListener('scroll', () => {
  const d = document.documentElement;
  const max = d.scrollHeight - d.clientHeight;
  bar.style.width = max > 0 ? `${(d.scrollTop / max) * 100}%` : '0%';
}, { passive: true });
const links = [...document.querySelectorAll('nav li a[href^="#"]')];
const so = new IntersectionObserver((es) => es.forEach((en) => {
  if (en.isIntersecting) links.forEach((a) => a.classList.toggle('on', a.getAttribute('href') === `#${en.target.id}`));
}), { rootMargin: '-45% 0px -50% 0px' });
links.forEach((a) => { const el = $(a.getAttribute('href').slice(1)); if (el) so.observe(el); });

(async () => {
  await loadLevels();
  renderStages();
  await loadFeedback();
})();
