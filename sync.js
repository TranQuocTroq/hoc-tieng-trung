/* Tài khoản và đồng bộ tiến độ qua Firebase (REST, không cần thư viện) */
(() => {
  const cfg = window.FIREBASE || {};
  if (!cfg.apiKey || !cfg.projectId) return;

  const AUTH = 'https://identitytoolkit.googleapis.com/v1/accounts:';
  const DB = `https://firestore.googleapis.com/v1/projects/${cfg.projectId}/databases/(default)/documents/`;
  let user = store.get('user', null); // { uid, name, refresh }
  let token = null, expires = 0, status = '', timer = 0, queue = Promise.resolve();

  const ERRORS = {
    EMAIL_EXISTS: 'Tên này đã được đăng ký. Hãy bấm Đăng nhập.',
    INVALID_LOGIN_CREDENTIALS: 'Sai tên hoặc mật khẩu.',
    WEAK_PASSWORD: 'Mật khẩu cần ít nhất 6 ký tự.',
    TOO_MANY_ATTEMPTS_TRY_LATER: 'Thử sai quá nhiều lần. Đợi một lúc rồi thử lại.',
    OPERATION_NOT_ALLOWED: 'Firebase chưa bật đăng nhập bằng Email/Password.',
    FULL: 'Đã đủ 2 tài khoản, không tạo thêm được.',
  };
  const explain = e => ERRORS[e.code] || (e instanceof TypeError ? 'Không có mạng.' : 'Lỗi: ' + (e.code || e.message));

  async function call(url, { method = 'POST', body, auth, form } = {}) {
    const headers = {};
    if (body) headers['Content-Type'] = form ? 'application/x-www-form-urlencoded' : 'application/json';
    if (auth) headers.Authorization = 'Bearer ' + auth;
    const res = await fetch(url, { method, headers, body: body && (form ? new URLSearchParams(body).toString() : JSON.stringify(body)) });
    const data = await res.json().catch(() => ({}));
    if (res.ok) return data;
    const code = String((res.status === 403 && data.error?.status) || data.error?.message || data.error?.status || res.status).split(' ')[0];
    throw Object.assign(new Error(code), { code, http: res.status });
  }
  const identity = (action, body) => call(AUTH + action + '?key=' + cfg.apiKey, { body });

  async function getToken() {
    if (token && Date.now() < expires) return token;
    const d = await call('https://securetoken.googleapis.com/v1/token?key=' + cfg.apiKey,
      { form: true, body: { grant_type: 'refresh_token', refresh_token: user.refresh } });
    token = d.id_token; expires = Date.now() + (d.expires_in - 60) * 1000;
    user.refresh = d.refresh_token; store.set('user', user);
    return token;
  }

  const getDoc = (path, auth) => call(DB + path, { method: 'GET', auth }).catch(e => { if (e.http === 404) return null; throw e; });
  const text = s => ({ stringValue: s });

  // Giữ một trong 2 chỗ; ném lỗi FULL nếu cả hai đã thuộc về người khác
  async function claimSlot(uid, name, auth) {
    const slots = [await getDoc('slots/1', auth), await getDoc('slots/2', auth)];
    if (slots.some(s => s?.fields.uid.stringValue === uid)) return;
    for (let i = 0; i < 2; i++) {
      if (slots[i]) continue;
      try { await call(DB + 'slots?documentId=' + (i + 1), { auth, body: { fields: { uid: text(uid), name: text(name) } } }); return; }
      catch (e) { if (e.http !== 409 && e.http !== 403) throw e; }
    }
    throw Object.assign(new Error('FULL'), { code: 'FULL' });
  }

  // Gộp với bản trên mạng: với mỗi từ, lần đánh dấu mới hơn thắng
  async function syncNow() {
    if (!user) return false;
    const uid = user.uid, auth = await getToken();
    const doc = await getDoc('progress/' + uid, auth);
    if (user?.uid !== uid) return false;
    const remote = JSON.parse(doc?.fields?.data?.stringValue || '{}');
    let changed = false;
    for (const id in remote) {
      if (Math.abs(remote[id]) > Math.abs(marks[id] || 0)) { marks[id] = remote[id]; changed = true; }
    }
    if (changed) saveMarks();
    if (Object.keys(marks).some(id => marks[id] !== remote[id])) {
      await call(DB + 'progress/' + uid, { method: 'PATCH', auth, body: { fields: { data: text(JSON.stringify(marks)) } } });
    }
    return changed;
  }

  function sync() {
    clearTimeout(timer);
    queue = queue.then(async () => {
      if (!user) return;
      try {
        const changed = await syncNow();
        status = 'Đã đồng bộ lúc ' + new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
        // Chỉ vẽ lại trang chủ, tránh làm mất chỗ đang học dở
        if (changed && /^#?\/?$/.test(location.hash)) route();
      } catch (e) {
        if (['TOKEN_EXPIRED', 'USER_DISABLED', 'USER_NOT_FOUND', 'INVALID_REFRESH_TOKEN'].includes(e.code)) {
          signOut(); toast('Phiên đăng nhập đã hết. Hãy đăng nhập lại.');
        } else status = 'Chưa đồng bộ được. ' + explain(e) + ' Tiến độ vẫn lưu trên máy này.';
      }
      const el = $('#syncStatus'); if (el) el.textContent = status;
    });
    return queue;
  }
  window.onMarks = () => { if (!user) return; clearTimeout(timer); timer = setTimeout(sync, 1500); };
  addEventListener('online', sync);
  document.addEventListener('visibilitychange', sync);

  async function signIn(name, password, create) {
    const slug = name.normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/gi, 'd').toLowerCase().replace(/[^a-z0-9]/g, '');
    if (!slug) throw Object.assign(new Error(), { code: 'Tên cần có chữ hoặc số' });
    // Firebase cần email: tạo địa chỉ nội bộ từ tên, không gửi thư đi đâu cả
    const d = await identity(create ? 'signUp' : 'signInWithPassword', { email: slug + '@hoc-tieng-trung.example', password, returnSecureToken: true });
    try { await claimSlot(d.localId, name, d.idToken); }
    catch (e) {
      if (create && e.code === 'FULL') await identity('delete', { idToken: d.idToken }).catch(() => {});
      throw e;
    }
    const guest = user ? {} : marks; // tiến độ học lúc chưa đăng nhập
    user = { uid: d.localId, name, refresh: d.refreshToken };
    token = d.idToken; expires = Date.now() + (d.expiresIn - 60) * 1000;
    store.set('user', user);
    loadMarks();
    for (const id in guest) if (Math.abs(guest[id]) > Math.abs(marks[id] || 0)) marks[id] = guest[id];
    saveMarks();
    localStorage.removeItem('htt:marks'); localStorage.removeItem('htt:known');
    paint();
    await sync();
  }

  function signOut() {
    clearTimeout(timer);
    user = null; token = null; status = '';
    localStorage.removeItem('htt:user');
    loadMarks();
    paint(); route();
  }

  const btn = $('#account');
  function paint() {
    $('#logout').hidden = !user;
    btn.hidden = false;
    btn.classList.toggle('in', !!user);
    btn.innerHTML = user ? esc(user.name.trim()[0].toUpperCase())
      : svg('<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>');
    btn.title = user ? 'Tài khoản: ' + user.name : 'Đăng nhập';
    btn.setAttribute('aria-label', btn.title);
  }
  btn.onclick = () => { location.hash = '#/account'; };
  $('#logout').onclick = async () => {
    if (!confirm('Đăng xuất khỏi máy này?')) return;
    await sync();
    signOut();
  };

  window.account = {
    get user() { return user; },
    async secret(name) { return (await getDoc('secrets/' + name, await getToken()))?.fields?.key?.stringValue; },
  };

  window.accountPage = view => {
    if (user) {
      view.innerHTML = `<div class="account"><h1>Chào ${esc(user.name)}</h1>
        <p>Đã thuộc <b>${known.size}</b>/${WORDS.length} từ.</p>
        <p class="muted" id="syncStatus" aria-live="polite">${esc(status)}</p>
        <div class="row"><button class="btn primary" id="syncBtn">Đồng bộ ngay</button><button class="btn" id="out">Đăng xuất</button></div></div>`;
      $('#syncBtn', view).onclick = () => sync().then(() => { if (location.hash === '#/account') route(); });
      $('#out', view).onclick = async () => { await sync(); signOut(); };
      return;
    }
    view.innerHTML = `<div class="account"><h1>Đăng nhập</h1>
      <p class="muted">Đăng nhập để dùng app. Tiến độ học sẽ theo bạn trên cả điện thoại và laptop.</p>
      <form id="login">
        <input class="search" name="username" placeholder="Tên của bạn" autocomplete="username" required maxlength="30">
        <input class="search" name="password" type="password" placeholder="Mật khẩu (ít nhất 6 ký tự)" autocomplete="current-password" required minlength="6">
        <p class="warn" id="err" role="alert" hidden></p>
        <div class="row"><button class="btn primary" value="in">Đăng nhập</button><button class="btn" value="new">Tạo tài khoản</button></div>
      </form></div>`;
    const form = $('#login', view), err = $('#err', view);
    form.onsubmit = async e => {
      e.preventDefault();
      const buttons = form.querySelectorAll('button');
      buttons.forEach(b => { b.disabled = true; });
      err.hidden = true;
      try {
        await signIn(form.username.value.trim(), form.password.value, e.submitter?.value === 'new');
        if (location.hash === '#/account') location.hash = '#/'; else route(); // giữ trang đang định mở
      } catch (x) {
        err.textContent = explain(x); err.hidden = false;
        buttons.forEach(b => { b.disabled = false; });
      }
    };
  };

  paint();
  if (locked() || location.hash === '#/account') route();
  sync();
})();
