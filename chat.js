/* Trò chuyện bằng giọng nói với AI (Gemini). API key nằm trong Firestore, chỉ 2 tài khoản đọc được. */
(() => {
  // Thử lần lượt: model đầu không dùng được hoặc hết lượt thì sang model sau
  const MODELS = ['gemini-3.8-flash', 'gemini-3.5-flash-lite', 'gemini-flash-latest'];
  const SCENES = [
    ['chao', 'Chào hỏi', 'chào hỏi, làm quen', ['chao', 'nguoi']],
    ['food', 'Gọi món', 'gọi món ở quán ăn, bạn là nhân viên phục vụ', ['food', 'so']],
    ['shop', 'Mua sắm', 'mua đồ, bạn là người bán hàng', ['shop', 'so']],
    ['place', 'Hỏi đường', 'hỏi đường và đi lại, bạn là người qua đường', ['place', 'travel']],
    ['free', 'Tự do', 'trò chuyện tự do về cuộc sống hằng ngày', ['time', 'school', 'life']],
  ];
  let apiKey = null, busy = false, turns = [], owner = null;
  const chatKey = () => 'chat:' + owner;
  const save = () => store.set(chatKey(), { scene: store.get('scene', 'chao'), turns: turns.slice(-40) });
  const onPage = () => location.hash === '#/chat' && $('#log');

  function system() {
    const s = SCENES.find(x => x[0] === store.get('scene', 'chao')) || SCENES[0];
    const vocab = WORDS.filter(w => s[3].includes(w.topic)).map(w => w.hz).join(' ');
    return `Bạn là người bạn luyện nói tiếng Trung phổ thông cho một người Việt mới học (trình độ HSK1–2).
Tình huống: ${s[2]}. Luôn đóng vai, mỗi lượt chỉ nói 1–2 câu ngắn, kết thúc bằng câu hỏi để người học nói tiếp.
Ưu tiên dùng các từ người học đã ghi vở: ${vocab}
Khi nhận được bản ghi âm: "heard" là đúng những gì người học nói (chữ Hán giản thể), không tự sửa cho đúng; "score" từ 0 đến 100 cho phát âm; "feedback" viết bằng tiếng Việt, ngắn gọn, chỉ rõ âm hoặc thanh điệu nào sai và cách sửa (nói tốt thì khen ngắn). Nếu không nghe thấy lời nói, để "heard" rỗng và nhờ người học nói lại.
Khi nhận được chữ gõ (không có âm thanh): "heard" là câu đó, "score" = -1, "feedback" chỉ góp ý ngữ pháp nếu cần.
"reply" là câu trả lời của bạn bằng chữ Hán giản thể, kèm "reply_pinyin" có dấu thanh và "reply_vi" là bản dịch tiếng Việt.`;
  }
  const FIELDS = { heard: 'STRING', heard_pinyin: 'STRING', score: 'INTEGER', feedback: 'STRING', reply: 'STRING', reply_pinyin: 'STRING', reply_vi: 'STRING' };
  const SCHEMA = { type: 'OBJECT', properties: Object.fromEntries(Object.entries(FIELDS).map(([k, type]) => [k, { type }])), required: Object.keys(FIELDS) };

  async function ask(parts) {
    apiKey ||= await window.account.secret('gemini');
    if (!apiKey) throw new Error('NOKEY');
    // Lịch sử chỉ gửi chữ, lượt hiện tại mới gửi âm thanh
    const history = turns.slice(-16).map(t => ({ role: t.me ? 'user' : 'model', parts: [{ text: t.hz || '(không nghe rõ)' }] }));
    if (history[0]?.role === 'model') history.unshift({ role: 'user', parts: [{ text: 'Bắt đầu cuộc trò chuyện.' }] });
    const body = JSON.stringify({
      systemInstruction: { parts: [{ text: system() }] },
      contents: [...history, { role: 'user', parts }],
      generationConfig: { responseMimeType: 'application/json', responseSchema: SCHEMA },
    });
    let last;
    for (const model of MODELS) {
      const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
        { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey }, body });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        const text = (data.candidates?.[0]?.content?.parts || []).filter(p => !p.thought).map(p => p.text || '').join('');
        return JSON.parse(text.replace(/^\s*```(json)?|```\s*$/g, ''));
      }
      last = `${res.status}: ${data.error?.message || 'không rõ'}`;
      if (![404, 429, 500, 503].includes(res.status)) break;
    }
    apiKey = null;
    throw new Error(last);
  }

  const explain = e => e.message === 'NOKEY' ? 'Chưa có API key của AI trong Firestore (xem hướng dẫn trong README).'
    : e.code === 'PERMISSION_DENIED' ? 'Chưa đọc được API key: cần publish lại firestore.rules bản mới.'
    : e.message.startsWith('429') ? 'Đã hết lượt miễn phí lúc này. Đợi một lát rồi thử lại.'
    : e instanceof TypeError ? 'Không có mạng.' : 'AI chưa trả lời được. ' + e.message;

  // Đổi bản ghi của trình duyệt (webm/mp4) sang WAV 16 kHz mà AI đọc được
  async function toWav(blob) {
    const ctx = new AudioContext();
    const audio = await ctx.decodeAudioData(await blob.arrayBuffer()).finally(() => ctx.close());
    const off = new OfflineAudioContext(1, Math.ceil(audio.duration * 16000), 16000);
    const src = off.createBufferSource();
    src.buffer = audio; src.connect(off.destination); src.start();
    const pcm = (await off.startRendering()).getChannelData(0);
    const v = new DataView(new ArrayBuffer(44 + pcm.length * 2));
    const tag = (at, s) => [...s].forEach((c, i) => v.setUint8(at + i, c.charCodeAt(0)));
    tag(0, 'RIFF'); v.setUint32(4, 36 + pcm.length * 2, true); tag(8, 'WAVEfmt ');
    v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
    v.setUint32(24, 16000, true); v.setUint32(28, 32000, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true);
    tag(36, 'data'); v.setUint32(40, pcm.length * 2, true);
    pcm.forEach((x, i) => v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, x)) * 32767, true));
    let bin = ''; new Uint8Array(v.buffer).forEach(b => { bin += String.fromCharCode(b); });
    return btoa(bin);
  }

  function bubble(t, i) {
    if (t.me) {
      return `<div class="msg me"><div class="hz">${esc(t.hz || '(không nghe rõ)')}</div>${t.py ? `<div class="py">${esc(t.py)}</div>` : ''}
        ${t.score >= 0 ? `<div class="grade ${t.score >= 85 ? 'ok' : t.score >= 60 ? 'mid' : 'bad'}">${t.score}/100</div>` : ''}
        ${t.note ? `<div class="note">${esc(t.note)}</div>` : ''}${t.audio ? `<audio controls src="${t.audio}"></audio>` : ''}</div>`;
    }
    return `<div class="msg ai"><div class="hz">${esc(t.hz)}</div><div class="py">${esc(t.py)}</div><div class="vi">${esc(t.vi)}</div>
      <button class="btn small" data-say="${i}">${ICON.say} Nghe</button></div>`;
  }

  function draw(pending, error) {
    const log = onPage();
    if (!log) return;
    log.innerHTML = turns.map(bubble).join('')
      + (pending ? '<div class="msg ai muted">Đang nghe và trả lời…</div>' : '')
      + (error ? `<p class="warn">${esc(error)}</p>` : '')
      || '<p class="muted center">Bấm “Bắt đầu” để AI chào bạn trước, hoặc giữ nút và nói luôn.</p>';
    $('#start').hidden = turns.length > 0 || pending;
    if (turns.length) window.scrollTo(0, document.body.scrollHeight);
  }

  // Một lượt: parts gửi đi, mine là thông tin lượt của người học (null khi AI mở lời)
  async function send(parts, mine) {
    if (busy) return;
    busy = true;
    const uid = owner;
    if (mine?.typed) { turns.push({ me: true, hz: mine.typed, score: -1 }); }
    draw(true);
    try {
      const r = await ask(parts);
      if (owner !== uid) return;
      if (mine) {
        const t = mine.typed ? turns.pop() : { me: true, hz: r.heard, audio: mine.audio };
        Object.assign(t, { py: r.heard_pinyin, score: mine.typed ? -1 : r.score, note: r.feedback });
        turns.push(t);
      }
      turns.push({ hz: r.reply, py: r.reply_pinyin, vi: r.reply_vi });
      save(); draw();
      if (onPage()) speak(r.reply);
    } catch (e) {
      if (mine?.typed) turns.pop();
      draw(false, explain(e));
    } finally { busy = false; }
  }

  // Giữ nút để nói
  function listen(btn) {
    if (busy) return null;
    if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) { toast('Trình duyệt này không hỗ trợ thu âm.'); return null; }
    window.speechSynthesis?.cancel();
    let released = false, mr = null;
    const t0 = Date.now();
    const reset = () => { btn.classList.remove('live'); btn.innerHTML = ICON.mic + ' Giữ để nói'; };
    navigator.mediaDevices.getUserMedia({ audio: true }).then(stream => {
      const off = () => stream.getTracks().forEach(t => t.stop());
      if (released || !btn.isConnected) { off(); reset(); toast('Ấn giữ nút trong lúc nói, nói xong mới thả.'); return; }
      const chunks = [];
      let short = false;
      mr = new MediaRecorder(stream);
      mr.ondataavailable = e => chunks.push(e.data);
      mr.onstop = async () => {
        off(); reset();
        short = Date.now() - t0 < TAP + TAIL;
        if (!btn.isConnected) return;
        if (short) return toast('Ấn giữ nút trong lúc nói, nói xong mới thả.');
        const blob = new Blob(chunks, { type: mr.mimeType });
        let data;
        try { data = await toWav(blob); } catch { return toast('Không xử lý được bản ghi. Thử lại nhé.'); }
        send([{ inlineData: { mimeType: 'audio/wav', data } }, { text: 'Đây là câu tôi vừa nói.' }], { audio: URL.createObjectURL(blob) });
      };
      mr.start();
      btn.classList.add('live');
      btn.innerHTML = ICON.stop + ' Thả để gửi';
      setTimeout(() => { if (mr.state !== 'inactive') mr.stop(); }, 30000);
    }).catch(() => { reset(); toast('Không mở được micro. Hãy cấp quyền micro cho trang này.'); });
    return () => {
      released = true;
      if (mr) setTimeout(() => { if (mr.state !== 'inactive') mr.stop(); }, TAIL);
    };
  }

  window.chatPage = view => {
    const user = window.account?.user;
    if (!user) {
      view.innerHTML = `<div class="account"><h1>Trò chuyện với AI</h1><p class="muted">Đăng nhập để dùng tính năng này.</p>
        <div class="row"><a class="btn primary" href="#/account">Đăng nhập</a></div></div>`;
      return;
    }
    if (owner !== user.uid) { owner = user.uid; apiKey = null; turns = store.get(chatKey(), {}).turns?.map(t => ({ ...t, audio: null })) || []; }
    view.innerHTML = `<div class="chat">
      <h1>Trò chuyện với AI</h1>
      <div class="opts">
        <label>Tình huống <select id="scene">${SCENES.map(s => `<option value="${s[0]}">${s[1]}</option>`).join('')}</select></label>
        <label><input type="checkbox" id="showPy"> Pinyin</label>
        <label><input type="checkbox" id="showVi"> Tiếng Việt</label>
        <button class="btn small" id="clear">Cuộc mới</button>
      </div>
      <div id="log" aria-live="polite"></div>
      <div class="composer">
        <div class="row"><button class="btn" id="start">Bắt đầu</button><button class="btn primary talk" id="talk">${ICON.mic} Giữ để nói</button></div>
        <form class="answer" id="typed" autocomplete="off"><input id="msg" aria-label="Gõ tin nhắn" placeholder="Hoặc gõ tiếng Trung…"><button class="btn">Gửi</button></form>
      </div></div>`;
    const box = $('.chat', view);
    for (const [id, key, cls] of [['showPy', 'chatPy', 'no-py'], ['showVi', 'chatVi', 'no-vi']]) {
      const c = $('#' + id, view);
      c.checked = store.get(key, true);
      box.classList.toggle(cls, !c.checked);
      c.onchange = () => { store.set(key, c.checked); box.classList.toggle(cls, !c.checked); };
    }
    const clear = () => { turns = []; save(); draw(); };
    $('#scene', view).value = store.get('scene', 'chao');
    $('#scene', view).onchange = e => { if (busy) return; store.set('scene', e.target.value); clear(); };
    $('#clear', view).onclick = () => { if (!busy) clear(); };
    $('#start', view).onclick = () => send([{ text: 'Hãy chào tôi và mở đầu cuộc trò chuyện.' }], null);
    const talk = $('#talk', view);
    hold(talk, () => listen(talk));
    $('#typed', view).onsubmit = e => {
      e.preventDefault();
      const input = $('#msg', view), v = input.value.trim();
      if (!v || busy) return;
      input.value = '';
      send([{ text: v }], { typed: v });
    };
    $('#log', view).onclick = e => { const b = e.target.closest('[data-say]'); if (b) speak(turns[b.dataset.say].hz); };
    draw(busy);
  };

  if (location.hash === '#/chat') route();
})();
