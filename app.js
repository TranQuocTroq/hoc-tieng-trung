'use strict';

/* ---------- Icon nét mảnh ---------- */
const svg = d => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const ICON = {
  say: svg('<path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/>'),
  slow: svg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
  mic: svg('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>'),
  rec: svg('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3.5" class="fill"/>'),
  stop: svg('<rect x="6" y="6" width="12" height="12" rx="2" class="fill"/>'),
  mix: svg('<path d="M3 7h3c5 0 7 10 12 10h3M3 17h3c2 0 3-1.500 4-3M14 10c1-1.800 2.300-3 4-3h3M18 4l3 3-3 3M18 14l3 3-3 3"/>'),
};

/* ---------- Dữ liệu ---------- */
const WORDS = [];
LESSONS.forEach(([date, block]) => block.trim().split('\n').forEach(line => {
  const [topic, hz, py, vi, note = ''] = line.split('|');
  WORDS.push({ id: hz + '/' + py + '/' + vi, topic, hz, py, vi, note, date });
}));

const $ = (s, el = document) => el.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* ---------- Lưu tiến độ trên thiết bị ---------- */
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem('htt:' + k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem('htt:' + k, JSON.stringify(v)); } catch { /* chế độ riêng tư */ } },
};
// marks[id] = thời điểm đánh dấu: dương là đã thuộc, âm là chưa thuộc (để gộp giữa các máy)
const marksKey = () => { const u = store.get('user', null); return u ? 'marks:' + u.uid : 'marks'; };
const known = new Set();
let marks = {};
function saveMarks() {
  store.set(marksKey(), marks);
  known.clear();
  for (const id in marks) if (marks[id] > 0) known.add(id);
}
function loadMarks() {
  // Tiến độ từ bản cũ (danh sách 'known') được coi là cũ nhất
  marks = store.get(marksKey(), null) || (store.get('user', null) ? {} : Object.fromEntries(store.get('known', []).map(id => [id, 1])));
  saveMarks();
}
loadMarks();
const setKnown = (w, yes) => { marks[w.id] = yes ? Date.now() : -Date.now(); saveMarks(); window.onMarks?.(); };

/* ---------- Đọc mẫu (Text-to-Speech) ---------- */
let zhVoice = null;
function pickVoice() {
  if (!('speechSynthesis' in window)) return;
  const zh = speechSynthesis.getVoices().filter(v => /^(zh|cmn)([-_](CN|Hans))?/i.test(v.lang) && !/HK|TW|yue/i.test(v.lang + v.name));
  zhVoice = zh.find(v => /natural|online|google/i.test(v.name)) || zh[0] || null;
}
if ('speechSynthesis' in window) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }

// Chữ đa âm đứng một mình: ép đúng cách đọc ghi trong vở
const SINGLE = { '只': ['zhi1', 'zhī'], '还': ['hai2', 'hái'], '了': ['le0', 'le'], '过': ['guo0', 'guo'], '谁': ['shei2', 'shéi'] };
const SPEAK_AS = { '只': '知', '还': '孩' };

function speak(text, rate = 0.85) {
  if (!('speechSynthesis' in window)) return toast('Trình duyệt này không hỗ trợ đọc mẫu.');
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(SPEAK_AS[text] || text);
  u.lang = 'zh-CN';
  if (!zhVoice) pickVoice();
  if (zhVoice) u.voice = zhVoice;
  else if (speechSynthesis.getVoices().length) toast('Máy chưa có giọng tiếng Trung, phát âm có thể sai. Hãy cài giọng "Chinese (China)" trong cài đặt thiết bị.');
  u.rate = rate;
  speechSynthesis.speak(u);
}

/* ---------- Chấm phát âm (Speech Recognition) ---------- */
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
const DIGITS = '零一二三四五六七八九';
function numToHz(n) {
  n = Number(n);
  if (n < 10) return DIGITS[n];
  if (n < 100) return (n >= 20 ? DIGITS[Math.floor(n / 10)] : '') + '十' + (n % 10 ? DIGITS[n % 10] : '');
  return [...String(n)].map(d => DIGITS[d]).join('');
}
const onlyHz = s => String(s).replace(/\d+/g, numToHz).replace(/[^㐀-鿿]/g, '');
const syllables = hz => SINGLE[hz] ? [SINGLE[hz][0]] : pinyinPro.pinyin(hz, { type: 'array', toneType: 'num' });
const marked = hz => SINGLE[hz] ? [SINGLE[hz][1]] : pinyinPro.pinyin(hz, { type: 'array' });
const bare = s => s.replace(/\d/g, '');

// So chuỗi nghe được với chữ mẫu, theo từng âm tiết
function compare(target, heard) {
  const t = onlyHz(target), h = onlyHz(heard);
  const ts = syllables(t), hs = h ? syllables(h) : [];
  const n = ts.length, m = hs.length;
  const cost = (a, b) => a === b ? 1 : bare(a) === bare(b) ? 0.6 : 0;
  const dp = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++)
    dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1] + cost(ts[i - 1], hs[j - 1]));
  const marks = new Array(n).fill(0);
  for (let i = n, j = m; i > 0 && j > 0;) {
    const c = cost(ts[i - 1], hs[j - 1]);
    if (c > 0 && dp[i][j] === dp[i - 1][j - 1] + c) { marks[i - 1] = c; i--; j--; }
    else if (dp[i - 1][j] >= dp[i][j - 1]) i--;
    else j--;
  }
  // Máy thường bỏ âm “儿” cuốn lưỡi (好玩儿 → 好玩)
  if (t.length > 1 && t.endsWith('儿') && t !== '女儿' && h === t.slice(0, -1)) return { score: 100, marks: marks.fill(1), heard: h };
  const score = t === h ? 100 : Math.round(100 * dp[n][m] / Math.max(n, m, 1));
  return { score, marks, heard: h };
}

let rec = null;
function stopRec() { if (rec) { rec.reset?.(); rec.onresult = rec.onerror = rec.onend = null; rec.abort(); rec = null; } }

// Ấn giữ để nói: trả về hàm cần gọi khi thả nút
function check(target, box, btn) {
  if (!SR) {
    box.innerHTML = '<p class="warn">Trình duyệt này không hỗ trợ chấm phát âm. Hãy mở bằng <b>Chrome</b> hoặc <b>Edge</b> (laptop, Android) hay <b>Safari</b> (iPhone). Bạn vẫn có thể giữ nút “Thu âm” để nghe lại giọng mình.</p>';
    return null;
  }
  stopRec();
  window.speechSynthesis?.cancel();
  const r = rec = new SR();
  r.lang = 'zh-CN';
  r.maxAlternatives = 5;
  r.interimResults = false;
  let done = false;
  const reset = r.reset = () => { btn.classList.remove('live'); btn.innerHTML = ICON.mic + ' Giữ để chấm'; };
  btn.classList.add('live');
  btn.innerHTML = ICON.mic + ' Thả để chấm';
  box.innerHTML = '<p class="muted">Đang nghe… đọc to và rõ, đọc xong thì thả nút.</p>';
  r.onresult = e => {
    done = true;
    const alts = [...e.results[0]].map(a => a.transcript);
    const results = alts.map(a => compare(target, a));
    // Ưu tiên phương án đầu; phương án phụ chỉ được tính điểm một phần
    let best = results[0], fromAlt = false;
    results.slice(1).forEach(x => { if (x.score > best.score) { best = x; fromAlt = true; } });
    const score = fromAlt ? Math.min(best.score, 80) : best.score;
    showResult(box, target, best, score, results[0].heard);
  };
  r.onerror = e => {
    done = true;
    const msg = {
      'not-allowed': 'Bạn chưa cho phép dùng micro. Bấm biểu tượng ổ khóa trên thanh địa chỉ rồi bật Micro.',
      'service-not-allowed': 'Thiết bị đang tắt nhận dạng giọng nói. Trên iPhone: bật Cài đặt → Siri (hoặc Bàn phím → Đọc chính tả), và mở bằng Safari.',
      'no-speech': 'Chưa nghe thấy gì. Giữ nút và nói to hơn nhé.',
      'network': 'Cần có mạng để chấm phát âm.',
      'audio-capture': 'Không tìm thấy micro.',
      'language-not-supported': 'Thiết bị không hỗ trợ nhận dạng tiếng Trung.',
    }[e.error] || 'Không nhận dạng được (' + e.error + '). Thử lại nhé.';
    box.innerHTML = '<p class="warn">' + esc(msg) + '</p>';
  };
  r.onend = () => {
    reset();
    if (!done) box.innerHTML = '<p class="warn">Chưa nghe rõ. Thử lại nhé.</p>';
    if (rec === r) rec = null;
  };
  try { r.start(); } catch { reset(); rec = null; box.innerHTML = '<p class="warn">Không bật được micro. Thử lại nhé.</p>'; return null; }
  const t0 = Date.now();
  return () => {
    if (rec !== r) return;
    if (Date.now() - t0 < TAP) { stopRec(); box.innerHTML = HOLD_HINT; return; }
    box.innerHTML = '<p class="muted">Đang chấm…</p>';
    setTimeout(() => { if (rec === r) r.stop(); }, TAIL); // chờ thêm chút để không cụt âm cuối
  };
}

function showResult(box, target, best, score, firstHeard) {
  const t = onlyHz(target), py = marked(t);
  const [cls, label] = score === 100 ? ['ok', 'Chuẩn!'] : score >= 60 ? ['mid', 'Gần đúng, chỉnh thêm chút'] : ['bad', 'Chưa đúng, nghe mẫu rồi đọc lại'];
  const chips = [...t].map((c, i) => {
    const m = best.marks[i];
    return `<span class="syl ${m === 1 ? 'ok' : m ? 'mid' : 'bad'}"><b>${esc(c)}</b><i>${esc(py[i] || '')}</i><small>${m === 1 ? 'đúng' : m ? 'sai thanh' : 'chưa đúng'}</small></span>`;
  }).join('');
  box.innerHTML = `<div class="result ${cls}">
    <div class="score"><strong>${score}</strong><span>/100 · ${label}</span></div>
    <div class="syls">${chips}</div>
    <p>Máy nghe được: <b class="hz">${esc(firstHeard || '(không có chữ Hán)')}</b> ${firstHeard ? esc(marked(firstHeard).join(' ')) : ''}</p>
  </div>`;
}

/* ---------- Thu âm để tự nghe lại ---------- */
let recorder = null, lastUrl = null;
function stopRecorder() { if (recorder && recorder.state !== 'inactive') recorder.stop(); }
function record(box, btn) {
  if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) { toast('Trình duyệt này không hỗ trợ thu âm.'); return null; }
  stopRec(); stopRecorder();
  window.speechSynthesis?.cancel();
  let released = false, mr = null;
  const t0 = Date.now();
  const reset = () => { btn.classList.remove('live'); btn.innerHTML = ICON.rec + ' Giữ để thu'; };
  navigator.mediaDevices.getUserMedia({ audio: true }).then(stream => {
    const off = () => stream.getTracks().forEach(t => t.stop());
    // Đã thả trước khi micro kịp mở (ví dụ lần đầu đang hỏi quyền)
    if (released || !btn.isConnected) { off(); reset(); box.innerHTML = HOLD_HINT; return; }
    const chunks = [];
    mr = recorder = new MediaRecorder(stream);
    mr.ondataavailable = e => chunks.push(e.data);
    mr.onstop = () => {
      off(); reset();
      if (!box.isConnected) return;
      if (lastUrl) URL.revokeObjectURL(lastUrl);
      lastUrl = URL.createObjectURL(new Blob(chunks, { type: mr.mimeType }));
      box.innerHTML = `<p class="muted">Giọng của bạn (bấm Nghe để so với mẫu):</p><audio controls src="${lastUrl}"></audio>`;
    };
    mr.start();
    btn.classList.add('live');
    btn.innerHTML = ICON.stop + ' Thả để dừng';
    box.innerHTML = '<p class="muted">Đang thu… đọc xong thì thả nút (tối đa 10 giây).</p>';
    setTimeout(() => { if (mr.state !== 'inactive') mr.stop(); }, 10000);
  }).catch(() => { reset(); toast('Không mở được micro. Hãy cấp quyền micro cho trang này.'); });
  return () => {
    released = true;
    if (!mr) return;
    if (Date.now() - t0 < TAP) box.isConnected && setTimeout(() => { box.innerHTML = HOLD_HINT; }, TAIL + 100);
    setTimeout(() => { if (mr.state !== 'inactive') mr.stop(); }, TAIL);
  };
}

const TAP = 300, TAIL = 350;
const HOLD_HINT = '<p class="muted">Hãy <b>ấn giữ</b> nút trong lúc đọc, đọc xong mới thả.</p>';

// Ấn giữ (chuột, ngón tay, phím Space/Enter): start() khi ấn, hàm nó trả về chạy khi thả
function hold(btn, start) {
  let held = false, release = null;
  const down = () => { if (held) return; held = true; release = start(); };
  const up = () => { if (!held) return; held = false; release?.(); release = null; };
  btn.onpointerdown = e => {
    if (e.button) return;
    e.preventDefault();
    try { btn.setPointerCapture(e.pointerId); } catch {}
    down();
  };
  btn.onpointerup = btn.onpointercancel = btn.onlostpointercapture = btn.onblur = up;
  const isKey = e => e.key === ' ' || e.key === 'Enter';
  btn.onkeydown = e => { if (isKey(e)) { e.preventDefault(); if (!e.repeat) down(); } };
  btn.onkeyup = e => { if (isKey(e)) { e.preventDefault(); up(); } };
  btn.oncontextmenu = e => e.preventDefault(); // chặn menu khi nhấn lâu trên điện thoại
}

// Cụm nút nghe / chấm / thu âm dùng chung
const voiceHtml = () => `
  <div class="voice">
    <button class="btn" data-v="say">${ICON.say} Nghe</button>
    <button class="btn" data-v="slow">${ICON.slow} Chậm</button>
    <button class="btn primary" data-v="check">${ICON.mic} Giữ để chấm</button>
    <button class="btn" data-v="rec">${ICON.rec} Giữ để thu</button>
  </div>
  <div class="feedback" aria-live="polite"></div>`;
function bindVoice(root, getText) {
  const box = $('.feedback', root);
  $('[data-v=say]', root).onclick = () => speak(getText());
  $('[data-v=slow]', root).onclick = () => speak(getText(), 0.5);
  const checkBtn = $('[data-v=check]', root), recBtn = $('[data-v=rec]', root);
  hold(checkBtn, () => { stopRecorder(); return check(getText(), box, checkBtn); });
  hold(recBtn, () => record(box, recBtn));
}

function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(t._h);
  t._h = setTimeout(() => t.classList.remove('show'), 4000);
}

/* ---------- Bộ từ theo đường dẫn ---------- */
function getSet(key) {
  if (key === 'all') return { name: 'Tất cả từ vựng', words: WORDS };
  if (key === 'todo') return { name: 'Từ chưa thuộc', words: WORDS.filter(w => !known.has(w.id)) };
  if (key.startsWith('t-')) {
    const t = TOPICS.find(x => x[0] === key.slice(2));
    if (t) return { name: t[2], words: WORDS.filter(w => w.topic === t[0]) };
  }
  if (key.startsWith('d-')) {
    const l = LESSONS[+key.slice(2)];
    if (l) return { name: 'Buổi ' + l[0], words: WORDS.filter(w => w.date === l[0]) };
  }
  return null;
}
const tabs = (key, cur) => `
  <a class="back" href="#/">← Trang chủ</a>
  <h1>${esc(getSet(key).name)}</h1>
  <nav class="tabs">
    ${[['cards', 'Flashcard'], ['list', 'Danh sách'], ['quiz', 'Trắc nghiệm']].map(([r, n]) => `<a href="#/${r}/${key}" class="${r === cur ? 'on' : ''}">${n}</a>`).join('')}
  </nav>`;

/* ---------- Trang chủ ---------- */
function home(view) {
  let mode = store.get('mode', 'topic');
  const done = WORDS.filter(w => known.has(w.id)).length;
  view.innerHTML = `
    <section class="hero">
      <h1>Học tiếng Trung từ vở ghi</h1>
      <p>${WORDS.length} từ · ${GRAMMAR.length} điểm ngữ pháp · đã thuộc <b>${done}</b></p>
      <div class="bar"><i style="width:${100 * done / WORDS.length}%"></i></div>
      <div class="row">
        <a class="btn primary" href="#/cards/todo">Học tiếp từ chưa thuộc</a>
        <a class="btn" href="#/cards/all">Ôn tất cả</a>
      </div>
    </section>
    <input id="q" class="search" type="search" placeholder="Tìm chữ Hán, pinyin hoặc nghĩa tiếng Việt…" autocomplete="off">
    <div id="found"></div>
    <div class="seg"><button data-m="topic">Theo chủ đề</button><button data-m="date">Theo buổi học</button></div>
    <div id="grid" class="grid"></div>`;

  const card = (key, icon, name, words) => {
    const k = words.filter(w => known.has(w.id)).length;
    return `<a class="tile" href="#/cards/${key}"><span class="ico">${icon}</span><b>${esc(name)}</b>
      <small>${k}/${words.length} từ đã thuộc</small><span class="bar"><i style="width:${100 * k / words.length}%"></i></span></a>`;
  };
  const draw = () => {
    view.querySelectorAll('.seg button').forEach(b => b.classList.toggle('on', b.dataset.m === mode));
    $('#grid', view).innerHTML = mode === 'topic'
      ? TOPICS.map(t => card('t-' + t[0], t[1], t[2], getSet('t-' + t[0]).words)).join('')
      : LESSONS.map((l, i) => card('d-' + i, i + 1, l[0], getSet('d-' + i).words)).join('');
  };
  view.querySelectorAll('.seg button').forEach(b => b.onclick = () => { mode = b.dataset.m; store.set('mode', mode); draw(); });
  const norm = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/[\s']/g, '').toLowerCase();
  $('#q', view).oninput = e => {
    const q = norm(e.target.value);
    const hit = q ? WORDS.filter(w => [w.hz, w.py, w.vi].some(s => norm(s).includes(q))).slice(0, 40) : [];
    $('#found', view).innerHTML = q ? (hit.length ? rows(hit) : '<p class="muted">Không tìm thấy.</p>') : '';
    bindRows($('#found', view), hit);
  };
  draw();
}

/* ---------- Danh sách ---------- */
const rows = words => `<ul class="words">${words.map((w, i) => `
  <li data-i="${i}">
    <button class="say" aria-label="Nghe ${esc(w.hz)}">${ICON.say}</button>
    <div><span class="hz">${esc(w.hz)}</span> <span class="py">${esc(w.py)}</span>
      <div>${esc(w.vi)}</div>${w.note ? `<small class="muted">${esc(w.note)}</small>` : ''}</div>
    <button class="star ${known.has(w.id) ? 'on' : ''}" title="Đánh dấu đã thuộc" aria-pressed="${known.has(w.id)}">✓</button>
  </li>`).join('')}</ul>`;
function bindRows(root, words) {
  root.querySelectorAll('li[data-i]').forEach(li => {
    const w = words[li.dataset.i];
    $('.say', li).onclick = () => speak(w.hz);
    $('.star', li).onclick = e => {
      const yes = !known.has(w.id);
      setKnown(w, yes);
      e.currentTarget.classList.toggle('on', yes);
      e.currentTarget.setAttribute('aria-pressed', yes);
    };
  });
}
function list(view, key) {
  const { words } = getSet(key);
  view.innerHTML = tabs(key, 'list') + (words.length ? rows(words) : '<p>Không còn từ nào ở đây.</p>');
  bindRows(view, words);
}

/* ---------- Chấm đáp án gõ tay ---------- */
// Chuẩn hóa tiếng Việt: bỏ dấu câu, coi "hoà" = "hòa", "kỹ" = "kĩ"
const viNorm = s => s.toLowerCase().replace(/[^\p{L}\p{M}\p{N}\s]/gu, ' ').trim().split(/\s+/).map(x => {
  const d = x.normalize('NFD'), tone = d.match(/[̣̀́̃̉]/)?.[0] || '';
  return (d.replace(/[̣̀́̃̉]/g, '').normalize('NFC') + tone).replace(/^([hklmst])y(?=.?$)/, '$1i');
}).join(' ');
const noMarks = s => s.normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/g, 'd');

// Mọi cách trả lời được chấp nhận cho một nghĩa: tách theo , ; ( ) và dấu /
function viAnswers(vi) {
  const out = [vi, vi.replace(/\([^)]*\)/g, '')];
  vi.split(/[,;()]/).forEach(part => {
    const m = part.match(/^(.*?)(\S+) \/ (\S+)(.*)$/);
    out.push(...(m ? [m[1] + m[2] + m[4], m[1] + m[3] + m[4], m[3]] : [part]));
  });
  // "cái bàn" → "bàn", "quả táo" → "táo" (phải bỏ trước khi chuẩn hóa dấu)
  const short = out.map(a => a.trim().replace(/^(cái|chiếc|quả) /i, ''));
  return [...new Set([...out, ...short].map(viNorm).filter(Boolean))];
}

// Trả về 'ok', 'near' (đúng chữ nhưng thiếu/sai dấu) hoặc 'bad'
function gradeMeaning(input, w) {
  const typed = viNorm(input);
  const answers = WORDS.filter(x => x.hz === w.hz).flatMap(x => viAnswers(x.vi));
  if (answers.includes(typed)) return 'ok';
  return answers.some(a => noMarks(a) === noMarks(typed)) ? 'near' : 'bad';
}
function gradeChinese(input, w) {
  const same = WORDS.filter(x => x.vi === w.vi);
  const clean = s => s.toLowerCase().replace(/[\s'’.,?!。，？！]/g, '');
  const typed = clean(input), num = s => noMarks(s).replace(/[0-5]/g, '');
  if (same.some(x => typed === clean(x.hz) || typed === clean(x.py))) return 'ok';
  return same.some(x => num(typed) === num(clean(x.py))) ? 'near' : 'bad';
}

/* ---------- Flashcard ---------- */
let keyHandler = null;
function cards(view, key) {
  let deck = getSet(key).words.slice(), i = 0, flipped = false;
  let front = store.get('front', 'hz');
  let auto = store.get('auto', false);
  let typing = store.get('typing', true);
  let pinyin = store.get('pinyin', true);
  view.innerHTML = tabs(key, 'cards') + `
    <div class="opts">
      <label>Mặt trước <select id="front"><option value="hz">Chữ Hán</option><option value="vi">Tiếng Việt</option><option value="audio">Chỉ nghe</option></select></label>
      <label><input type="checkbox" id="auto"> Tự đọc</label>
      <label><input type="checkbox" id="typing"> Gõ đáp án</label>
      <label><input type="checkbox" id="pinyin"> Pinyin</label>
      <button class="btn small" id="mix">${ICON.mix} Xáo trộn</button>
    </div>
    <div id="stage"></div>`;
  const stage = $('#stage', view);
  $('#front', view).value = front;
  $('#auto', view).checked = auto;
  $('#typing', view).checked = typing;
  $('#pinyin', view).checked = pinyin;

  const draw = () => {
    stopRec(); stopRecorder();
    if (i >= deck.length) {
      const todo = deck.filter(w => !known.has(w.id));
      stage.innerHTML = `<div class="done"><h2>${deck.length ? 'Xong bộ này' : 'Không còn từ nào chưa thuộc'}</h2>
        <p>${deck.length - todo.length}/${deck.length} từ đã thuộc.</p>
        <div class="row">${todo.length ? `<button class="btn primary" id="redo">Ôn lại ${todo.length} từ chưa thuộc</button>` : ''}
        <button class="btn" id="again">Học lại từ đầu</button><a class="btn" href="#/">Trang chủ</a></div></div>`;
      $('#redo', stage)?.addEventListener('click', () => { deck = shuffle(todo); i = 0; draw(); });
      $('#again', stage).onclick = () => { deck = getSet(key === 'todo' ? 'all' : key).words.slice(); i = 0; draw(); };
      return;
    }
    const w = deck[i];
    flipped = false;
    // Pinyin chỉ hiện ở mặt chữ Hán: ở mặt tiếng Việt / chỉ nghe thì nó lộ đáp án
    const face = front === 'hz' ? `<div class="big hz">${esc(w.hz)}</div><div class="py front-py">${esc(w.py)}</div>`
      : front === 'vi' ? `<div class="mean">${esc(w.vi)}</div>`
      : `<div class="listen">${ICON.say}</div><p class="muted">Nghe rồi đoán từ</p>`;
    stage.innerHTML = `
      <div class="counter">${i + 1} / ${deck.length} ${known.has(w.id) ? '<span class="tag">✓ đã thuộc</span>' : ''}</div>
      <div class="flip" tabindex="0" role="button" aria-label="Lật thẻ">
        <div class="inner">
          <div class="face front">${face}<small class="hint">Chạm để lật</small></div>
          <div class="face backside">
            <div class="big hz">${esc(w.hz)}</div><div class="py">${esc(w.py)}</div>
            <div class="mean">${esc(w.vi)}</div>${w.note ? `<div class="note">${esc(w.note)}</div>` : ''}
          </div>
        </div>
      </div>
      ${typing ? `<form class="answer" autocomplete="off">
        <input id="ans" aria-label="Đáp án của bạn" autocapitalize="off" spellcheck="false" enterkeyhint="done"
          placeholder="${front === 'vi' ? 'Gõ chữ Hán hoặc pinyin…' : 'Gõ nghĩa tiếng Việt…'}">
        <button class="btn primary">Kiểm tra</button></form>
        <div id="verdict" aria-live="polite"></div>` : ''}
      ${voiceHtml()}
      <div class="judge">
        <button class="btn" id="prev" aria-label="Thẻ trước">←</button>
        <button class="btn no" id="no">Chưa thuộc</button>
        <button class="btn yes" id="yes">Đã thuộc</button>
        <button class="btn" id="next" aria-label="Thẻ sau">→</button>
      </div>
      <p class="keys muted">Enter kiểm tra / sang thẻ · Khi con trỏ ngoài ô gõ: Space lật · ←/→ chuyển thẻ · 1 chưa thuộc · 2 đã thuộc · S nghe</p>`;
    bindVoice(stage, () => w.hz);
    const flip = $('.flip', stage);
    const turn = () => { flipped = !flipped; flip.classList.toggle('on', flipped); };
    let x0 = null, swiped = false;
    flip.onpointerdown = e => { x0 = e.clientX; swiped = false; };
    flip.onpointerup = e => {
      if (x0 !== null && Math.abs(e.clientX - x0) > 60) { swiped = true; go(e.clientX < x0 ? 1 : -1); }
      x0 = null;
    };
    flip.onclick = () => { if (!swiped) turn(); };
    flip.onkeydown = e => { if (e.key === 'Enter') turn(); };
    $('#prev', stage).onclick = () => go(-1);
    $('#next', stage).onclick = () => go(1);
    $('#no', stage).onclick = () => { setKnown(w, false); go(1); };
    $('#yes', stage).onclick = () => { setKnown(w, true); go(1); };
    if (typing) {
      const input = $('#ans', stage), verdict = $('#verdict', stage);
      $('.answer', stage).onsubmit = e => {
        e.preventDefault();
        if (!input.value.trim()) return input.focus();
        const g = (front === 'vi' ? gradeChinese : gradeMeaning)(input.value, w);
        const right = front === 'vi' ? `${w.hz} (${w.py})` : w.vi;
        // Đúng hẳn → đánh dấu đã thuộc; sai → đưa về chưa thuộc; gần đúng → giữ nguyên
        if (g !== 'near') setKnown(w, g === 'ok');
        input.readOnly = true;
        $('.answer button', stage).disabled = true;
        const msg = { ok: 'Chính xác!', near: front === 'vi' ? 'Đúng âm, thiếu thanh điệu. Đáp án:' : 'Gần đúng, chú ý dấu. Đáp án:', bad: 'Chưa đúng. Đáp án:' }[g];
        verdict.innerHTML = `<div class="verdict ${g}"><span>${msg} <b>${esc(right)}</b></span>
          <div class="row">${g === 'ok' ? '' : '<button type="button" class="btn small" id="override">Mình trả lời đúng</button>'}
          <button type="button" class="btn small primary" id="cont">Tiếp →</button></div></div>`;
        $('#cont', stage).onclick = () => go(1);
        $('#override', stage)?.addEventListener('click', () => { setKnown(w, true); go(1); });
        if (!flipped) turn();
        $('#cont', stage).focus({ preventScroll: true });
      };
      // Chỉ tự đặt con trỏ trên máy tính, tránh bàn phím điện thoại tự bật che thẻ
      if (matchMedia('(pointer: fine)').matches) input.focus({ preventScroll: true });
    }
    if (auto || front === 'audio') speak(w.hz);
  };
  const go = step => { const n = Math.max(0, i + step); if (n !== i) { i = n; draw(); } };

  $('#front', view).onchange = e => { front = e.target.value; store.set('front', front); draw(); };
  $('#auto', view).onchange = e => { auto = e.target.checked; store.set('auto', auto); };
  $('#typing', view).onchange = e => { typing = e.target.checked; store.set('typing', typing); draw(); };
  $('#pinyin', view).onchange = e => { pinyin = e.target.checked; store.set('pinyin', pinyin); stage.classList.toggle('no-py', !pinyin); };
  stage.classList.toggle('no-py', !pinyin);
  $('#mix', view).onclick = () => { deck = shuffle(deck); i = 0; draw(); };
  keyHandler = e => {
    if (e.ctrlKey || e.metaKey || e.altKey || /INPUT|SELECT|BUTTON|A|AUDIO/.test(e.target.tagName)) return;
    const hit = id => $(id, stage)?.click();
    if (e.key === ' ') { e.preventDefault(); $('.flip', stage)?.click(); }
    else if (e.key === 'ArrowLeft') hit('#prev');
    else if (e.key === 'ArrowRight') hit('#next');
    else if (e.key === '1') hit('#no');
    else if (e.key === '2') hit('#yes');
    else if (e.key.toLowerCase() === 's') hit('[data-v=say]');
  };
  draw();
}

/* ---------- Trắc nghiệm ---------- */
function quiz(view, key) {
  const pool = getSet(key).words;
  view.innerHTML = tabs(key, 'quiz') + '<div id="stage"></div>';
  const stage = $('#stage', view);
  if (!pool.length) { stage.innerHTML = '<p>Không còn từ nào ở đây.</p>'; return; }
  let qs, n, right;
  const start = () => { qs = shuffle(pool).slice(0, 10); n = 0; right = 0; draw(); };
  const draw = () => {
    if (n >= qs.length) {
      stage.innerHTML = `<div class="done"><h2>${right}/${qs.length} câu đúng</h2><div class="row"><button class="btn primary" id="again">Làm đề khác</button></div></div>`;
      $('#again', stage).onclick = start;
      return;
    }
    const w = qs[n];
    const type = ['hz', 'vi', 'audio'][Math.floor(Math.random() * 3)];
    // Loại các đáp án trùng nghĩa / trùng chữ để chỉ có một đáp án đúng
    const others = [];
    for (const x of shuffle(pool.length >= 8 ? pool : WORDS)) {
      if (others.length === 3) break;
      if ([w, ...others].some(y => y.vi === x.vi || y.hz === x.hz || y.py === x.py)) continue;
      others.push(x);
    }
    const opts = shuffle([w, ...others]);
    stage.innerHTML = `
      <div class="counter">Câu ${n + 1} / ${qs.length}</div>
      <div class="question">
        ${type === 'hz' ? `<div class="big hz">${esc(w.hz)}</div><p>Nghĩa là gì?</p>`
        : type === 'vi' ? `<div class="mean">${esc(w.vi)}</div><p>Chọn chữ Hán</p>`
        : `<button class="btn" id="replay">${ICON.say} Nghe lại</button><p>Bạn nghe thấy từ nào?</p>`}
      </div>
      <div class="choices">${opts.map((o, k) => `<button class="choice" data-k="${k}">${type === 'hz' ? esc(o.vi) : `<span class="hz">${esc(o.hz)}</span>`}</button>`).join('')}</div>
      <div id="after"></div>`;
    if (type === 'audio') { speak(w.hz); $('#replay', stage).onclick = () => speak(w.hz); }
    stage.querySelectorAll('.choice').forEach(b => b.onclick = () => {
      const ok = opts[b.dataset.k] === w;
      if (ok) right++;
      stage.querySelectorAll('.choice').forEach(c => { c.disabled = true; if (opts[c.dataset.k] === w) c.classList.add('right'); });
      if (!ok) { b.classList.add('wrong'); setKnown(w, false); }
      $('#after', stage).innerHTML = `<p><span class="hz">${esc(w.hz)}</span> · ${esc(w.py)} · ${esc(w.vi)}</p><button class="btn primary" id="go">Tiếp →</button>`;
      $('#go', stage).onclick = () => { n++; draw(); };
      $('#go', stage).focus();
    });
  };
  start();
}

/* ---------- Ngữ pháp ---------- */
function grammarList(view) {
  view.innerHTML = `<h1>Ngữ pháp</h1>
    <p class="muted">${GRAMMAR.length} điểm ngữ pháp trong vở. Luyện xếp câu để nhớ trật tự từ.</p>
    <p><a class="btn primary" href="#/order/all">Luyện xếp câu (tất cả)</a></p>
    <div class="glist">${GRAMMAR.map(g => `<a href="#/grammar/${g.id}"><b>${esc(g.t)}</b><span class="hz">${esc(g.f)}</span><small>Buổi ${esc(g.d)}</small></a>`).join('')}</div>`;
}
const joinHz = s => s.replace(/ /g, '');
function grammarOne(view, id) {
  const i = GRAMMAR.findIndex(g => g.id === id);
  if (i < 0) return grammarList(view);
  const g = GRAMMAR[i];
  view.innerHTML = `<a class="back" href="#/grammar">← Ngữ pháp</a>
    <h1>${esc(g.t)}</h1>
    <div class="formula hz">${esc(g.f)}</div>
    <ul class="points">${g.p.map(p => `<li>${esc(p)}</li>`).join('')}</ul>
    <h2>Ví dụ</h2>
    ${g.ex.map(([hz, py, vi], k) => `<div class="example" data-k="${k}">
      <div class="hz">${esc(joinHz(hz))}</div><div class="py">${esc(py)}</div><div>${esc(vi)}</div>${voiceHtml()}</div>`).join('')}
    <div class="row">
      <a class="btn primary" href="#/order/${g.id}">Luyện xếp câu</a>
      ${GRAMMAR[i - 1] ? `<a class="btn" href="#/grammar/${GRAMMAR[i - 1].id}">← Bài trước</a>` : ''}
      ${GRAMMAR[i + 1] ? `<a class="btn" href="#/grammar/${GRAMMAR[i + 1].id}">Bài sau →</a>` : ''}
    </div>`;
  view.querySelectorAll('.example').forEach(el => bindVoice(el, () => joinHz(g.ex[el.dataset.k][0])));
}
const tokens = hz => hz.split(' ').filter(t => !/^[，。？！,.?!]$/.test(t));
function order(view, id) {
  const src = id === 'all' ? GRAMMAR : GRAMMAR.filter(g => g.id === id);
  const items = shuffle(src.flatMap(g => g.ex.filter(e => tokens(e[0]).length >= 2).map(e => ({ g, e })))).slice(0, 10);
  view.innerHTML = `<a class="back" href="#/grammar${id === 'all' ? '' : '/' + esc(id)}">← Quay lại</a><h1>Xếp câu</h1><div id="stage"></div>`;
  const stage = $('#stage', view);
  let n = 0, right = 0;
  const draw = () => {
    if (n >= items.length) {
      stage.innerHTML = `<div class="done"><h2>${right}/${items.length} câu đúng ngay</h2><div class="row"><button class="btn primary" id="again">Làm lại</button></div></div>`;
      $('#again', stage).onclick = () => order(view, id);
      return;
    }
    const { g, e: [hz, py, vi] } = items[n];
    const ans = tokens(hz);
    let bank = shuffle(ans.map((t, k) => ({ t, k })));
    for (let tries = 0; tries < 10 && bank.map(b => b.t).join('') === ans.join(''); tries++) bank = shuffle(bank);
    const picked = [];
    let failed = false;
    stage.innerHTML = `
      <div class="counter">Câu ${n + 1} / ${items.length}</div>
      <p class="mean">${esc(vi)}</p>
      <div class="slot" aria-label="Câu của bạn"></div>
      <div class="bank"></div>
      <div class="row"><button class="btn primary" id="ok">Kiểm tra</button><button class="btn" id="skip">Xem đáp án</button></div>
      <div id="after"></div>`;
    const paint = () => {
      $('.slot', stage).innerHTML = picked.map((b, k) => `<button class="chip hz" data-k="${k}">${esc(b.t)}</button>`).join('');
      $('.bank', stage).innerHTML = bank.map((b, k) => `<button class="chip hz" data-k="${k}" ${picked.includes(b) ? 'disabled' : ''}>${esc(b.t)}</button>`).join('');
      stage.querySelectorAll('.slot .chip').forEach(c => c.onclick = () => { picked.splice(+c.dataset.k, 1); paint(); });
      stage.querySelectorAll('.bank .chip').forEach(c => c.onclick = () => { picked.push(bank[c.dataset.k]); paint(); });
    };
    const reveal = good => {
      if (good && !failed) right++;
      $('#ok', stage).disabled = $('#skip', stage).disabled = true;
      stage.querySelectorAll('.chip').forEach(c => { c.disabled = true; });
      $('#after', stage).innerHTML = `<div class="example ${good ? 'good' : ''}"><div class="hz">${esc(joinHz(hz))}</div><div class="py">${esc(py)}</div>
        <small class="muted">${esc(g.t)}</small></div><div class="row"><button class="btn" id="say">${ICON.say} Nghe</button><button class="btn primary" id="go">Tiếp →</button></div>`;
      $('#say', stage).onclick = () => speak(joinHz(hz));
      $('#go', stage).onclick = () => { n++; draw(); };
    };
    $('#ok', stage).onclick = () => {
      if (picked.map(b => b.t).join('') === ans.join('')) return reveal(true);
      failed = true;
      $('#after', stage).innerHTML = '<p class="warn">Chưa đúng. Bấm vào từ ở ô trên để bỏ ra rồi xếp lại.</p>';
    };
    $('#skip', stage).onclick = () => reveal(false);
    paint();
  };
  draw();
}

/* ---------- Ngữ âm ---------- */
function pinyinPage(view) {
  view.innerHTML = `<h1>Ngữ âm & chữ viết</h1>
    <p><a class="btn primary" href="#/tones">Luyện nghe thanh điệu</a></p>
    ${PINYIN.map((s, i) => `<details ${i < 2 ? 'open' : ''}><summary>${esc(s.t)}</summary>
      ${s.p ? `<p>${esc(s.p)}</p>` : ''}
      <table>${s.rows.map(([a, b, say]) => `<tr><th class="hz">${esc(a)}</th><td>${esc(b)}</td>
        <td>${say ? `<button class="say" data-say="${esc(say)}" aria-label="Nghe ${esc(a)}">${ICON.say} <span class="hz">${esc(say)}</span></button>` : ''}</td></tr>`).join('')}</table>
    </details>`).join('')}`;
  view.querySelectorAll('[data-say]').forEach(b => b.onclick = () => speak(b.dataset.say, 0.7));
}
function tones(view) {
  view.innerHTML = '<a class="back" href="#/pinyin">← Ngữ âm</a><h1>Nghe và chọn thanh điệu</h1><div id="stage"></div>';
  const stage = $('#stage', view);
  let right = 0, total = 0;
  const VOW = { a: 'āáǎà', o: 'ōóǒò', e: 'ēéěè', i: 'īíǐì', u: 'ūúǔù' };
  const mark = (s, t) => {
    const v = s.includes('a') ? 'a' : s.includes('o') ? 'o' : s.includes('e') ? 'e' : /iu/.test(s) ? 'u' : /ui/.test(s) ? 'i' : s.match(/[iu]/)[0];
    return s.replace(v, VOW[v][t]);
  };
  const draw = () => {
    const [syl, chars] = TONE_SETS[Math.floor(Math.random() * TONE_SETS.length)];
    const t = Math.floor(Math.random() * 4), ch = [...chars][t];
    stage.innerHTML = `<div class="counter">Đúng ${right} / ${total}</div>
      <div class="question"><button class="btn primary" id="replay">${ICON.say} Nghe</button><p>Âm <b>${syl}</b> vừa đọc mang thanh mấy?</p></div>
      <div class="choices">${[0, 1, 2, 3].map(k => `<button class="choice" data-k="${k}">${mark(syl, k)} <small>thanh ${k + 1}</small></button>`).join('')}</div>
      <div id="after"></div>`;
    $('#replay', stage).onclick = () => speak(ch, 0.7);
    if (total) speak(ch, 0.7);
    stage.querySelectorAll('.choice').forEach(b => b.onclick = () => {
      total++;
      if (+b.dataset.k === t) right++; else b.classList.add('wrong');
      stage.querySelectorAll('.choice').forEach(c => { c.disabled = true; if (+c.dataset.k === t) c.classList.add('right'); });
      $('#after', stage).innerHTML = `<p><span class="hz">${ch}</span> · ${mark(syl, t)}</p><button class="btn primary" id="go">Tiếp →</button>`;
      $('#go', stage).onclick = draw;
    });
  };
  draw();
}

/* ---------- Điều hướng ---------- */
// Chưa lưu đăng nhập trên máy này thì chỉ được xem trang đăng nhập
const locked = () => Boolean(window.FIREBASE?.apiKey) && !store.get('user', null);

function route() {
  stopRec(); stopRecorder(); keyHandler = null;
  window.speechSynthesis?.cancel();
  const view = $('#view');
  const [page = '', arg = ''] = location.hash.replace(/^#\/?/, '').split('/');
  document.body.classList.toggle('locked', locked());
  if (locked()) window.accountPage ? window.accountPage(view) : (view.innerHTML = '');
  else if (['cards', 'list', 'quiz'].includes(page) && getSet(arg)) ({ cards, list, quiz })[page](view, arg);
  else if (page === 'grammar') arg ? grammarOne(view, arg) : grammarList(view);
  else if (page === 'order') order(view, arg || 'all');
  else if (page === 'pinyin') pinyinPage(view);
  else if (page === 'tones') tones(view);
  else if (page === 'account' && window.accountPage) window.accountPage(view);
  else if (page === 'chat' && window.chatPage) window.chatPage(view);
  else home(view);
  const section = page === 'chat' ? 'chat' : ['grammar', 'order'].includes(page) ? 'grammar' : ['pinyin', 'tones'].includes(page) ? 'pinyin' : '';
  document.querySelectorAll('.nav a').forEach(a => a.classList.toggle('on', a.dataset.s === section));
  window.scrollTo(0, 0);
}
window.addEventListener('hashchange', route);
window.addEventListener('keydown', e => keyHandler?.(e));
route();

/* ---------- Sáng / tối ---------- */
const sun = svg('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.700 17.700l1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.700l-1.4 1.4"/>');
const moon = svg('<path d="M20 14.500A8.500 8.500 0 0 1 9.500 4a8.500 8.500 0 1 0 10.500 10.500z"/>');
function setTheme(dark) {
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  $('meta[name=theme-color]').content = dark ? '#262624' : '#faf9f5';
  const label = dark ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối';
  const b = $('#theme');
  b.innerHTML = dark ? sun : moon;
  b.title = label;
  b.setAttribute('aria-label', label);
}
setTheme(store.get('theme', 'light') === 'dark');
$('#theme').onclick = () => {
  const dark = document.documentElement.dataset.theme !== 'dark';
  store.set('theme', dark ? 'dark' : 'light');
  setTheme(dark);
};
