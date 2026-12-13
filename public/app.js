const state = {
  token: localStorage.getItem('ielts_token') || null,
  user: null,
  progress: null,
  activeBand: 6,
  activePageNumber: 1,
  bandPages: [],
  filteredPages: [],
  grammar: [],
  mocks: [],
  cheatsheet: null,
  authMode: 'login',
  mockTimerId: null
};

function getStaticStore(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) || fallback;
  } catch {
    return fallback;
  }
}

function setStaticStore(key, val) {
  localStorage.setItem(key, JSON.stringify(val));
}

function getStaticUsers() {
  return getStaticStore('ielts_users_v1', []);
}

function getStaticUserFromToken() {
  if (!state.token || !state.token.startsWith('static:')) return null;
  const uid = Number(state.token.split(':')[1]);
  return getStaticUsers().find((u) => u.id === uid) || null;
}

async function api(url, opts = {}) {
  // Static GitHub Pages engine using window.IELTS_DATA + localStorage
  if (window.IELTS_DATA) {
    const method = (opts.method || 'GET').toUpperCase();
    const body = opts.body ? JSON.parse(opts.body) : {};
    const D = window.IELTS_DATA;

    if (url === '/api/auth/login' && method === 'POST') {
      const email = String(body.email || '').trim().toLowerCase();
      const user = getStaticUsers().find((u) => u.email === email && u.password === body.password);
      if (!user) throw new Error('Invalid email or password.');
      const { password, ...safeUser } = user;
      return { token: `static:${user.id}`, user: safeUser };
    }

    if (url === '/api/auth/register' && method === 'POST') {
      const email = String(body.email || '').trim().toLowerCase();
      const users = getStaticUsers();
      if (users.some((u) => u.email === email)) throw new Error('An account with this email already exists.');
      const newUser = {
        id: Date.now(),
        name: String(body.name || 'Student').trim(),
        email,
        password: body.password,
        track: body.track === 'Professional' ? 'Professional' : 'Academic',
        target_band: [6, 7, 8, 9].includes(Number(body.targetBand)) ? Number(body.targetBand) : 7
      };
      users.push(newUser);
      setStaticStore('ielts_users_v1', users);
      const { password, ...safeUser } = newUser;
      return { token: `static:${newUser.id}`, user: safeUser };
    }

    if (url === '/api/auth/forgot-password' && method === 'POST') {
      const email = String(body.email || '').trim().toLowerCase();
      const newPassword = String(body.newPassword || '');
      if (newPassword.length < 4) throw new Error('New password must be at least 4 characters.');
      const users = getStaticUsers();
      const idx = users.findIndex((u) => u.email === email);
      if (idx === -1) throw new Error('No account found with that email on this browser. Click "Create Account" to register.');
      users[idx].password = newPassword;
      setStaticStore('ielts_users_v1', users);
      return { message: 'Password updated! You can now log in with your new password.' };
    }

    if (url === '/api/auth/me') {
      const u = getStaticUserFromToken();
      if (!u) throw new Error('Authentication required');
      const { password, ...safeUser } = u;
      return { user: safeUser };
    }

    if (url === '/api/auth/profile' && method === 'PATCH') {
      const u = getStaticUserFromToken();
      if (!u) throw new Error('Authentication required');
      const users = getStaticUsers().map((item) =>
        item.id === u.id
          ? {
              ...item,
              track: body.track || item.track,
              target_band: body.targetBand ? Number(body.targetBand) : item.target_band
            }
          : item
      );
      setStaticStore('ielts_users_v1', users);
      const updated = users.find((x) => x.id === u.id);
      const { password, ...safeUser } = updated;
      return { user: safeUser };
    }

    if (url.startsWith('/api/curriculum/')) {
      const band = Number(url.split('/').pop());
      return { band, profile: D.BAND_PROFILES[band], pages: D.CURRICULUM[band] || [] };
    }
    if (url === '/api/grammar') return { guides: D.GRAMMAR_GUIDES };
    if (url === '/api/cheatsheet') return D.CHEATSHEET;
    if (url === '/api/skills') return D.SKILLS;
    if (url === '/api/mocks') return { mocks: D.MOCK_TESTS };

    if (url === '/api/progress/summary') {
      const u = getStaticUserFromToken();
      if (!u) throw new Error('Authentication required');
      const allProg = getStaticStore('ielts_progress_v1', {});
      const userProg = allProg[u.id] || { pages: { 6: [], 7: [], 8: [], 9: [] }, mocks: [] };
      const completedByBand = {
        6: (userProg.pages[6] || []).length,
        7: (userProg.pages[7] || []).length,
        8: (userProg.pages[8] || []).length,
        9: (userProg.pages[9] || []).length
      };
      const avgBand = userProg.mocks.length
        ? Number((userProg.mocks.reduce((a, m) => a + m.estimated_band, 0) / userProg.mocks.length).toFixed(1))
        : null;
      return {
        completedByBand,
        completedPages: userProg.pages,
        totalPagesCompleted: Object.values(completedByBand).reduce((a, b) => a + b, 0),
        totalAvailablePages: 400,
        mockHistory: userProg.mocks,
        averageMockBand: avgBand
      };
    }

    if (url === '/api/progress/page' && method === 'POST') {
      const u = getStaticUserFromToken();
      if (!u) throw new Error('Authentication required');
      const allProg = getStaticStore('ielts_progress_v1', {});
      const userProg = allProg[u.id] || { pages: { 6: [], 7: [], 8: [], 9: [] }, mocks: [] };
      const b = Number(body.band);
      const pNum = Number(body.pageNumber);
      const list = new Set(userProg.pages[b] || []);
      if (body.completed) list.add(pNum);
      else list.delete(pNum);
      userProg.pages[b] = Array.from(list);
      allProg[u.id] = userProg;
      setStaticStore('ielts_progress_v1', allProg);
      return { band: b, pageNumber: pNum, completed: body.completed, bandCompletedCount: list.size };
    }

    if (url.startsWith('/api/mocks/') && url.endsWith('/submit') && method === 'POST') {
      const u = getStaticUserFromToken();
      if (!u) throw new Error('Authentication required');
      const mockId = url.split('/')[3];
      const mock = D.MOCK_TESTS.find((m) => m.id === mockId);
      let score = 0;
      const review = mock.questions.map((q) => {
        const sel = body.answers?.[q.id];
        const isCorrect = Number(sel) === q.answerIndex;
        if (isCorrect) score++;
        return { id: q.id, isCorrect, explanation: q.explanation };
      });
      const total = mock.questions.length;
      const baseBand = mock.targetBand.includes('8.0') ? 6.0 : 5.0;
      const estimatedBand = Number(Math.min(9.0, baseBand + (score / total) * 3.0).toFixed(1));

      const allProg = getStaticStore('ielts_progress_v1', {});
      const userProg = allProg[u.id] || { pages: { 6: [], 7: [], 8: [], 9: [] }, mocks: [] };
      userProg.mocks.unshift({ mock_id: mock.id, track: mock.track, score, total, estimated_band: estimatedBand });
      userProg.mocks = userProg.mocks.slice(0, 20);
      allProg[u.id] = userProg;
      setStaticStore('ielts_progress_v1', allProg);
      return { mockId: mock.id, title: mock.title, score, total, estimatedBand, review };
    }
  }

  const headers = { 'Content-Type': 'application/json', ...(opts.headers || {}) };
  if (state.token) headers.Authorization = `Bearer ${state.token}`;
  const res = await fetch(url, { ...opts, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data;
}

// Audio & Toast helpers
let toastTimer = null;
function showToast(msg) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
}

function getPreferredVoice() {
  if (!('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices() || [];
  return (
    voices.find((v) => /en[-_]GB/i.test(v.lang)) ||
    voices.find((v) => /en[-_]US/i.test(v.lang)) ||
    voices.find((v) => /^en/i.test(v.lang)) ||
    null
  );
}

function stopAllAudio() {
  if ('speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {}
  }
}

// Navigation
document.querySelectorAll('.nav-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    stopAllAudio();
    document.querySelectorAll('.nav-btn').forEach((b) => b.classList.remove('active'));
    document.querySelectorAll('.view').forEach((v) => v.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById(`view-${btn.dataset.view}`).classList.add('active');
  });
});

// Auth UI
const authModal = document.getElementById('authModal');
document.getElementById('openAuthBtn').addEventListener('click', () => (authModal.style.display = 'flex'));
document.getElementById('closeAuthBtn').addEventListener('click', () => (authModal.style.display = 'none'));
authModal.addEventListener('click', (e) => {
  if (e.target === authModal) authModal.style.display = 'none';
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && authModal.style.display === 'flex') authModal.style.display = 'none';
});

document.getElementById('tabLogin').addEventListener('click', () => setAuthMode('login'));
document.getElementById('tabRegister').addEventListener('click', () => setAuthMode('register'));
document.getElementById('tabForgot').addEventListener('click', () => setAuthMode('forgot'));
document.getElementById('forgotLinkBtn').addEventListener('click', () => setAuthMode('forgot'));

function setAuthMode(mode) {
  state.authMode = mode;
  document.getElementById('tabLogin').classList.toggle('active', mode === 'login');
  document.getElementById('tabRegister').classList.toggle('active', mode === 'register');
  document.getElementById('tabForgot').classList.toggle('active', mode === 'forgot');
  document.getElementById('registerFields').style.display = mode === 'register' ? 'block' : 'none';
  document.getElementById('confirmPasswordGroup').style.display = mode === 'forgot' ? 'block' : 'none';
  document.getElementById('forgotLinkWrap').style.display = mode === 'login' ? 'block' : 'none';
  document.getElementById('authConfirmPassword').required = mode === 'forgot';
  document.getElementById('authModalTitle').textContent =
    mode === 'register' ? 'Create Account' : mode === 'forgot' ? 'Reset Password' : 'Simple Login';
  document.getElementById('authPasswordLabel').textContent = mode === 'forgot' ? 'New Password' : 'Password';
  document.getElementById('authSubmitBtn').textContent =
    mode === 'register' ? 'Create Account' : mode === 'forgot' ? 'Reset Password' : 'Login';
  document.getElementById('authError').textContent = '';
  document.getElementById('authSuccess').textContent = '';
}

document.getElementById('authForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  document.getElementById('authError').textContent = '';
  document.getElementById('authSuccess').textContent = '';
  try {
    const email = document.getElementById('authEmail').value;
    const password = document.getElementById('authPassword').value;
    if (state.authMode === 'forgot') {
      const confirmPw = document.getElementById('authConfirmPassword').value;
      if (password !== confirmPw) {
        document.getElementById('authError').textContent = 'Passwords do not match.';
        return;
      }
      const res = await api('/api/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ email, newPassword: password })
      });
      document.getElementById('authPassword').value = '';
      document.getElementById('authConfirmPassword').value = '';
      setAuthMode('login');
      document.getElementById('authSuccess').textContent = res.message;
      showToast('Password updated! You can now log in.');
      return;
    }
    let res;
    if (state.authMode === 'register') {
      res = await api('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          name: document.getElementById('authName').value,
          email,
          password,
          track: document.getElementById('authTrack').value,
          targetBand: Number(document.getElementById('authBand').value)
        })
      });
    } else {
      res = await api('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password })
      });
    }
    completeAuth(res);
  } catch (err) {
    document.getElementById('authError').textContent = err.message;
  }
});

function completeAuth(res) {
  state.token = res.token;
  state.user = res.user;
  localStorage.setItem('ielts_token', res.token);
  authModal.style.display = 'none';
  renderAuthArea();
  loadProgress();
}

function logout() {
  state.token = null;
  state.user = null;
  state.progress = null;
  localStorage.removeItem('ielts_token');
  renderAuthArea();
  renderDashboard();
  renderPageGrid();
  renderCurrentPage();
}

function renderAuthArea() {
  const area = document.getElementById('authArea');
  if (!state.user) {
    area.innerHTML = `<button class="btn btn-primary btn-sm" id="openAuthBtn">Login / Sign Up</button>`;
    document.getElementById('openAuthBtn').addEventListener('click', () => (authModal.style.display = 'flex'));
    document.getElementById('profileControls').style.display = 'none';
  } else {
    area.innerHTML = `
      <span class="badge">${state.user.name} (${state.user.track} • B${state.user.target_band})</span>
      <button class="btn btn-outline btn-sm" id="logoutBtn">Logout</button>
    `;
    document.getElementById('logoutBtn').addEventListener('click', logout);
    document.getElementById('profileControls').style.display = 'flex';
    document.getElementById('profileTrackSelect').value = state.user.track;
    document.getElementById('profileBandSelect').value = String(state.user.target_band);
  }
}

document.getElementById('profileTrackSelect').addEventListener('change', updateProfile);
document.getElementById('profileBandSelect').addEventListener('change', updateProfile);

async function updateProfile() {
  if (!state.user) return;
  const track = document.getElementById('profileTrackSelect').value;
  const targetBand = Number(document.getElementById('profileBandSelect').value);
  const res = await api('/api/auth/profile', {
    method: 'PATCH',
    body: JSON.stringify({ track, targetBand })
  });
  state.user = res.user;
  renderAuthArea();
  renderDashboard();
}

async function loadProgress() {
  if (!state.token) {
    renderDashboard();
    return;
  }
  try {
    state.progress = await api('/api/progress/summary');
    renderDashboard();
    renderPageGrid();
    renderCurrentPage();
  } catch {
    logout();
  }
}

function renderDashboard() {
  const p = state.progress;
  document.getElementById('welcomeText').textContent = state.user
    ? `Welcome back, ${state.user.name}! Track your 100-page study modules and mock tests below.`
    : 'Log in or create an account to save completed pages and mock test scores.';

  document.getElementById('statPagesTotal').textContent = p ? `${p.totalPagesCompleted} / 400` : '0 / 400';
  document.getElementById('statTrack').textContent = state.user ? state.user.track : 'Academic';
  document.getElementById('statTargetBand').textContent = state.user ? `Band ${state.user.target_band}.0` : 'Band 7.0';
  document.getElementById('statAvgBand').textContent = p && p.averageMockBand ? `Band ${p.averageMockBand}` : '—';

  const grid = document.getElementById('bandProgressGrid');
  grid.innerHTML = [6, 7, 8, 9]
    .map((band) => {
      const done = p ? p.completedByBand[band] || 0 : 0;
      return `
        <div class="band-card">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <strong>Band ${band}.0</strong>
            <span class="muted">${done} / 100 pages</span>
          </div>
          <div class="progress-track"><div class="progress-fill" style="width:${done}%"></div></div>
          <div style="display:flex;gap:0.4rem;margin-top:0.5rem;">
            <button class="btn btn-primary btn-sm" onclick="openBandStudy(${band})">Study Band ${band}</button>
            <button class="btn btn-outline btn-sm" onclick="downloadBandPdf(${band})">100p PDF</button>
          </div>
        </div>
      `;
    })
    .join('');

  const hist = document.getElementById('mockHistoryList');
  if (!p || !p.mockHistory.length) {
    hist.innerHTML = '<p class="muted">No mock tests submitted yet.</p>';
  } else {
    hist.innerHTML = p.mockHistory
      .map(
        (m) => `
        <div style="display:flex;justify-content:space-between;padding:0.5rem 0;border-bottom:1px solid var(--border);">
          <span><strong>${m.mock_id}</strong> (${m.track})</span>
          <span>Score: ${m.score}/${m.total} • <strong>Est. Band ${m.estimated_band}</strong></span>
        </div>
      `
      )
      .join('');
  }
}

window.openBandStudy = function (band) {
  document.querySelector('[data-view="study"]').click();
  selectBand(band);
};

// 100-Page Band Study
document.querySelectorAll('#bandPills .pill').forEach((pill) => {
  pill.addEventListener('click', () => selectBand(Number(pill.dataset.band)));
});
document.getElementById('moduleFilter').addEventListener('change', applyStudyFilters);
document.getElementById('trackFilter').addEventListener('change', applyStudyFilters);
document.getElementById('pageSearch').addEventListener('input', applyStudyFilters);

async function selectBand(band) {
  state.activeBand = band;
  document.querySelectorAll('#bandPills .pill').forEach((p) => p.classList.toggle('active', Number(p.dataset.band) === band));
  const pdfBtn = document.getElementById('downloadBandPdfBtn');
  pdfBtn.textContent = `Download Band ${band} PDF (100p)`;

  const data = await api(`/api/curriculum/${band}`);
  state.bandPages = data.pages;
  state.activePageNumber = 1;
  applyStudyFilters();
}

function applyStudyFilters() {
  const mod = document.getElementById('moduleFilter').value;
  const trk = document.getElementById('trackFilter').value;
  const q = document.getElementById('pageSearch').value.toLowerCase().trim();

  state.filteredPages = state.bandPages.filter((p) => {
    if (mod !== 'All' && p.module !== mod) return false;
    if (trk !== 'All' && p.trackFocus !== 'Both' && p.trackFocus !== trk) return false;
    if (q && !p.title.toLowerCase().includes(q) && !p.explanation.toLowerCase().includes(q)) return false;
    return true;
  });

  if (state.filteredPages.length && !state.filteredPages.some((p) => p.pageNumber === state.activePageNumber)) {
    state.activePageNumber = state.filteredPages[0].pageNumber;
  }
  renderPageGrid();
  renderCurrentPage();
}

function isPageDone(band, pageNum) {
  return state.progress?.completedPages?.[band]?.includes(pageNum) || false;
}

function renderPageGrid() {
  const grid = document.getElementById('pageGrid');
  document.getElementById('filteredCount').textContent = state.filteredPages.length;
  const doneCount = state.progress?.completedByBand?.[state.activeBand] || 0;
  document.getElementById('bandDoneBadge').textContent = `${doneCount}/100 done`;

  grid.innerHTML = state.filteredPages
    .map((p) => {
      const done = isPageDone(state.activeBand, p.pageNumber);
      const active = p.pageNumber === state.activePageNumber;
      return `<button class="page-num-btn ${done ? 'done' : ''} ${active ? 'active' : ''}" onclick="goToPage(${p.pageNumber})">${p.pageNumber}</button>`;
    })
    .join('');
}

window.goToPage = function (pageNum) {
  stopAllAudio();
  state.activePageNumber = pageNum;
  renderPageGrid();
  renderCurrentPage();
};

window.resetStudyFilters = function () {
  document.getElementById('moduleFilter').value = 'All';
  document.getElementById('trackFilter').value = 'All';
  document.getElementById('pageSearch').value = '';
  applyStudyFilters();
};

window.playStudyPageAudio = function (band, pageNum) {
  const statusEl = document.getElementById('studyAudioStatus');
  if (!('speechSynthesis' in window)) {
    if (statusEl) statusEl.textContent = 'Audio playback is not supported in this browser.';
    return;
  }
  const page = state.bandPages.find((p) => p.band === band && p.pageNumber === pageNum);
  if (!page) return;
  stopAllAudio();

  const rate = Number(document.getElementById('studyAudioRate')?.value) || 1;
  const segments = [
    `Band ${page.band}, Page ${page.pageNumber}: ${page.title}.`,
    `Learning objective: ${page.objective}`,
    `Explanation: ${page.explanation}`,
    `Academic example: ${page.academicExample}`,
    `Professional example: ${page.professionalExample}`,
    `Common mistake to avoid: ${page.commonMistake}`,
    `Examiner pro tip: ${page.proTip}`
  ];

  let idx = 0;
  const voice = getPreferredVoice();

  function speakNext() {
    if (idx >= segments.length) {
      if (statusEl) statusEl.textContent = 'Study audio finished.';
      return;
    }
    if (statusEl) statusEl.textContent = `Speaking section ${idx + 1} of ${segments.length}...`;
    const utt = new SpeechSynthesisUtterance(segments[idx]);
    if (voice) utt.voice = voice;
    utt.rate = rate;
    utt.onend = () => {
      idx++;
      speakNext();
    };
    window.speechSynthesis.speak(utt);
  }
  speakNext();
};

window.togglePauseStudyAudio = function () {
  if (!('speechSynthesis' in window)) return;
  const statusEl = document.getElementById('studyAudioStatus');
  if (window.speechSynthesis.paused) {
    window.speechSynthesis.resume();
    if (statusEl) statusEl.textContent = 'Resumed study audio.';
  } else if (window.speechSynthesis.speaking) {
    window.speechSynthesis.pause();
    if (statusEl) statusEl.textContent = 'Paused.';
  }
};

function renderCurrentPage() {
  const reader = document.getElementById('pageReader');
  const page = state.bandPages.find((p) => p.pageNumber === state.activePageNumber);
  if (!page || state.filteredPages.length === 0) {
    reader.innerHTML = `
      <div class="box">
        <p class="muted" style="margin:0 0 0.6rem;">No pages match your current filter or search.</p>
        <button class="btn btn-primary btn-sm" onclick="resetStudyFilters()">Reset Filters</button>
      </div>
    `;
    return;
  }
  const done = isPageDone(page.band, page.pageNumber);
  const qc = page.quickCheck;

  reader.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.5rem;">
      <div>
        <span class="badge">Band ${page.band}.0 • Page ${page.pageNumber} of 100</span>
        <span class="badge badge-teal">${page.module}</span>
        <span class="badge">${page.trackFocus}</span>
      </div>
      <button class="btn btn-sm ${done ? 'btn-success' : 'btn-outline'}" id="togglePageDoneBtn">
        ${done ? '✓ Completed' : 'Mark Page Complete'}
      </button>
    </div>

    <div class="audio-bar">
      <div>
        <span class="audio-status" id="studyAudioStatus">🔊 Study Audio: Listen to this page</span>
      </div>
      <div class="inline-controls">
        <select id="studyAudioRate" aria-label="Study audio speed">
          <option value="0.85">0.85x</option>
          <option value="1" selected>1.0x</option>
          <option value="1.15">1.15x</option>
        </select>
        <button class="btn btn-primary btn-sm" type="button" onclick="playStudyPageAudio(${page.band}, ${page.pageNumber})">▶ Play</button>
        <button class="btn btn-outline btn-sm" type="button" onclick="togglePauseStudyAudio()">⏸ Pause/Resume</button>
        <button class="btn btn-outline btn-sm" type="button" onclick="stopAllAudio();document.getElementById('studyAudioStatus').textContent='Stopped.';">■ Stop</button>
      </div>
    </div>

    <h2 style="margin:0.75rem 0 0.25rem;">${page.title}</h2>
    <p class="muted" style="margin-top:0;"><strong>Objective:</strong> ${page.objective}</p>

    <div class="box">
      <h4>Core Explanation</h4>
      <p style="margin:0;">${page.explanation}</p>
    </div>

    <div class="box box-acad">
      <h4>Academic Example</h4>
      <p style="margin:0;">${page.academicExample}</p>
    </div>

    <div class="box box-prof">
      <h4>Professional / General Training Example</h4>
      <p style="margin:0;">${page.professionalExample}</p>
    </div>

    <div class="box box-warn">
      <h4>Common Mistake to Avoid</h4>
      <p style="margin:0;">${page.commonMistake}</p>
    </div>

    <div class="box">
      <h4>Examiner Pro Tip</h4>
      <p style="margin:0;">${page.proTip}</p>
    </div>

    <div class="box">
      <h4>Quick Check</h4>
      <p style="margin:0 0 0.5rem;"><strong>${qc.question}</strong></p>
      <div id="qcOptions">
        ${qc.options
          .map(
            (opt, idx) =>
              `<button class="qc-option" data-idx="${idx}">${String.fromCharCode(65 + idx)}. ${opt}</button>`
          )
          .join('')}
      </div>
      <p id="qcFeedback" class="muted" style="margin:0.5rem 0 0;"></p>
    </div>

    <div class="page-footer-nav">
      <button class="btn btn-outline btn-sm" ${page.pageNumber <= 1 ? 'disabled' : ''} onclick="goToPage(${page.pageNumber - 1})">← Previous Page</button>
      <button class="btn btn-primary btn-sm" ${page.pageNumber >= 100 ? 'disabled' : ''} onclick="goToPage(${page.pageNumber + 1})">Next Page →</button>
    </div>
  `;

  document.getElementById('togglePageDoneBtn').addEventListener('click', async () => {
    if (!state.token) {
      authModal.style.display = 'flex';
      return;
    }
    await api('/api/progress/page', {
      method: 'POST',
      body: JSON.stringify({ band: page.band, pageNumber: page.pageNumber, completed: !done })
    });
    showToast(!done ? `Page ${page.pageNumber} marked complete!` : `Page ${page.pageNumber} unmarked.`);
    await loadProgress();
  });

  document.querySelectorAll('#qcOptions .qc-option').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.idx);
      document.querySelectorAll('#qcOptions .qc-option').forEach((b, i) => {
        b.classList.remove('correct', 'wrong');
        if (i === qc.answerIndex) b.classList.add('correct');
        else if (i === idx) b.classList.add('wrong');
      });
      document.getElementById('qcFeedback').textContent =
        (idx === qc.answerIndex ? 'Correct! ' : 'Not quite. ') + qc.explanation;
    });
  });
}

// Grammar Hub
async function loadGrammar() {
  const res = await api('/api/grammar');
  state.grammar = res.guides;
  document.getElementById('grammarList').innerHTML = state.grammar
    .map(
      (g) => `
      <div class="grammar-card">
        <span class="badge badge-teal">${g.category}</span>
        <h3 style="margin:0.4rem 0 0.25rem;">${g.title}</h3>
        <p class="muted">${g.summary}</p>
        <ul>${g.rules.map((r) => `<li>${r}</li>`).join('')}</ul>
        <div class="upgrade-grid">
          <div class="upgrade-item"><strong>Band 6:</strong> ${g.bandUpgrade.band6}</div>
          <div class="upgrade-item"><strong>Band 7:</strong> ${g.bandUpgrade.band7}</div>
          <div class="upgrade-item"><strong>Band 8:</strong> ${g.bandUpgrade.band8}</div>
          <div class="upgrade-item"><strong>Band 9:</strong> ${g.bandUpgrade.band9}</div>
        </div>
        <div class="box box-warn"><strong>Common Pitfall:</strong> ${g.commonPitfall}</div>
      </div>
    `
    )
    .join('');
}

// Mock Tests
document.getElementById('mockTrackFilter').addEventListener('change', renderMockSelector);

async function loadMocks() {
  const res = await api('/api/mocks');
  state.mocks = res.mocks;
  renderMockSelector();
}

function renderMockSelector() {
  const filter = document.getElementById('mockTrackFilter').value;
  const list = state.mocks.filter((m) => filter === 'All' || m.track === filter);
  document.getElementById('mockSelectorGrid').innerHTML = list
    .map(
      (m) => `
      <div class="mock-card">
        <span class="badge ${m.track === 'Professional' ? 'badge-teal' : ''}">${m.track}</span>
        <span class="badge">${m.targetBand}</span>
        <h3 style="margin:0.5rem 0 0.25rem;">${m.title}</h3>
        <p class="muted">${m.questions.length} Objective Questions + 1 Writing Task • ${m.durationMinutes} min</p>
        <button class="btn btn-primary btn-sm" onclick="startMock('${m.id}')">Start Mock Test</button>
      </div>
    `
    )
    .join('');
}

window.startMock = function (mockId) {
  const m = state.mocks.find((x) => x.id === mockId);
  if (!m) return;
  if (state.mockTimerId) clearInterval(state.mockTimerId);

  let secondsLeft = m.durationMinutes * 60;
  const container = document.getElementById('activeMockContainer');
  container.style.display = 'block';

  container.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;border-top:2px solid var(--border);padding-top:1rem;">
      <h3>${m.title}</h3>
      <span class="badge" id="mockTimer">Time: ${m.durationMinutes}:00</span>
    </div>
    <div class="passage-box"><strong>${m.passageTitle}</strong>\n\n${m.passage}</div>
    <form id="mockSubmitForm">
      ${m.questions
        .map(
          (q) => `
        <div class="box">
          <p style="margin:0 0 0.4rem;"><strong>Q${q.id} (${q.type}):</strong> ${q.prompt}</p>
          ${q.options
            .map(
              (o, i) => `
            <label style="display:block;font-weight:400;margin:0.25rem 0;">
              <input type="radio" name="q_${q.id}" value="${i}" /> ${o}
            </label>
          `
            )
            .join('')}
        </div>
      `
        )
        .join('')}

      <div class="box box-acad">
        <h4>Writing Practice</h4>
        <p>${m.writingTask.prompt}</p>
        <ul>${m.writingTask.checklist.map((c) => `<li>${c}</li>`).join('')}</ul>
        <textarea id="mockWritingText" rows="6" style="width:100%;" placeholder="Write your response here..."></textarea>
        <p class="muted" id="wordCountLabel">Word count: 0</p>
      </div>

      <button type="submit" class="btn btn-teal">Submit Mock Test &amp; Calculate Band</button>
    </form>
    <div id="mockResultBox" style="margin-top:1rem;"></div>
  `;

  document.getElementById('mockWritingText').addEventListener('input', (e) => {
    const words = e.target.value.trim().split(/\s+/).filter(Boolean).length;
    document.getElementById('wordCountLabel').textContent = `Word count: ${words}`;
  });

  state.mockTimerId = setInterval(() => {
    secondsLeft--;
    const mins = Math.max(0, Math.floor(secondsLeft / 60));
    const secs = Math.max(0, secondsLeft % 60);
    const el = document.getElementById('mockTimer');
    if (el) el.textContent = `Time: ${mins}:${String(secs).padStart(2, '0')}`;
    if (secondsLeft <= 0) clearInterval(state.mockTimerId);
  }, 1000);

  document.getElementById('mockSubmitForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!state.token) {
      authModal.style.display = 'flex';
      return;
    }
    clearInterval(state.mockTimerId);
    const answers = {};
    m.questions.forEach((q) => {
      const checked = document.querySelector(`input[name="q_${q.id}"]:checked`);
      if (checked) answers[q.id] = Number(checked.value);
    });
    const res = await api(`/api/mocks/${m.id}/submit`, {
      method: 'POST',
      body: JSON.stringify({
        answers,
        writingResponse: document.getElementById('mockWritingText').value
      })
    });

    document.getElementById('mockResultBox').innerHTML = `
      <div class="box box-prof">
        <h3>Score: ${res.score} / ${res.total} — Estimated Band: ${res.estimatedBand}</h3>
        ${res.review
          .map(
            (r) => `<p><strong>Q${r.id}:</strong> ${r.isCorrect ? '✓ Correct' : '✗ Incorrect'} — ${r.explanation}</p>`
          )
          .join('')}
      </div>
    `;
    loadProgress();
  });
};

// Cheatsheet
async function loadCheatsheet() {
  const cs = await api('/api/cheatsheet');
  state.cheatsheet = cs;
  document.getElementById('cheatsheetContent').innerHTML = cs.sections
    .map(
      (sec) => `
      <div class="cheat-card">
        <h3 style="margin-top:0;color:var(--primary);">${sec.heading}</h3>
        <ul style="padding-left:1.1rem;">${sec.items.map((i) => `<li style="margin-bottom:0.35rem;">${i}</li>`).join('')}</ul>
      </div>
    `
    )
    .join('');
}

// Skills Practice (Listening, Reading, Writing)
let skillsData = null;

async function loadSkills() {
  skillsData = await api('/api/skills');
  renderListening();
  renderReading();
  renderWriting();
}

function renderListening() {
  const el = document.getElementById('listeningContainer');
  el.innerHTML = skillsData.listening
    .map(
      (item, idx) => `
      <div class="grammar-card">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.5rem;">
          <div>
            <span class="badge ${item.track === 'Professional' ? 'badge-teal' : ''}">${item.track}</span>
            <span class="badge">${item.band}</span>
          </div>
          <div class="inline-controls">
            <select id="listenRate_${idx}">
              <option value="0.85">0.85x Slow</option>
              <option value="1" selected>1.0x Normal</option>
              <option value="1.15">1.15x Fast</option>
            </select>
            <button class="btn btn-primary btn-sm" onclick="playListening('${item.id}', ${idx})">▶ Play Audio</button>
            <button class="btn btn-outline btn-sm" onclick="stopListening()">■ Stop</button>
            <button class="btn btn-outline btn-sm" onclick="toggleTranscript('trans_${idx}')">Transcript</button>
          </div>
        </div>
        <h3 style="margin:0.6rem 0 0.25rem;">${item.title}</h3>
        <p class="muted" id="listenStatus_${idx}" style="margin:0 0 0.5rem;">Ready to play via browser speech audio.</p>
        <div id="trans_${idx}" class="box" style="display:none;">
          <h4>Audio Transcript</h4>
          ${item.audioScript.map((line) => `<p style="margin:0.25rem 0;"><strong>${line.speaker}:</strong> ${line.text}</p>`).join('')}
        </div>
        ${item.questions
          .map(
            (q) => `
          <div class="box">
            <p style="margin:0 0 0.4rem;"><strong>Q${q.id}:</strong> ${q.prompt}</p>
            ${q.options
              .map(
                (o, oi) =>
                  `<button class="qc-option" onclick="checkSkillAnswer(this, ${oi}, ${q.answerIndex}, '${q.explanation.replace(/'/g, "\\'")}', 'lfb_${idx}_${q.id}')">${String.fromCharCode(65 + oi)}. ${o}</button>`
              )
              .join('')}
            <p id="lfb_${idx}_${q.id}" class="muted" style="margin:0.4rem 0 0;"></p>
          </div>
        `
          )
          .join('')}
      </div>
    `
    )
    .join('');
}

window.playListening = function (id, idx) {
  if (!('speechSynthesis' in window)) {
    document.getElementById(`listenStatus_${idx}`).textContent =
      'Speech audio is not supported in this browser; click Transcript to read.';
    return;
  }
  window.speechSynthesis.cancel();
  const item = skillsData.listening.find((x) => x.id === id);
  const rate = Number(document.getElementById(`listenRate_${idx}`).value) || 1;
  const statusEl = document.getElementById(`listenStatus_${idx}`);
  let lineIdx = 0;

  const voice = getPreferredVoice();
  function speakNext() {
    if (lineIdx >= item.audioScript.length) {
      statusEl.textContent = 'Audio finished.';
      return;
    }
    const line = item.audioScript[lineIdx];
    statusEl.textContent = `Playing (${lineIdx + 1}/${item.audioScript.length}): ${line.speaker}...`;
    const utt = new SpeechSynthesisUtterance(line.text);
    if (voice) utt.voice = voice;
    utt.rate = rate;
    utt.onend = () => {
      lineIdx++;
      speakNext();
    };
    window.speechSynthesis.speak(utt);
  }
  speakNext();
};

window.stopListening = function () {
  if ('speechSynthesis' in window) window.speechSynthesis.cancel();
};

window.toggleTranscript = function (id) {
  const el = document.getElementById(id);
  el.style.display = el.style.display === 'none' ? 'block' : 'none';
};

window.checkSkillAnswer = function (btn, selectedIdx, correctIdx, explanation, feedbackId) {
  const parent = btn.parentElement;
  parent.querySelectorAll('.qc-option').forEach((b, i) => {
    b.classList.remove('correct', 'wrong');
    if (i === correctIdx) b.classList.add('correct');
    else if (i === selectedIdx) b.classList.add('wrong');
  });
  document.getElementById(feedbackId).textContent =
    (selectedIdx === correctIdx ? '✓ Correct! ' : '✗ Not quite. ') + explanation;
};

function renderReading() {
  const el = document.getElementById('readingContainer');
  el.innerHTML = skillsData.reading
    .map(
      (item, idx) => `
      <div class="grammar-card">
        <span class="badge ${item.track === 'Professional' ? 'badge-teal' : ''}">${item.track}</span>
        <span class="badge">${item.band}</span>
        <h3 style="margin:0.5rem 0 0.25rem;">${item.title}</h3>
        <div class="passage-box">${item.passage}</div>
        ${item.questions
          .map(
            (q) => `
          <div class="box">
            <p style="margin:0 0 0.4rem;"><strong>Q${q.id} (${q.type}):</strong> ${q.prompt}</p>
            ${q.options
              .map(
                (o, oi) =>
                  `<button class="qc-option" onclick="checkSkillAnswer(this, ${oi}, ${q.answerIndex}, '${q.explanation.replace(/'/g, "\\'")}', 'rfb_${idx}_${q.id}')">${String.fromCharCode(65 + oi)}. ${o}</button>`
              )
              .join('')}
            <p id="rfb_${idx}_${q.id}" class="muted" style="margin:0.4rem 0 0;"></p>
          </div>
        `
          )
          .join('')}
      </div>
    `
    )
    .join('');
}

function renderWriting() {
  const el = document.getElementById('writingContainer');
  el.innerHTML = skillsData.writing
    .map(
      (item, idx) => `
      <div class="grammar-card">
        <span class="badge ${item.track === 'Professional' ? 'badge-teal' : ''}">${item.track}</span>
        <span class="badge">Min ${item.minWords} words • ${item.recommendedMinutes} min</span>
        <h3 style="margin:0.5rem 0 0.25rem;">${item.title}</h3>
        <div class="box box-acad"><p style="margin:0;">${item.prompt}</p></div>
        <ul>${item.tips.map((t) => `<li>${t}</li>`).join('')}</ul>
        <textarea id="writeArea_${idx}" rows="7" style="width:100%;" placeholder="Write your response here..."></textarea>
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.5rem;margin-top:0.5rem;">
          <span class="muted" id="writeCount_${idx}">0 / ${item.minWords} words</span>
          <div class="inline-controls">
            <button class="btn btn-teal btn-sm" onclick="analyzeWriting(${idx}, ${item.minWords})">Check Structure &amp; Linkers</button>
            <button class="btn btn-outline btn-sm" onclick="toggleTranscript('model_${idx}')">Show Band 8+ Model</button>
          </div>
        </div>
        <div id="writeFeedback_${idx}" class="box" style="display:none;"></div>
        <div id="model_${idx}" class="box box-prof" style="display:none;">
          <h4>Band 8+ Model Response</h4>
          <p style="white-space:pre-line;margin:0;">${item.modelAnswer}</p>
        </div>
      </div>
    `
    )
    .join('');

  skillsData.writing.forEach((item, idx) => {
    document.getElementById(`writeArea_${idx}`).addEventListener('input', (e) => {
      const words = e.target.value.trim().split(/\s+/).filter(Boolean).length;
      document.getElementById(`writeCount_${idx}`).textContent = `${words} / ${item.minWords} words`;
    });
  });
}

window.analyzeWriting = function (idx, minWords) {
  const text = document.getElementById(`writeArea_${idx}`).value.trim();
  const words = text.split(/\s+/).filter(Boolean).length;
  const paragraphs = text.split(/\n\s*\n/).filter((p) => p.trim().length > 0).length;
  const linkers = ['however', 'whereas', 'although', 'furthermore', 'moreover', 'consequently', 'nevertheless', 'overall', 'therefore'];
  const usedLinkers = linkers.filter((l) => new RegExp(`\\b${l}\\b`, 'i').test(text));

  const fb = document.getElementById(`writeFeedback_${idx}`);
  fb.style.display = 'block';
  fb.innerHTML = `
    <h4>Automated Writing Check</h4>
    <p style="margin:0.25rem 0;"><strong>Word Count:</strong> ${words} words (${words >= minWords ? '✓ Meets minimum' : `✗ Add ${minWords - words} more words`})</p>
    <p style="margin:0.25rem 0;"><strong>Paragraphs:</strong> ${paragraphs} (${paragraphs >= 3 ? '✓ Clear paragraphing' : 'Tip: Aim for 4 clear paragraphs (Intro, Body 1, Body 2, Conclusion/Closing)'})</p>
    <p style="margin:0.25rem 0;"><strong>Academic/Formal Linkers Found:</strong> ${usedLinkers.length ? usedLinkers.join(', ') : 'None detected yet — try adding "however", "whereas", or "furthermore".'}</p>
  `;
};

// Init
async function init() {
  if (state.token) {
    try {
      const me = await api('/api/auth/me');
      state.user = me.user;
    } catch {
      state.token = null;
      localStorage.removeItem('ielts_token');
    }
  }
  renderAuthArea();
  await Promise.all([selectBand(6), loadSkills(), loadGrammar(), loadMocks(), loadCheatsheet(), loadProgress()]);
}

init();
