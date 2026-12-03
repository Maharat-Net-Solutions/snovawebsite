// ===== Snova – company dashboard (front-end preview) =====
// Based on the companies brief: the company generates a code per employee (linked to the
// employee's mobile, single use, cancellable), approves documents & vehicles, sees
// approval / connection / availability, and owns all the money.
// Data is kept in this browser (localStorage). Replace load()/save() with API calls later.
(function () {
  const AR = document.documentElement.lang === 'ar';
  const L = (en, ar) => (AR ? ar : en);
  const KEY = 'snova_company_v2';
  const PREFIX = 'FAST';
  const CUR = L('AED', 'د.إ');

  const SVC = {
    'delivery-bike': L('Delivery · Bike', 'توصيل · دراجة'), 'delivery-car': L('Delivery · Car', 'توصيل · سيارة'),
    'delivery-van': L('Delivery · Van', 'توصيل · فان'), 'delivery-truck': L('Delivery · Truck', 'توصيل · شاحنة'),
    roadside: L('Roadside assistance', 'مساعدة على الطريق'), carwash: L('Car wash', 'غسيل سيارات')
  };
  const SVC_ICON = { roadside: '🛻', carwash: '🧽' };

  const seed = () => ({
    service: 'delivery-bike', wallet: 3240,
    employees: [
      { id: 1, name: L('Ahmed Saleh', 'أحمد صالح'), phone: '501234567', plate: 'Dubai K 48213', approved: true, online: true, busy: false, suspended: false, orders: 34, rating: 4.9 },
      { id: 2, name: L('Khalid Omar', 'خالد عمر'), phone: '559876543', plate: 'Sharjah 3 22671', approved: true, online: true, busy: true, suspended: false, orders: 21, rating: 4.8 },
      { id: 3, name: L('Rami Haddad', 'رامي حداد'), phone: '527771234', plate: 'Ajman B 9921', approved: true, online: false, busy: false, suspended: false, orders: 12, rating: 4.6 },
      { id: 4, name: L('Yousef Ali', 'يوسف علي'), phone: '561112233', plate: 'Dubai T 55120', approved: false, online: false, busy: false, suspended: false, orders: 0, rating: 0 }
    ],
    codes: [
      { code: 'FAST-7K3Q9P', phone: '501234567', name: L('Ahmed Saleh', 'أحمد صالح'), created: '2026-11-02', status: 'used' },
      { code: 'FAST-M2X8RT', phone: '561112233', name: L('Yousef Ali', 'يوسف علي'), created: '2026-12-01', status: 'used' },
      { code: 'FAST-Q9W4ZB', phone: '544440001', name: L('Omar Nasser', 'عمر ناصر'), created: '2026-12-02', status: 'unused' }
    ]
  });

  let db;
  try { db = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
  if (!db || !Array.isArray(db.employees)) db = seed();
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) {} };

  const $ = s => document.querySelector(s);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pill = (cls, txt) => `<span class="status status--${cls}">${txt}</span>`;

  // ---------- render ----------
  function render() {
    const term = $('#q').value.trim().toLowerCase();
    const f = $('#f-status').value;
    const list = db.employees.filter(e =>
      (!term || (e.name + e.phone + e.plate).toLowerCase().includes(term)) &&
      (!f || (f === 'pending' && !e.approved) || (f === 'suspended' && e.suspended) ||
        (f === 'online' && e.online && !e.suspended) || (f === 'offline' && !e.online && e.approved && !e.suspended)));

    $('#rows').innerHTML = list.map(e => {
      const approval = e.approved ? pill('online', L('Approved', 'معتمد')) : pill('pending', L('Pending approval', 'بانتظار الاعتماد'));
      const conn = e.suspended ? pill('paused', L('Suspended', 'موقوف')) : e.online ? pill('online', L('Online', 'متصل')) : pill('offline', L('Offline', 'غير متصل'));
      const avail = (!e.online || e.suspended) ? '—' : e.busy ? pill('busy', L('Busy', 'مشغول')) : pill('available', L('Available', 'متاح'));
      const actions = !e.approved
        ? `<button data-act="review" data-id="${e.id}" class="primary">${L('Review & approve', 'مراجعة واعتماد')}</button>`
        : e.suspended ? `<button data-act="resume" data-id="${e.id}">${L('Reactivate', 'إعادة تفعيل')}</button>`
          : `<button data-act="suspend" data-id="${e.id}">${L('Suspend', 'إيقاف')}</button>`;
      return `<tr>
        <td><div class="drv"><span class="avatar avatar--sq">FL</span><div><b>${esc(e.name)}</b><small dir="ltr">+971 ${esc(e.phone)}</small></div></div></td>
        <td>${SVC_ICON[db.service] || '🛵'} <span dir="ltr">${esc(e.plate)}</span></td>
        <td>${approval}</td><td>${conn}</td><td>${avail}</td>
        <td>${e.orders}</td><td>${e.rating ? '★ ' + e.rating : '—'}</td>
        <td class="actions">${actions}<button data-act="remove" data-id="${e.id}" class="danger">${L('Remove', 'إزالة')}</button></td>
      </tr>`;
    }).join('');
    $('#empty').style.display = list.length ? 'none' : 'block';

    // KPIs — company rating = average of employees' ratings; orders = sum of employees' orders
    const rated = db.employees.filter(e => e.rating);
    const avg = rated.length ? (rated.reduce((a, e) => a + e.rating, 0) / rated.length).toFixed(1) : '—';
    $('#k-total').textContent = db.employees.length;
    $('#k-online').textContent = db.employees.filter(e => e.online && !e.suspended).length;
    $('#k-pending').textContent = db.employees.filter(e => !e.approved).length;
    $('#k-orders').textContent = db.employees.reduce((a, e) => a + e.orders, 0);
    $('#k-wallet').textContent = db.wallet.toLocaleString() + ' ' + CUR;
    $('#k-rating').textContent = avg;

    // service type: changeable only while the company has no employees
    const locked = db.employees.length > 0;
    $('#svcBadge').firstChild.textContent = (SVC_ICON[db.service] || '🚚') + ' ' + SVC[db.service] + ' ';
    $('#svcLock').style.display = locked ? '' : 'none';
    const sel = $('#svcSelect'); sel.value = db.service; sel.disabled = locked;
    $('#svcHelp').textContent = locked
      ? L('Fixed: your company already has employees.', 'ثابت: لدى شركتك موظفون بالفعل.')
      : L('You can change it until your first employee joins.', 'يمكنك تغييره حتى ينضم أول موظف.');

    // codes
    const st = { unused: pill('available', L('Unused', 'غير مستخدم')), used: pill('online', L('Used', 'مستخدم')), cancelled: pill('paused', L('Cancelled', 'ملغى')) };
    $('#codeRows').innerHTML = db.codes.map((c, i) => `<tr>
      <td><code class="code">${esc(c.code)}</code></td>
      <td><span dir="ltr">+971 ${esc(c.phone)}</span><small class="block">${esc(c.name || '')}</small></td>
      <td>${esc(c.created)}</td><td>${st[c.status]}</td>
      <td class="actions">${c.status === 'unused'
        ? `<button data-code="${i}" data-cact="copy">${L('Copy', 'نسخ')}</button><button data-code="${i}" data-cact="sim" title="demo">${L('Simulate sign-up', 'محاكاة التسجيل')}</button><button data-code="${i}" data-cact="cancel" class="danger">${L('Cancel', 'إلغاء')}</button>`
        : ''}</td></tr>`).join('');
    $('#codeEmpty').style.display = db.codes.length ? 'none' : 'block';
    $('#codeCount').textContent = db.codes.filter(c => c.status === 'unused').length;
  }

  // ---------- modals ----------
  const open = id => { const m = document.getElementById(id); m.classList.add('is-open'); m.setAttribute('aria-hidden', 'false'); };
  const closeAll = () => document.querySelectorAll('.modal').forEach(m => { m.classList.remove('is-open'); m.setAttribute('aria-hidden', 'true'); });
  document.querySelectorAll('[data-open]').forEach(b => b.addEventListener('click', () => {
    $('#codeForm').reset(); $('#codeForm').style.display = ''; $('#codeResult').classList.remove('is-shown'); open(b.dataset.open);
  }));
  document.querySelectorAll('[data-close]').forEach(b => b.addEventListener('click', closeAll));
  document.querySelectorAll('.modal').forEach(m => m.addEventListener('click', e => { if (e.target === m) closeAll(); }));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeAll(); });

  // ---------- generate code ----------
  const rand = () => { const a = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; let s = ''; for (let i = 0; i < 6; i++) s += a[Math.floor(Math.random() * a.length)]; return s; };
  $('#codeForm').addEventListener('submit', e => {
    e.preventDefault();
    const v = Object.fromEntries(new FormData(e.target).entries());
    if (db.codes.some(c => c.phone === v.phone && c.status === 'unused')) {
      alertInline(L('This number already has an unused code.', 'لهذا الرقم كود غير مستخدم بالفعل.')); return;
    }
    const code = PREFIX + '-' + rand();
    db.codes.unshift({ code, phone: v.phone, name: v.name, created: new Date().toISOString().slice(0, 10), status: 'unused' });
    save(); render();
    e.target.style.display = 'none';
    $('#newCode').textContent = code;
    $('#codeResult').classList.add('is-shown');
  });
  $('#copyCode').addEventListener('click', () => copy($('#newCode').textContent, $('#copyCode')));
  function copy(txt, btn) {
    try { navigator.clipboard.writeText(txt); } catch (e) {}
    if (btn) { const o = btn.textContent; btn.textContent = L('Copied ✓', 'تم النسخ ✓'); setTimeout(() => (btn.textContent = o), 1400); }
  }
  function alertInline(msg) {
    let p = $('#codeForm .form__err'); if (!p) { p = document.createElement('p'); p.className = 'form__err'; $('#codeForm').prepend(p); }
    p.textContent = msg;
  }

  // ---------- review & approve ----------
  let reviewing = null;
  function review(e) {
    reviewing = e;
    $('#reviewTitle').textContent = L('Review ', 'مراجعة ') + e.name;
    const docs = [L('Emirates ID', 'الهوية الإماراتية'), L('Driving licence', 'رخصة القيادة'), L('Vehicle registration (Mulkiya)', 'ملكية المركبة'), L('Vehicle insurance', 'تأمين المركبة'), L('Vehicle photos', 'صور المركبة')];
    $('#reviewDocs').innerHTML = docs.map(d => `<label class="doc"><input type="checkbox" checked><span>📄 ${d}</span><em>${L('Uploaded', 'مرفوع')}</em></label>`).join('') +
      `<div class="doc doc--info"><span>🚗 ${L('Plate', 'اللوحة')}: <b dir="ltr">${esc(e.plate)}</b></span><span>📱 <b dir="ltr">+971 ${esc(e.phone)}</b></span></div>`;
    open('reviewModal');
  }
  $('#approveBtn').addEventListener('click', () => {
    if (!reviewing) return;
    const all = [...document.querySelectorAll('#reviewDocs input')].every(i => i.checked);
    if (!all) { $('#approveBtn').classList.add('shake'); setTimeout(() => $('#approveBtn').classList.remove('shake'), 500); return; }
    reviewing.approved = true; save(); render(); closeAll();
  });

  // ---------- table actions ----------
  $('#rows').addEventListener('click', ev => {
    const b = ev.target.closest('button'); if (!b) return;
    const e = db.employees.find(x => x.id == b.dataset.id); if (!e) return;
    const act = b.dataset.act;
    if (act === 'review') return review(e);
    if (act === 'suspend') { e.suspended = true; e.online = false; e.busy = false; }
    if (act === 'resume') e.suspended = false;
    if (act === 'remove') {
      if (!b.classList.contains('confirm')) { b.classList.add('confirm'); b.textContent = L('Sure?', 'متأكد؟'); return; }
      // account closed; past orders and their money stay with the company
      db.employees = db.employees.filter(x => x !== e);
    }
    save(); render();
  });
  $('#codeRows').addEventListener('click', ev => {
    const b = ev.target.closest('button'); if (!b) return;
    const c = db.codes[b.dataset.code]; if (!c) return;
    if (b.dataset.cact === 'copy') return copy(c.code, b);
    if (b.dataset.cact === 'cancel') c.status = 'cancelled';
    if (b.dataset.cact === 'sim') {   // demo: the employee registers in the captain app with this code
      c.status = 'used';
      db.employees.unshift({ id: Date.now(), name: c.name || L('New employee', 'موظف جديد'), phone: c.phone, plate: L('Dubai X 00000', 'Dubai X 00000'), approved: false, online: false, busy: false, suspended: false, orders: 0, rating: 0 });
    }
    save(); render();
  });

  // ---------- tabs & settings ----------
  document.querySelectorAll('.tab').forEach(tb => tb.addEventListener('click', () => {
    document.querySelectorAll('.tab').forEach(x => x.classList.toggle('is-active', x === tb));
    document.querySelectorAll('.tab-panel').forEach(p => p.classList.toggle('is-active', p.dataset.panel === tb.dataset.tab));
  }));
  $('#svcSelect').addEventListener('change', e => { if (!db.employees.length) { db.service = e.target.value; save(); render(); } });

  ['#q', '#f-status'].forEach(s => $(s).addEventListener('input', render));
  render();
})();
