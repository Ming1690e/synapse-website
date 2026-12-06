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

const st = document.getElementById('stage');
const sb = document.getElementById('shrink');
const sx = document.getElementById('state');
sb.onclick = () => {
  const s = st.classList.toggle('small');
  sb.setAttribute('aria-pressed', String(s));
  sb.textContent = s ? 'Return to normal size' : 'Shrink';
  sx.textContent = s ? 'Shrunk' : 'Normal size';
};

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

// State for Supabase-powered sections
const DEFAULT_LEVELS = [
  { slug: 'prisoner-trail', kicker: 'Tutorial', title: 'Prisoner Trail' },
  { slug: 'prison-spire', kicker: 'Level 1', title: 'Prison Spire' },
  { slug: 'the-cave', kicker: 'Level 2', title: 'The Cave' },
  { slug: 'warmage-court', kicker: 'Level 3', title: 'Warmage Court' },
];

let levels = [...DEFAULT_LEVELS];
let activeLevelSlug = 'prisoner-trail';
let currentUser = null;
let authMode = 'signin';

const levelTabsEl = document.getElementById('level-tabs');
const leaderboardBodyEl = document.getElementById('leaderboard-body');
const leaderboardStatusEl = document.getElementById('leaderboard-status');
const authContainerEl = document.getElementById('auth-container');
const runFormEl = document.getElementById('run-form');
const runLevelSelectEl = document.getElementById('run-level');
const runStatusEl = document.getElementById('run-status');

const feedbackListEl = document.getElementById('feedback-list');
const feedbackFormEl = document.getElementById('feedback-form');
const feedbackLevelSelectEl = document.getElementById('fb-level');
const feedbackFilterEl = document.getElementById('fb-filter');
const feedbackStatusEl = document.getElementById('feedback-status');

function setStatus(el, msg, type = '') {
  if (!el) return;
  if (!msg) {
    el.hidden = true;
    el.textContent = '';
    el.className = 'status-msg';
    return;
  }
  el.hidden = false;
  el.textContent = msg;
  el.className = `status-msg${type ? ` ${type}` : ''}`;
}

function formatClearTime(ms) {
  const mins = Math.floor(ms / 60000);
  const secs = Math.floor((ms % 60000) / 1000);
  const hundredths = Math.floor((ms % 1000) / 10);
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${String(hundredths).padStart(2, '0')}`;
}

function parseTimeInputToMs(raw) {
  const value = raw.trim();
  const mmss = /^(\d{1,3}):([0-5]?\d)(?:\.(\d{1,3}))?$/.exec(value);
  if (mmss) {
    const mins = Number(mmss[1]);
    const secs = Number(mmss[2]);
    const frac = mmss[3] ? Number(mmss[3].padEnd(3, '0').slice(0, 3)) : 0;
    return mins * 60000 + secs * 1000 + frac;
  }
  const secsOnly = /^(\d+)(?:\.(\d{1,3}))?$/.exec(value);
  if (secsOnly) {
    const secs = Number(secsOnly[1]);
    const frac = secsOnly[2] ? Number(secsOnly[2].padEnd(3, '0').slice(0, 3)) : 0;
    return secs * 1000 + frac;
  }
  return null;
}

function formatDate(iso) {
  try {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }).format(new Date(iso));
  } catch {
    return '';
  }
}

function levelTitleBySlug(slug) {
  const found = levels.find((l) => l.slug === slug);
  return found ? `${found.kicker}: ${found.title}` : 'General';
}

function renderLevelControls() {
  if (levelTabsEl) {
    levelTabsEl.replaceChildren();
    levels.forEach((lvl) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `tab${lvl.slug === activeLevelSlug ? ' on' : ''}`;
      btn.textContent = lvl.title;
      btn.onclick = () => {
        activeLevelSlug = lvl.slug;
        renderLevelControls();
        loadLeaderboard();
      };
      levelTabsEl.appendChild(btn);
    });
  }

  if (runLevelSelectEl) {
    const prev = runLevelSelectEl.value || activeLevelSlug;
    runLevelSelectEl.replaceChildren();
    levels.forEach((lvl) => {
      const opt = document.createElement('option');
      opt.value = lvl.slug;
      opt.textContent = `${lvl.kicker} — ${lvl.title}`;
      runLevelSelectEl.appendChild(opt);
    });
    runLevelSelectEl.value = prev;
  }

  if (feedbackLevelSelectEl) {
    const prev = feedbackLevelSelectEl.value;
    feedbackLevelSelectEl.replaceChildren();
    const generalOpt = document.createElement('option');
    generalOpt.value = '';
    generalOpt.textContent = 'General / Overall Game';
    feedbackLevelSelectEl.appendChild(generalOpt);
    levels.forEach((lvl) => {
      const opt = document.createElement('option');
      opt.value = lvl.slug;
      opt.textContent = `${lvl.kicker} — ${lvl.title}`;
      feedbackLevelSelectEl.appendChild(opt);
    });
    if (prev) feedbackLevelSelectEl.value = prev;
  }
}

async function loadLevels() {
  if (!isSupabaseConfigured) {
    renderLevelControls();
    return;
  }
  const { data, error } = await supabase
    .from('levels')
    .select('slug, kicker, title, sort_order')
    .order('sort_order', { ascending: true });

  if (!error && Array.isArray(data) && data.length > 0) {
    levels = data;
    if (!levels.some((l) => l.slug === activeLevelSlug)) {
      activeLevelSlug = levels[0].slug;
    }
  }
  renderLevelControls();
}

async function loadLeaderboard() {
  if (!leaderboardBodyEl) return;
  if (!isSupabaseConfigured) {
    setStatus(leaderboardStatusEl, 'Supabase environment variables are not configured.', 'err');
    return;
  }

  setStatus(leaderboardStatusEl, '');
  const { data, error } = await supabase
    .from('leaderboard_entries')
    .select('id, user_id, player_name, clear_time_ms, deaths, notes, created_at')
    .eq('level_slug', activeLevelSlug)
    .order('clear_time_ms', { ascending: true })
    .order('deaths', { ascending: true })
    .limit(20);

  if (error) {
    setStatus(leaderboardStatusEl, `Could not load leaderboard: ${error.message}`, 'err');
    return;
  }

  leaderboardBodyEl.replaceChildren();
  if (!data || data.length === 0) {
    const tr = document.createElement('tr');
    const td = document.createElement('td');
    td.colSpan = 5;
    td.className = 'empty-state';
    td.textContent = 'No runs recorded for this stage yet. Sign in to claim the first rank.';
    tr.appendChild(td);
    leaderboardBodyEl.appendChild(tr);
    return;
  }

  data.forEach((row, index) => {
    const tr = document.createElement('tr');

    const rankTd = document.createElement('td');
    rankTd.textContent = `#${index + 1}`;

    const nameTd = document.createElement('td');
    nameTd.textContent = row.player_name;
    if (row.notes) {
      const noteEl = document.createElement('div');
      noteEl.style.fontSize = '13px';
      noteEl.style.color = 'var(--mute)';
      noteEl.textContent = row.notes;
      nameTd.appendChild(noteEl);
    }

    const timeTd = document.createElement('td');
    timeTd.className = 'num';
    timeTd.textContent = formatClearTime(row.clear_time_ms);

    const deathsTd = document.createElement('td');
    deathsTd.textContent = String(row.deaths);

    const actionTd = document.createElement('td');
    if (currentUser && row.user_id === currentUser.id) {
      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'btn-link danger';
      delBtn.textContent = 'Remove';
      delBtn.onclick = async () => {
        const { error: delErr } = await supabase
          .from('leaderboard_entries')
          .delete()
          .eq('id', row.id);
        if (delErr) {
          setStatus(leaderboardStatusEl, delErr.message, 'err');
        } else {
          loadLeaderboard();
        }
      };
      actionTd.appendChild(delBtn);
    } else {
      actionTd.textContent = formatDate(row.created_at);
    }

    tr.append(rankTd, nameTd, timeTd, deathsTd, actionTd);
    leaderboardBodyEl.appendChild(tr);
  });
}

function renderAuthUI() {
  if (!authContainerEl || !runFormEl) return;
  authContainerEl.replaceChildren();

  if (!isSupabaseConfigured) {
    runFormEl.hidden = true;
    setStatus(runStatusEl, 'Configure VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY to enable player auth.', 'err');
    return;
  }

  if (currentUser) {
    runFormEl.hidden = false;
    const bar = document.createElement('div');
    bar.className = 'auth-bar';

    const label = document.createElement('span');
    label.textContent = `Signed in as ${currentUser.email}`;

    const outBtn = document.createElement('button');
    outBtn.type = 'button';
    outBtn.className = 'btn ghost sm';
    outBtn.textContent = 'Sign out';
    outBtn.onclick = async () => {
      await supabase.auth.signOut();
    };

    bar.append(label, outBtn);
    authContainerEl.appendChild(bar);
    return;
  }

  runFormEl.hidden = true;
  const form = document.createElement('form');
  form.className = 'auth-box';

  const info = document.createElement('p');
  info.textContent =
    authMode === 'signin'
      ? 'Sign in with your adventurer account to submit dungeon clear times.'
      : 'Create an adventurer account to post runs to the leaderboard.';

  const emailField = document.createElement('div');
  emailField.className = 'field';
  const emailLabel = document.createElement('label');
  emailLabel.htmlFor = 'auth-email';
  emailLabel.textContent = 'Email';
  const emailInput = document.createElement('input');
  emailInput.id = 'auth-email';
  emailInput.type = 'email';
  emailInput.required = true;
  emailInput.placeholder = 'adventurer@example.com';
  emailField.append(emailLabel, emailInput);

  const pwField = document.createElement('div');
  pwField.className = 'field';
  const pwLabel = document.createElement('label');
  pwLabel.htmlFor = 'auth-password';
  pwLabel.textContent = 'Password';
  const pwInput = document.createElement('input');
  pwInput.id = 'auth-password';
  pwInput.type = 'password';
  pwInput.required = true;
  pwInput.minLength = 6;
  pwInput.placeholder = 'At least 6 characters';
  pwField.append(pwLabel, pwInput);

  const actions = document.createElement('div');
  actions.style.display = 'flex';
  actions.style.gap = '12px';
  actions.style.alignItems = 'center';
  actions.style.flexWrap = 'wrap';

  const submitBtn = document.createElement('button');
  submitBtn.type = 'submit';
  submitBtn.className = 'btn solid sm';
  submitBtn.textContent = authMode === 'signin' ? 'Sign in' : 'Create account';

  const switchBtn = document.createElement('button');
  switchBtn.type = 'button';
  switchBtn.className = 'btn-link';
  switchBtn.textContent =
    authMode === 'signin' ? 'Need an account? Sign up' : 'Already have an account? Sign in';
  switchBtn.onclick = () => {
    authMode = authMode === 'signin' ? 'signup' : 'signin';
    setStatus(runStatusEl, '');
    renderAuthUI();
  };

  actions.append(submitBtn, switchBtn);
  form.append(info, emailField, pwField, actions);

  form.onsubmit = async (e) => {
    e.preventDefault();
    submitBtn.disabled = true;
    setStatus(runStatusEl, '');

    const email = emailInput.value.trim();
    const password = pwInput.value;

    const result =
      authMode === 'signin'
        ? await supabase.auth.signInWithPassword({ email, password })
        : await supabase.auth.signUp({ email, password });

    submitBtn.disabled = false;

    if (result.error) {
      setStatus(runStatusEl, result.error.message, 'err');
      return;
    }

    if (authMode === 'signup' && !result.data.session) {
      setStatus(
        runStatusEl,
        'Account created! Check your inbox to confirm your email before signing in.',
        'ok'
      );
      authMode = 'signin';
      renderAuthUI();
    } else {
      setStatus(runStatusEl, 'Signed in successfully.', 'ok');
    }
  };

  authContainerEl.appendChild(form);
}

if (runFormEl) {
  runFormEl.onsubmit = async (e) => {
    e.preventDefault();
    if (!currentUser || !isSupabaseConfigured) return;

    const playerName = document.getElementById('run-name').value.trim();
    const levelSlug = runLevelSelectEl.value;
    const rawTime = document.getElementById('run-time').value;
    const deaths = Number(document.getElementById('run-deaths').value || 0);
    const notes = document.getElementById('run-notes').value.trim();

    const clearTimeMs = parseTimeInputToMs(rawTime);
    if (!clearTimeMs || clearTimeMs <= 0) {
      setStatus(runStatusEl, 'Enter a valid clear time such as 01:42.50 or 102.5.', 'err');
      return;
    }

    const submitBtn = runFormEl.querySelector('button[type="submit"]');
    submitBtn.disabled = true;
    setStatus(runStatusEl, '');

    const { error } = await supabase.from('leaderboard_entries').insert({
      user_id: currentUser.id,
      player_name: playerName,
      level_slug: levelSlug,
      clear_time_ms: clearTimeMs,
      deaths,
      notes: notes || null,
    });

    submitBtn.disabled = false;

    if (error) {
      setStatus(runStatusEl, error.message, 'err');
      return;
    }

    runFormEl.reset();
    activeLevelSlug = levelSlug;
    renderLevelControls();
    setStatus(runStatusEl, 'Run recorded on the leaderboard!', 'ok');
    loadLeaderboard();
  };
}

async function loadFeedback() {
  if (!feedbackListEl) return;
  if (!isSupabaseConfigured) {
    setStatus(feedbackStatusEl, 'Supabase environment variables are not configured.', 'err');
    return;
  }

  const filterCategory = feedbackFilterEl ? feedbackFilterEl.value : 'all';
  let query = supabase
    .from('playtest_feedback')
    .select('id, user_id, player_name, level_slug, rating, category, comment, created_at')
    .order('created_at', { ascending: false })
    .limit(25);

  if (filterCategory && filterCategory !== 'all') {
    query = query.eq('category', filterCategory);
  }

  const { data, error } = await query;
  if (error) {
    setStatus(feedbackStatusEl, `Could not load feedback: ${error.message}`, 'err');
    return;
  }

  feedbackListEl.replaceChildren();
  if (!data || data.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'empty-state';
    empty.textContent = 'No playtest notes yet. Share your thoughts on the dungeon!';
    feedbackListEl.appendChild(empty);
    return;
  }

  data.forEach((item) => {
    const card = document.createElement('article');
    card.className = 'fb-item';

    const top = document.createElement('div');
    top.className = 'fb-top';

    const author = document.createElement('strong');
    author.textContent = item.player_name;

    const stars = document.createElement('span');
    stars.className = 'stars';
    stars.setAttribute('aria-label', `${item.rating} out of 5 stars`);
    stars.textContent = '★'.repeat(item.rating) + '☆'.repeat(5 - item.rating);

    top.append(author, stars);

    const meta = document.createElement('div');
    meta.className = 'fb-meta';

    const catBadge = document.createElement('span');
    catBadge.className = 'badge violet';
    catBadge.textContent = item.category;

    const lvlBadge = document.createElement('span');
    lvlBadge.className = 'badge';
    lvlBadge.textContent = item.level_slug ? levelTitleBySlug(item.level_slug) : 'General';

    const dateSpan = document.createElement('span');
    dateSpan.textContent = formatDate(item.created_at);

    meta.append(catBadge, lvlBadge, dateSpan);

    if (currentUser && item.user_id === currentUser.id) {
      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'btn-link danger';
      delBtn.textContent = 'Delete';
      delBtn.onclick = async () => {
        const { error: delErr } = await supabase
          .from('playtest_feedback')
          .delete()
          .eq('id', item.id);
        if (delErr) {
          setStatus(feedbackStatusEl, delErr.message, 'err');
        } else {
          loadFeedback();
        }
      };
      meta.appendChild(delBtn);
    }

    const body = document.createElement('p');
    body.className = 'fb-comment';
    body.textContent = item.comment;

    card.append(top, meta, body);
    feedbackListEl.appendChild(card);
  });
}

if (feedbackFilterEl) {
  feedbackFilterEl.onchange = () => loadFeedback();
}

if (feedbackFormEl) {
  feedbackFormEl.onsubmit = async (e) => {
    e.preventDefault();
    if (!isSupabaseConfigured) return;

    const playerName = document.getElementById('fb-name').value.trim();
    const levelSlug = feedbackLevelSelectEl.value || null;
    const category = document.getElementById('fb-category').value;
    const rating = Number(document.getElementById('fb-rating').value);
    const comment = document.getElementById('fb-comment').value.trim();

    const submitBtn = feedbackFormEl.querySelector('button[type="submit"]');
    submitBtn.disabled = true;
    setStatus(feedbackStatusEl, '');

    const { error } = await supabase.from('playtest_feedback').insert({
      user_id: currentUser ? currentUser.id : null,
      player_name: playerName,
      level_slug: levelSlug,
      category,
      rating,
      comment,
    });

    submitBtn.disabled = false;

    if (error) {
      setStatus(feedbackStatusEl, error.message, 'err');
      return;
    }

    feedbackFormEl.reset();
    setStatus(feedbackStatusEl, 'Thank you! Your playtest feedback has been recorded.', 'ok');
    loadFeedback();
  };
}

// Initialize app
async function init() {
  await loadLevels();

  if (isSupabaseConfigured) {
    const { data: sessionData } = await supabase.auth.getSession();
    currentUser = sessionData?.session?.user ?? null;

    supabase.auth.onAuthStateChange((_event, session) => {
      currentUser = session?.user ?? null;
      renderAuthUI();
      loadLeaderboard();
      loadFeedback();
    });
  }

  renderAuthUI();
  await Promise.all([loadLeaderboard(), loadFeedback()]);
}

init();
