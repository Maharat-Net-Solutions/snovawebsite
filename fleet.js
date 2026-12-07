// ===== Snova – company dashboard: VIEW-ONLY preview for the website =====
// Shows sample data only. Generating codes, approving, suspending and withdrawals
// happen inside the real company account, not on the public website.
(function () {
  const AR = document.documentElement.lang === 'ar';
  const L = (en, ar) => (AR ? ar : en);
  const CUR = L('AED', 'د.إ');
  try { localStorage.removeItem('snova_company_v2'); localStorage.removeItem('snova_fleet_drivers'); } catch (e) {}

  const employees = [
    { name: L('Ahmed Saleh', 'أحمد صالح'), phone: '50 123 4567', plate: 'Dubai K 48213', approved: true, online: true, busy: false, suspended: false, orders: 34, rating: 4.9 },
    { name: L('Khalid Omar', 'خالد عمر'), phone: '55 987 6543', plate: 'Sharjah 3 22671', approved: true, online: true, busy: true, suspended: false, orders: 21, rating: 4.8 },
    { name: L('Rami Haddad', 'رامي حداد'), phone: '52 777 1234', plate: 'Ajman B 9921', approved: true, online: false, busy: false, suspended: false, orders: 12, rating: 4.6 },
    { name: L('Omar Nasser', 'عمر ناصر'), phone: '54 444 0001', plate: 'Dubai M 77120', approved: true, online: false, busy: false, suspended: true, orders: 8, rating: 4.5 },
    { name: L('Yousef Ali', 'يوسف علي'), phone: '56 111 2233', plate: 'Dubai T 55120', approved: false, online: false, busy: false, suspended: false, orders: 0, rating: 0 }
  ];
  const codes = [
    { code: 'FAST-7K3Q9P', phone: '50 123 4567', created: '2026-11-02', status: 'used' },
    { code: 'FAST-M2X8RT', phone: '56 111 2233', created: '2026-12-01', status: 'used' },
    { code: 'FAST-Q9W4ZB', phone: '58 222 3344', created: '2026-12-02', status: 'unused' },
    { code: 'FAST-H7C2LD', phone: '50 999 8877', created: '2026-11-20', status: 'cancelled' }
  ];
  const WALLET = 3240;
  const BIKE = new URL('assets/app/v-bike.png', document.querySelector('script[src*="fleet.js"]').src).href;

  const $ = s => document.querySelector(s);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pill = (cls, txt) => `<span class="status status--${cls}">${txt}</span>`;

  function render() {
    const term = $('#q').value.trim().toLowerCase(), f = $('#f-status').value;
    const list = employees.filter(e =>
      (!term || (e.name + e.phone + e.plate).toLowerCase().includes(term)) &&
      (!f || (f === 'pending' && !e.approved) || (f === 'suspended' && e.suspended) ||
        (f === 'online' && e.online && !e.suspended) || (f === 'offline' && !e.online && e.approved && !e.suspended)));
    $('#rows').innerHTML = list.map(e => {
      const approval = e.approved ? pill('online', L('Approved', 'معتمد')) : pill('pending', L('Pending approval', 'بانتظار الاعتماد'));
      const conn = e.suspended ? pill('paused', L('Suspended', 'موقوف')) : e.online ? pill('online', L('Online', 'متصل')) : pill('offline', L('Offline', 'غير متصل'));
      const avail = (!e.online || e.suspended) ? '—' : e.busy ? pill('busy', L('Busy', 'مشغول')) : pill('available', L('Available', 'متاح'));
      return `<tr>
        <td><div class="drv"><span class="avatar avatar--sq">FL</span><div><b>${esc(e.name)}</b><small dir="ltr">+971 ${esc(e.phone)}</small></div></div></td>
        <td><img src="${BIKE}" alt="" class="vimg vimg--inline"> <span dir="ltr">${esc(e.plate)}</span></td>
        <td>${approval}</td><td>${conn}</td><td>${avail}</td>
        <td>${e.orders}</td><td>${e.rating ? '★ ' + e.rating : '—'}</td></tr>`;
    }).join('');
    $('#empty').style.display = list.length ? 'none' : 'block';
  }

  // KPIs: company orders = sum of employees' orders, rating = their average
  const rated = employees.filter(e => e.rating);
  $('#k-total').textContent = employees.length;
  $('#k-online').textContent = employees.filter(e => e.online && !e.suspended).length;
  $('#k-pending').textContent = employees.filter(e => !e.approved).length;
  $('#k-orders').textContent = employees.reduce((a, e) => a + e.orders, 0);
  $('#k-wallet').textContent = WALLET.toLocaleString() + ' ' + CUR;
  $('#k-rating').textContent = (rated.reduce((a, e) => a + e.rating, 0) / rated.length).toFixed(1);

  const st = { unused: pill('available', L('Unused', 'غير مستخدم')), used: pill('online', L('Used', 'مستخدم')), cancelled: pill('paused', L('Cancelled', 'ملغى')) };
  $('#codeRows').innerHTML = codes.map(c => `<tr><td><code class="code">${c.code}</code></td><td><span dir="ltr">+971 ${c.phone}</span></td><td>${c.created}</td><td>${st[c.status]}</td></tr>`).join('');

  document.querySelectorAll('.tab').forEach(tb => tb.addEventListener('click', () => {
    document.querySelectorAll('.tab').forEach(x => x.classList.toggle('is-active', x === tb));
    document.querySelectorAll('.tab-panel').forEach(p => p.classList.toggle('is-active', p.dataset.panel === tb.dataset.tab));
  }));
  ['#q', '#f-status'].forEach(s => $(s).addEventListener('input', render));
  render();
})();
