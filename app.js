'use strict';

const el = id => document.getElementById(id);
const storageKey = 'sg-coe-parf.language';
const stateKey = 'sg-coe-parf.state.v1';
const language = el('language');
const dialog = document.querySelector('dialog');
const toast = el('toast');
const toastText = el('toastText');
const undoBtn = el('undoBtn');

const DEFAULT_STATE = Object.freeze({
  schemaVersion: 1,
  coeCat: 'A',
  omv: 30000,
  coe: 98000,
  margin: 15000,
  vesOffset: 0,
  parfRegime: 'classic',
  inspectYear: 10
});

let state = loadState();
let lastUndoSnapshot = null;
let toastTimer = 0;

function showToast(message, options = {}) {
  if (!toast || !toastText) return;
  const durationMs = options.durationMs ?? 1800;
  clearTimeout(toastTimer);
  toastText.textContent = String(message ?? '');
  if (options.canUndo && undoBtn) {
    undoBtn.hidden = false;
    toast.classList.add('has-action');
  } else if (undoBtn) {
    undoBtn.hidden = true;
    toast.classList.remove('has-action');
  }
  if (typeof toast.showPopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    try { toast.showPopover(); } catch {}
  }
  toast.classList.add('show');
  toastTimer = setTimeout(() => {
    toast.classList.remove('show', 'has-action');
    if (undoBtn) undoBtn.hidden = true;
    if (typeof toast.hidePopover === 'function') {
      try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    }
  }, durationMs);
}

function loadState() {
  try {
    const raw = localStorage.getItem(stateKey);
    if (!raw) return normalizeConfig(DEFAULT_STATE);
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return normalizeConfig(DEFAULT_STATE);
    return normalizeConfig(parsed);
  } catch {
    return normalizeConfig(DEFAULT_STATE);
  }
}

function saveState() {
  try {
    localStorage.setItem(stateKey, JSON.stringify({ ...state, schemaVersion: 1 }));
  } catch {
    // Ignore storage quota or private mode restrictions cleanly.
  }
}

let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
try { choice ||= matchLanguage(localStorage.getItem(storageKey)); } catch {}
el('version').textContent = RELEASE;
language.add(new Option('', 'auto'));
for (const [code, text] of Object.entries(messages)) language.add(new Option(text.name, code));

function currentLang() {
  return choice || detectLanguage(navigator.languages, navigator.language);
}

function fmtCurrency(amount) {
  return 'S$' + Math.round(amount).toLocaleString('en-US');
}

function fmtK(amount) {
  return 'S$' + Math.round(amount / 1000) + 'k';
}

function fmtTemplate(tpl, vars) {
  let out = String(tpl || '');
  for (const [k, v] of Object.entries(vars)) {
    out = out.replaceAll('{' + k + '}', String(v));
  }
  return out;
}

function translate() {
  const code = currentLang();
  const t = messages[code];
  document.documentElement.lang = code;
  document.documentElement.dir = 'ltr';
  document.title = t.appTitle;
  el('appTitle').textContent = t.appTitle;
  language.options[0].textContent = t.auto;
  language.value = choice || 'auto';
  for (const id of ['language', 'help', 'close']) {
    const node = el(id);
    if (node) node.setAttribute('aria-label', t[id]);
  }
  for (const node of document.querySelectorAll('[data-text]')) {
    const key = node.dataset.text;
    if (Object.hasOwn(t, key)) node.textContent = t[key];
  }
  const fb = el('feedback');
  if (fb) {
    const ver = typeof RELEASE === 'string' ? RELEASE : '';
    const params = new URLSearchParams({ app: 'sg-coe-parf', v: ver, lang: code });
    fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
  }
  render();
}

language.onchange = () => {
  choice = matchLanguage(language.value);
  try {
    if (choice) localStorage.setItem(storageKey, choice);
    else localStorage.removeItem(storageKey);
  } catch {}
  if (location.protocol !== 'file:') {
    const url = new URL(location.href);
    url.searchParams.delete('lang');
    history.replaceState(null, '', url);
  }
  translate();
};

window.addEventListener('languagechange', () => { if (!choice) translate(); });
el('help').onclick = () => dialog.showModal();

function svgEl(tag, attrs = {}, text = '') {
  const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
  if (text) node.textContent = text;
  return node;
}

function renderArfStrip(res, t) {
  el('arfTotalTag').textContent = fmtTemplate(t.arfTotalTag, {
    gross: Math.round(res.grossArf).toLocaleString('en-US'),
    net: Math.round(res.netArf).toLocaleString('en-US')
  });

  const bar = el('arfTierBar');
  const list = el('arfTierList');
  bar.replaceChildren();
  list.replaceChildren();

  const total = Math.max(1, res.grossArf);
  for (const tier of res.arfTiers) {
    if (tier.arfAmount <= 0) continue;
    const pct = (tier.arfAmount / total) * 100;
    const seg = document.createElement('div');
    seg.className = 'tier-seg tier-' + tier.id;
    seg.style.width = pct.toFixed(2) + '%';
    bar.append(seg);

    const chip = document.createElement('span');
    chip.className = 'tier-chip';
    const dot = document.createElement('i');
    dot.className = 'tier-dot tier-' + tier.id;
    const label = document.createElement('span');
    label.textContent = tier.label + ' ' + fmtCurrency(tier.arfAmount);
    chip.append(dot, label);
    list.append(chip);
  }
}

function renderChart(res) {
  const svg = el('deprecSvg');
  if (!svg) return;
  const W = 640;
  const H = 236;
  const pad = { top: 28, right: 20, bottom: 30, left: 60 };
  const plotW = W - pad.left - pad.right;
  const plotH = H - pad.top - pad.bottom;

  const points = res.timeline;
  const maxVal = Math.max(
    10000,
    ...points.map(p => Math.max(p.annualDeprec, p.paperValue))
  );
  const yMax = Math.ceil(maxVal / 10000) * 10000;

  const xOf = year => pad.left + ((year - 1) / 9) * plotW;
  const yOf = val => pad.top + (1 - Math.min(yMax, Math.max(0, val)) / yMax) * plotH;

  svg.replaceChildren();

  // Horizontal grid lines & Y axis labels
  for (let i = 0; i <= 4; i++) {
    const val = (yMax * i) / 4;
    const y = yOf(val);
    svg.append(svgEl('line', {
      x1: pad.left, y1: y, x2: W - pad.right, y2: y,
      stroke: '#e2e0d5', 'stroke-width': 1
    }));
    svg.append(svgEl('text', {
      x: pad.left - 8, y: y + 4,
      'text-anchor': 'end', fill: '#5b665e', 'font-size': 11
    }, fmtK(val)));
  }

  // X axis labels (Yr 1 .. Yr 10)
  for (let yr = 1; yr <= 10; yr++) {
    const x = xOf(yr);
    svg.append(svgEl('text', {
      x, y: H - 8,
      'text-anchor': 'middle', fill: yr === state.inspectYear ? '#252f28' : '#5b665e',
      'font-size': 11, 'font-weight': yr === state.inspectYear ? '700' : '400'
    }, 'Y' + yr));
  }

  // Paper value curve (dashed amber)
  const paperD = points.map((p, i) =>
    `${i === 0 ? 'M' : 'L'}${xOf(p.year).toFixed(1)},${yOf(p.paperValue).toFixed(1)}`
  ).join(' ');
  svg.append(svgEl('path', {
    d: paperD, fill: 'none', stroke: '#9a5b13',
    'stroke-width': 2.2, 'stroke-dasharray': '5 4'
  }));

  // Annual depreciation curve (solid sage accent)
  const deprecD = points.map((p, i) =>
    `${i === 0 ? 'M' : 'L'}${xOf(p.year).toFixed(1)},${yOf(p.annualDeprec).toFixed(1)}`
  ).join(' ');
  svg.append(svgEl('path', {
    d: deprecD, fill: 'none', stroke: '#2f5746',
    'stroke-width': 2.8, 'stroke-linejoin': 'round'
  }));

  // Active inspected year indicator
  const ins = res.inspected;
  const ix = xOf(ins.year);
  svg.append(svgEl('line', {
    x1: ix, y1: pad.top, x2: ix, y2: H - pad.bottom,
    stroke: '#252f28', 'stroke-width': 1.3, 'stroke-opacity': 0.5
  }));
  svg.append(svgEl('circle', {
    cx: ix, cy: yOf(ins.annualDeprec), r: 5.5,
    fill: '#2f5746', stroke: '#fffef9', 'stroke-width': 2
  }));
  svg.append(svgEl('circle', {
    cx: ix, cy: yOf(ins.paperValue), r: 4.5,
    fill: '#9a5b13', stroke: '#fffef9', 'stroke-width': 2
  }));

  const labelAnchor = ins.year >= 8 ? 'end' : 'start';
  const labelDx = ins.year >= 8 ? -8 : 8;
  svg.append(svgEl('text', {
    x: ix + labelDx, y: Math.max(pad.top + 12, yOf(ins.annualDeprec) - 8),
    'text-anchor': labelAnchor, fill: '#252f28', 'font-size': 11.5, 'font-weight': '700'
  }, fmtCurrency(ins.annualDeprec) + '/yr'));
}

function buildSummaryText(res) {
  const t = messages[currentLang()];
  const ins = res.inspected;
  return fmtTemplate(t.summaryTemplate, {
    cat: state.coeCat,
    omv: Math.round(res.omv).toLocaleString('en-US'),
    coe: Math.round(res.coe).toLocaleString('en-US'),
    arf: Math.round(res.netArf).toLocaleString('en-US'),
    total: Math.round(res.totalDriveAway).toLocaleString('en-US'),
    y: ins.year,
    parf: Math.round(ins.parf.rebate).toLocaleString('en-US'),
    annual: Math.round(ins.annualDeprec).toLocaleString('en-US'),
    mo: Math.round(ins.monthlyDeprec).toLocaleString('en-US')
  });
}

function render() {
  const t = messages[currentLang()];
  const res = evaluateOwnership(state);
  const y10 = res.year10;
  const ins = res.inspected;

  // Hero card
  el('annualDeprecValue').textContent = fmtCurrency(y10.annualDeprec);
  el('monthlyApprox').textContent = fmtTemplate(t.monthlyApprox, {
    mo: Math.round(y10.monthlyDeprec).toLocaleString('en-US'),
    net: Math.round(y10.netDeprecTotal).toLocaleString('en-US')
  });
  el('upfrontValue').textContent = fmtCurrency(res.totalDriveAway);
  el('parfTenValue').textContent = fmtCurrency(y10.parf.rebate);

  const pill = el('statusPill');
  const capStr = Math.round(y10.parf.cap).toLocaleString('en-US');
  if (res.netArf <= 0) {
    pill.dataset.status = 'zero';
    pill.textContent = t.statusZeroParf;
  } else if (y10.parf.isCapped) {
    pill.dataset.status = 'capped';
    pill.textContent = fmtTemplate(t.statusCapped, { cap: capStr });
  } else {
    pill.dataset.status = 'uncapped';
    pill.textContent = fmtTemplate(t.statusUncapped, { cap: capStr });
  }

  // Sync pressed buttons
  for (const btn of document.querySelectorAll('[data-coe-cat]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.coeCat === state.coeCat));
  }
  for (const btn of document.querySelectorAll('[data-ves]')) {
    btn.setAttribute('aria-pressed', String(Number(btn.dataset.ves) === state.vesOffset));
  }
  for (const btn of document.querySelectorAll('[data-parf-regime]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.parfRegime === state.parfRegime));
  }

  // Sync numeric inputs when not actively focused
  if (document.activeElement !== el('omv')) el('omv').value = String(state.omv);
  el('omvRange').value = String(Math.min(150000, Math.max(10000, state.omv)));
  if (document.activeElement !== el('coe')) el('coe').value = String(state.coe);
  el('coeRange').value = String(Math.min(180000, Math.max(40000, state.coe)));
  if (document.activeElement !== el('margin')) el('margin').value = String(state.margin);
  el('inspectYear').value = String(state.inspectYear);
  el('inspectYearVal').textContent = fmtTemplate(t.yearValue, { y: ins.year });

  // ARF strip & chart
  renderArfStrip(res, t);
  renderChart(res);

  // Breakdown cells
  el('bdLanded').textContent = fmtCurrency(res.basicLanded + res.regFee);
  el('bdNetArf').textContent = fmtCurrency(res.netArf);
  el('bdPaperLabel').textContent = fmtTemplate(t.bdPaper, { y: ins.year });
  el('bdPaper').textContent = fmtCurrency(ins.paperValue);
  el('bdPaperSub').textContent = fmtTemplate(t.paperSub, {
    parf: Math.round(ins.parf.rebate).toLocaleString('en-US'),
    coe: Math.round(ins.coeRebate).toLocaleString('en-US')
  });
  el('bdAnnualLabel').textContent = fmtTemplate(t.bdAnnual, { y: ins.year });
  el('bdAnnual').textContent = fmtCurrency(ins.annualDeprec);
}

function updateState(patch) {
  state = normalizeConfig({ ...state, ...patch });
  saveState();
  render();
}

async function copyTextSafe(text) {
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {}
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.append(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    return ok;
  } catch {
    return false;
  }
}

// Wire controls
for (const btn of document.querySelectorAll('[data-coe-cat]')) {
  btn.onclick = () => {
    const cat = btn.dataset.coeCat;
    const isUsingOldPreset = state.coe === COE_PRESETS[state.coeCat];
    updateState({
      coeCat: cat,
      coe: isUsingOldPreset ? COE_PRESETS[cat] : state.coe
    });
  };
}

for (const btn of document.querySelectorAll('[data-ves]')) {
  btn.onclick = () => updateState({ vesOffset: Number(btn.dataset.ves) });
}

for (const btn of document.querySelectorAll('[data-parf-regime]')) {
  btn.onclick = () => updateState({ parfRegime: btn.dataset.parfRegime });
}

el('omv').oninput = () => {
  const val = Number(el('omv').value);
  if (Number.isFinite(val) && val > 0) updateState({ omv: val });
};
el('omv').onblur = () => render();
el('omvRange').oninput = () => updateState({ omv: Number(el('omvRange').value) });
el('omvDown').onclick = () => updateState({ omv: state.omv - 2000 });
el('omvUp').onclick = () => updateState({ omv: state.omv + 2000 });

el('coe').oninput = () => {
  const val = Number(el('coe').value);
  if (Number.isFinite(val) && val >= 0) updateState({ coe: val });
};
el('coe').onblur = () => render();
el('coeRange').oninput = () => updateState({ coe: Number(el('coeRange').value) });
el('coeDown').onclick = () => updateState({ coe: state.coe - 2000 });
el('coeUp').onclick = () => updateState({ coe: state.coe + 2000 });

el('margin').oninput = () => {
  const val = Number(el('margin').value);
  if (Number.isFinite(val) && val >= 0) updateState({ margin: val });
};
el('margin').onblur = () => render();
el('marginDown').onclick = () => updateState({ margin: state.margin - 2000 });
el('marginUp').onclick = () => updateState({ margin: state.margin + 2000 });

el('inspectYear').oninput = () => updateState({ inspectYear: Number(el('inspectYear').value) });

el('deprecSvg').addEventListener('pointerdown', event => {
  const svg = el('deprecSvg');
  const rect = svg.getBoundingClientRect();
  if (!rect.width) return;
  const viewX = ((event.clientX - rect.left) / rect.width) * 640;
  const padLeft = 60;
  const plotW = 640 - padLeft - 20;
  const ratio = Math.min(1, Math.max(0, (viewX - padLeft) / plotW));
  const yr = Math.round(1 + ratio * 9);
  updateState({ inspectYear: yr });
});

el('share').onclick = async () => {
  const t = messages[currentLang()];
  const text = buildSummaryText(evaluateOwnership(state));
  if (typeof navigator.share === 'function') {
    try {
      await navigator.share({ title: t.appTitle, text });
      return;
    } catch (err) {
      if (err && err.name === 'AbortError') return;
    }
  }
  const copied = await copyTextSafe(text);
  showToast(copied ? t.shareCopied : t.shareFailed);
};

el('copySummary').onclick = async () => {
  const t = messages[currentLang()];
  const text = buildSummaryText(evaluateOwnership(state));
  const copied = await copyTextSafe(text);
  showToast(copied ? t.copied : t.copyFallback);
};

el('resetBtn').onclick = () => {
  const t = messages[currentLang()];
  lastUndoSnapshot = { ...state };
  state = normalizeConfig(DEFAULT_STATE);
  saveState();
  render();
  showToast(t.resetDone, { canUndo: true, durationMs: 3600 });
};

undoBtn.onclick = () => {
  if (!lastUndoSnapshot) return;
  state = normalizeConfig(lastUndoSnapshot);
  lastUndoSnapshot = null;
  saveState();
  render();
  toast.classList.remove('show', 'has-action');
  undoBtn.hidden = true;
  if (typeof toast.hidePopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
  }
};

translate();
