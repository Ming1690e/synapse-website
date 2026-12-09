import { CHAPTERS, CATEGORIES, TEAM } from './journey-data.js';

/* ------------------------------------------------------------------
   Small DOM helpers
------------------------------------------------------------------ */
const $ = (id) => document.getElementById(id);

function h(tag, props = {}, ...kids) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v === undefined || v === null || v === false) continue;
    if (k === 'class') node.className = v;
    else if (k === 'text') node.textContent = v;
    else if (k.startsWith('on')) node.addEventListener(k.slice(2), v);
    else node.setAttribute(k, v === true ? '' : v);
  }
  kids.flat(Infinity).forEach((kid) => {
    if (kid === null || kid === undefined || kid === false) return;
    node.append(kid.nodeType ? kid : document.createTextNode(String(kid)));
  });
  return node;
}

const list = (tag, items, cls) => h(tag, { class: cls }, items.map((t) => h('li', { text: t })));
const chapterById = (id) => CHAPTERS.find((c) => c.id === id);
const filled = (v) => (Array.isArray(v) ? v.length > 0 : Boolean(v && (typeof v !== 'string' || v.trim())));
const reduceMotion = () => matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ------------------------------------------------------------------
   Components
------------------------------------------------------------------ */
function Flowchart(fc) {
  return h(
    'figure',
    { class: 'flow' },
    fc.title ? h('figcaption', { class: 'flow-title', text: fc.title }) : null,
    h('ol', {}, fc.nodes.map((n) => h('li', {}, h('span', { text: n })))),
    fc.note ? h('p', { class: 'j-cap', text: fc.note }) : null
  );
}

function CodeBlock(c) {
  return h(
    'figure',
    { class: 'j-code' },
    c.title ? h('figcaption', { text: c.title }) : null,
    h('pre', {}, h('code', { 'data-lang': c.lang || '', text: c.code }))
  );
}

function Block(title, ...content) {
  return h('div', { class: 'j-block' }, h('h5', { text: title }), ...content);
}

function ContributorList(ch) {
  return h(
    'ul',
    { class: 'j-who' },
    ch.contributors.map((c) => {
      const m = TEAM[c.who];
      return h(
        'li',
        {},
        h('span', { class: 'j-avatar', 'aria-hidden': 'true', text: m ? m.initials : '?' }),
        h('div', {}, h('strong', { text: m ? m.name : c.who }), h('span', { class: 'j-role', text: m ? m.role : '' }), h('p', { text: c.did }))
      );
    })
  );
}

/* ------------------------------------------------------------------
   Chapter panel
------------------------------------------------------------------ */
function ChapterBody(ch) {
  const body = h('div', { class: 'j-body' });

  if (filled(ch.intro)) body.append(h('p', { class: 'j-lead', text: ch.intro }));
  if (filled(ch.work)) body.append(Block('Work completed', h('p', { class: 'j-work', text: ch.work })));
  if (filled(ch.objectives)) body.append(Block('Objectives', list('ul', ch.objectives)));
  if (filled(ch.requirements)) body.append(Block('Starting requirements', list('ul', ch.requirements)));
  if (filled(ch.steps)) body.append(Block('Step-by-step workflow', list('ol', ch.steps, 'j-steps')));
  if (filled(ch.tools)) body.append(Block('Software and tools', list('ul', ch.tools, 'j-chips')));
  if (filled(ch.implementation)) body.append(Block('Technical implementation', list('ul', ch.implementation)));
  if (filled(ch.code)) body.append(Block('Code', ch.code.map(CodeBlock)));
  if (filled(ch.flowchart && ch.flowchart.nodes)) body.append(Block('Flowchart', Flowchart(ch.flowchart)));
  if (filled(ch.contributors)) body.append(Block('Who worked on it', ContributorList(ch)));
  if (filled(ch.challenges))
    body.append(
      Block(
        'Challenges and solutions',
        h('dl', { class: 'j-cs' }, ch.challenges.map((c) => [h('dt', { text: c.problem }), h('dd', { text: c.solution })]))
      )
    );
  if (filled(ch.results)) body.append(Block('Final results', list('ul', ch.results, 'j-results')));

  if (filled(ch.related)) {
    body.append(
      h(
        'div',
        { class: 'j-related', role: 'navigation', 'aria-label': `Chapters related to ${ch.id}` },
        h('span', { text: 'Related chapters' }),
        ch.related.map((rid) => {
          const r = chapterById(rid);
          return r
            ? h('a', { href: `#ch-${rid}`, onclick: (e) => { e.preventDefault(); openChapter(rid, true); }, text: `${rid} ${r.title}` })
            : null;
        })
      )
    );
  }
  return body;
}

const panels = new Map();

function ChapterCard(ch) {
  const panelId = `ch-panel-${ch.id}`;
  const btn = h(
    'button',
    { type: 'button', class: 'j-head', 'aria-expanded': 'false', 'aria-controls': panelId },
    h('span', { class: 'j-num', 'aria-hidden': 'true', text: ch.id }),
    h(
      'span',
      { class: 'j-titles' },
      h('span', { class: 'j-title', text: ch.title }),
      h('span', { class: 'j-sum', text: ch.summary }),
      h('span', { class: 'j-tags' }, ch.categories.map((k) => h('span', { class: 'j-tag', text: CATEGORIES[k] || k })))
    ),
    h('span', { class: 'j-chev', 'aria-hidden': 'true' })
  );
  const panel = h('div', { class: 'j-panel', id: panelId, role: 'region', 'aria-label': `Chapter ${ch.id}: ${ch.title}`, hidden: true });
  const card = h('article', { class: 'j-card', id: `ch-${ch.id}`, 'data-id': ch.id }, h('h3', { class: 'j-h' }, btn), panel);
  let built = false;
  const setOpen = (open) => {
    if (open && !built) {
      panel.append(ChapterBody(ch));
      built = true;
    }
    btn.setAttribute('aria-expanded', String(open));
    panel.hidden = !open;
    card.classList.toggle('open', open);
    document.querySelector(`.j-index a[data-id="${ch.id}"]`)?.classList.toggle('open', open);
  };
  btn.addEventListener('click', () => {
    const next = btn.getAttribute('aria-expanded') !== 'true';
    setOpen(next);
    if (next) history.replaceState(null, '', `#ch-${ch.id}`);
  });
  panels.set(ch.id, { card, setOpen });
  return card;
}

function openChapter(id, scroll) {
  const p = panels.get(id);
  if (!p) return;
  if (p.card.hidden) resetFilters();
  p.setOpen(true);
  if (scroll) {
    p.card.scrollIntoView({ behavior: reduceMotion() ? 'auto' : 'smooth', block: 'start' });
    history.replaceState(null, '', `#ch-${id}`);
  }
}

/* ------------------------------------------------------------------
   Chapter index (the main navigation between the nine chapters)
------------------------------------------------------------------ */
function renderIndex() {
  $('j-index').append(
    ...CHAPTERS.map((ch) =>
      h(
        'li',
        {},
        h(
          'a',
          {
            href: `#ch-${ch.id}`,
            'data-id': ch.id,
            onclick: (e) => {
              e.preventDefault();
              openChapter(ch.id, true);
            },
          },
          h('span', { class: 'ix-num', 'aria-hidden': 'true', text: ch.id }),
          h('span', { class: 'ix-title', text: ch.title })
        )
      )
    )
  );
}

/* ------------------------------------------------------------------
   Search and category filter
------------------------------------------------------------------ */
const state = { q: '', cat: 'all' };

function chapterText(ch) {
  return [ch.id, ch.title, ch.summary, ch.intro, ch.work, ...ch.categories.map((k) => CATEGORIES[k]), ...(ch.tools || []), ...(ch.implementation || []), ...(ch.results || [])]
    .join(' ')
    .toLowerCase();
}

function applyFilters() {
  const q = state.q.trim().toLowerCase();
  let shown = 0;
  CHAPTERS.forEach((ch) => {
    const ok = (state.cat === 'all' || ch.categories.includes(state.cat)) && (!q || chapterText(ch).includes(q));
    panels.get(ch.id).card.hidden = !ok;
    document.querySelector(`.j-index a[data-id="${ch.id}"]`)?.closest('li').classList.toggle('dim', !ok);
    if (ok) shown += 1;
  });
  $('j-count').textContent = shown === CHAPTERS.length ? '' : `Showing ${shown} of ${CHAPTERS.length} chapters`;
  $('j-empty').hidden = shown !== 0;
}

function resetFilters() {
  state.q = '';
  state.cat = 'all';
  $('j-search').value = '';
  document.querySelectorAll('.j-filter').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.cat === 'all')));
  applyFilters();
}

function Toolbar() {
  const bar = $('j-filters');
  const mk = (key, label) =>
    h('button', {
      type: 'button',
      class: 'j-filter',
      'data-cat': key,
      'aria-pressed': String(key === 'all'),
      text: label,
      onclick: () => {
        state.cat = key;
        bar.querySelectorAll('.j-filter').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.cat === key)));
        applyFilters();
      },
    });
  bar.append(mk('all', 'All'), ...Object.entries(CATEGORIES).map(([k, v]) => mk(k, v)));
  $('j-search').addEventListener('input', (e) => {
    state.q = e.target.value;
    applyFilters();
  });
  $('j-expand').addEventListener('click', () => CHAPTERS.forEach((c) => !panels.get(c.id).card.hidden && panels.get(c.id).setOpen(true)));
  $('j-collapse').addEventListener('click', () => CHAPTERS.forEach((c) => panels.get(c.id).setOpen(false)));
}

/* ------------------------------------------------------------------
   Hero stats and team
------------------------------------------------------------------ */
function renderHeroStats() {
  const stats = [
    [String(CHAPTERS.length), 'chapters'],
    [String(Object.keys(TEAM).length), 'developers'],
    ['4', 'stages built'],
  ];
  $('j-stats').append(...stats.map(([n, l]) => h('li', {}, h('strong', { text: n }), h('span', { text: l }))));
}

function renderTeam() {
  $('j-team').append(
    ...Object.values(TEAM).map((m) =>
      h(
        'article',
        { class: 'j-member' },
        h('img', { src: m.photo, alt: `Portrait of ${m.name}`, width: 640, height: 800, loading: 'lazy', decoding: 'async' }),
        h('div', {}, h('h3', { text: m.name }), h('p', { class: 'j-role', text: m.role }), h('p', { class: 'j-blurb', text: m.blurb }))
      )
    )
  );
}

/* ------------------------------------------------------------------
   Boot
------------------------------------------------------------------ */
function routeFromHash() {
  const m = /^#ch-(\d\d)$/.exec(location.hash);
  if (m && panels.has(m[1])) openChapter(m[1], true);
}

function init() {
  if (!$('journey')) return;
  renderHeroStats();
  renderIndex();
  const list = $('j-chapters');
  CHAPTERS.forEach((ch) => list.append(ChapterCard(ch)));
  Toolbar();
  applyFilters();
  renderTeam();
  addEventListener('hashchange', routeFromHash);
  routeFromHash();
}

init();
