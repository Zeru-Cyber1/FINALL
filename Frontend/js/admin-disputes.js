/* System Admin: "Dispute Management" as its own page and menu item. */
(function () {
  if (window.__adsLoaded) return; window.__adsLoaded = true;
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (v) { return window.escapeHtml ? escapeHtml(v) : String(v == null ? '' : v); };
  var isAdmin = function () { return typeof currentRole !== 'undefined' && currentRole === 'System Admin'; };
  var list = [], flt = 'live', q = '';

  function build() {
    if ($('page-disputes')) return true;
    var adm = $('page-admin'), nav = document.querySelector('.nav-item[onclick*="navigate(\'audit\'"]'); if (!adm || !nav) return false;
    var pg = document.createElement('div'); pg.className = 'page'; pg.id = 'page-disputes';
    pg.innerHTML = '<div class="section-head"><div><h2>Dispute Management</h2><p>Investigate complaints, talk to both sides, record decisions and close disputes</p></div><button type="button" class="btn btn-primary" id="dsRefresh">↻ Refresh</button></div><div id="dsBody"><div class="card"><div class="card-body text-muted">Loading…</div></div></div>';
    adm.parentNode.insertBefore(pg, adm);
    var item = document.createElement('div'); item.className = 'nav-item'; item.id = 'navDisputes'; item.style.display = 'none';
    item.innerHTML = '<span class="nav-icon">⚖️</span> Dispute Management';
    var ic = nav.querySelector('.nav-icon'); if (!ic) item.innerHTML = '<span>⚖️</span> Dispute Management';
    item.onclick = function () { navigate('disputes', item); var t = $('topbarTitle'); if (t) t.textContent = 'Dispute Management'; };
    nav.parentNode.insertBefore(item, nav.nextSibling);
    $('dsRefresh').onclick = load;
    return true;
  }

  function load() {
    return window.fetch('api/disputes.php?action=list', { credentials: 'same-origin' }).then(function (r) { return r.json(); }).then(function (d) { if (d && d.success) { list = d.disputes || []; paint(); } }).catch(function () {});
  }
  var rng = 'all';
  (function () {
    var st = document.createElement('style');
    st.textContent = '.dm-head{display:flex;align-items:center;gap:12px;flex-wrap:wrap;padding:18px 22px;border-bottom:1px solid rgba(44,26,14,.08)}.dm-head h3{margin:0;font-size:20px}.dm-sub{font-size:12px;color:var(--muted,#8a7560);margin-top:3px}.dm-tools{margin-left:auto;display:flex;gap:10px;flex-wrap:wrap}.dm-tools .form-control{padding:8px 12px;font-size:13px;width:auto;min-width:150px}' +
      '.dm-tiles{display:grid;grid-template-columns:repeat(6,1fr);gap:12px;padding:18px 22px}@media(max-width:980px){.dm-tiles{grid-template-columns:repeat(3,1fr)}}@media(max-width:560px){.dm-tiles{grid-template-columns:repeat(2,1fr)}}' +
      '.dm-t{background:#fff;border:1.5px solid rgba(44,26,14,.1);border-radius:14px;padding:12px 14px;cursor:pointer;transition:all .18s}.dm-t:hover{transform:translateY(-2px);box-shadow:0 8px 20px rgba(44,26,14,.12)}.dm-t.on{border-color:var(--harvest,#C8860A);background:rgba(200,134,10,.07);box-shadow:0 0 0 3px rgba(200,134,10,.12)}' +
      '.dm-t .r1{display:flex;justify-content:space-between;align-items:center}.dm-t b{font-size:26px;font-family:"Playfair Display",serif}.dm-t .ic{font-size:18px}.dm-t .bar{height:6px;border-radius:6px;background:rgba(44,26,14,.08);margin:8px 0 6px;overflow:hidden;display:flex}.dm-t .bar i{display:block;height:100%;border-radius:6px;transition:width .5s}.dm-t small{font-size:12.5px;color:var(--muted,#6b5a49)}.dm-t .pc{font-size:11px;font-weight:600;margin-left:6px}' +
      '.dm-mid{display:grid;grid-template-columns:1fr 1.2fr;gap:20px;align-items:center;padding:8px 22px 20px}@media(max-width:760px){.dm-mid{grid-template-columns:1fr}}' +
      '.dm-donut{position:relative;width:190px;height:190px;margin:10px auto}.dm-donut svg{transform:rotate(-90deg);filter:drop-shadow(0 0 10px rgba(30,170,110,.25))}.dm-dc{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center}.dm-dc b{font-size:34px;font-family:"Playfair Display",serif;line-height:1}.dm-dc span{font-size:12px;font-weight:600}.dm-dc small{font-size:11px;color:var(--muted,#8a7560)}' +
      '.dm-fl{position:absolute;font-size:16px}.dm-ok{text-align:center;padding:10px}.dm-ok .big{font-size:42px}.dm-ok h4{margin:8px 0 4px;font-size:17px}.dm-ok p{font-size:13px;color:var(--muted,#8a7560);margin:0 auto 10px;max-width:360px}.dm-ok .pl{font-size:12px;font-weight:600}.dm-ok .pb{height:6px;border-radius:6px;background:rgba(44,26,14,.1);max-width:220px;margin:6px auto 0;overflow:hidden}.dm-ok .pb i{display:block;height:100%;background:#1aa56f;transition:width .5s}' +
      '.dm-live{display:flex;flex-direction:column;gap:8px}.dm-live .it{display:flex;align-items:center;gap:10px;background:rgba(200,134,10,.08);border-radius:10px;padding:8px 12px;font-size:13px}.dm-live .it b{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}';
    document.head.appendChild(st);
  })();
  function inRange(x) {
    if (rng === 'all') return true;
    var d = Date.parse(String(x.created_at).replace(' ', 'T')); if (isNaN(d)) return true;
    var days = { today: 1, '7': 7, '30': 30 }[rng] || 99999; return Date.now() - d <= days * 864e5;
  }
  function paint() {
    var b = $('dsBody'); if (!b) return;
    var base = list.filter(inRange);
    var n = function (st) { return base.filter(function (x) { return x.status === st; }).length; };
    var nOpen = n('Open'), nInv = n('Investigating'), nRes = n('Resolved'), nCl = n('Dismissed'), tot = base.length, live = nOpen + nInv;
    var pct = function (v) { return tot ? Math.round(v * 100 / tot) : 0; };
    var T = function (k, label, v, icon, color) {
      var p = pct(v);
      return '<div class="dm-t ' + (flt === k ? 'on' : '') + '" data-f="' + k + '"><div class="r1"><b style="color:' + color + '">' + v + '</b><span class="ic">' + icon + '</span></div><div class="bar"><i style="width:' + p + '%;background:' + color + '"></i></div><small>' + label + '</small><span class="pc" style="color:' + color + '">' + (v ? p + '%' : '') + '</span></div>';
    };
    var rows = base.filter(function (x) {
      var ok = flt === 'all' || (flt === 'live' && (x.status === 'Open' || x.status === 'Investigating')) || flt === x.status;
      var t = (x.subject + ' ' + (x.raised_name || '') + ' ' + (x.against_name || '') + ' ' + x.order_id + ' ' + x.details).toLowerCase();
      return ok && (!q || t.indexOf(q) >= 0);
    }).map(function (x) {
      var cls = x.status === 'Resolved' ? 'g' : (x.status === 'Open' || x.status === 'Investigating') ? 'y' : 'n';
      var isLive = x.status === 'Open' || x.status === 'Investigating';
      return '<tr><td>#' + x.id + '</td><td><b>' + esc(x.subject) + '</b><small>' + esc(String(x.details).slice(0, 90)) + (String(x.details).length > 90 ? '…' : '') + '</small></td><td>#ORD-' + String(x.order_id).padStart(5, '0') + '</td>' +
        '<td>' + esc(x.raised_name || '') + '<small>' + esc(x.raised_role || '') + '</small></td><td>' + esc(x.against_name || '—') + '</td><td>' + esc(String(x.created_at).slice(0, 10)) + '</td>' +
        '<td><span class="am-b ' + cls + '">' + esc(x.status) + '</span></td><td><button type="button" class="btn ' + (isLive ? 'btn-primary' : 'btn-ghost') + ' btn-sm" data-m="' + x.id + '">' + (isLive ? 'Manage' : 'View') + '</button></td></tr>';
    }).join('') || '<tr><td colspan="8" style="text-align:center;color:var(--muted);padding:18px">No active disputes in this view • Everything is settled</td></tr>';
    // donut
    var R = 76, C = 2 * Math.PI * R, off = 0, segs = [[nOpen, '#d99a1b'], [nInv, '#3b82c4'], [nRes, '#1aa56f'], [nCl, '#9a8f84']];
    var arcs = tot ? segs.map(function (s) { if (!s[0]) return ''; var len = C * s[0] / tot, gap = segs.filter(function (z) { return z[0]; }).length > 1 ? 3 : 0; var el = '<circle cx="95" cy="95" r="' + R + '" fill="none" stroke="' + s[1] + '" stroke-width="20" stroke-dasharray="' + Math.max(len - gap, 0.1) + ' ' + C + '" stroke-dashoffset="' + (-off) + '"/>'; off += len; return el; }).join('')
      : '<circle cx="95" cy="95" r="' + R + '" fill="none" stroke="rgba(44,26,14,.1)" stroke-width="20"/>';
    var donut = '<div class="dm-donut"><svg width="190" height="190" viewBox="0 0 190 190">' + arcs + '</svg><div class="dm-dc"><b>' + tot + '</b><span>Total Dispute' + (tot === 1 ? '' : 's') + '</span><small>' + pct(nRes) + '% Resolved</small></div>' +
      '<span class="dm-fl" style="left:-8px;top:20px">⚠️</span><span class="dm-fl" style="right:-8px;top:14px">🔍</span><span class="dm-fl" style="left:-6px;bottom:18px">✨</span><span class="dm-fl" style="right:-6px;bottom:18px">✅</span></div>';
    var right;
    if (!tot) right = '<div class="dm-ok"><div class="big">⚖️</div><h4>No disputes yet</h4><p>When a buyer or cooperative reports a problem it will appear here.</p></div>';
    else if (!live) right = '<div class="dm-ok"><div class="big">⚖️ 🛡️</div><h4>No Disputes Require Action or All Caught Up!</h4><p>No disputes here. All reported complaints have been investigated, resolved, and closed.</p><div class="pl">0 Pending • ' + nRes + ' Resolved (' + pct(nRes) + '%)</div><div class="pb"><i style="width:' + pct(nRes + nCl) + '%"></i></div></div>';
    else right = '<div class="dm-ok"><div class="big">⚖️</div><h4>' + live + ' dispute' + (live === 1 ? '' : 's') + ' require action</h4><div class="dm-live">' +
      base.filter(function (x) { return x.status === 'Open' || x.status === 'Investigating'; }).slice(0, 3).map(function (x) { return '<div class="it"><span>' + (x.status === 'Open' ? '🆕' : '🔍') + '</span><b>' + esc(x.subject) + '</b><button type="button" class="btn btn-primary btn-sm" data-m="' + x.id + '">Manage</button></div>'; }).join('') +
      '</div><div class="pl" style="margin-top:10px">' + live + ' Pending • ' + nRes + ' Resolved (' + pct(nRes) + '%)</div><div class="pb"><i style="width:' + pct(nRes + nCl) + '%"></i></div></div>';
    var keep = $('dsQ') ? $('dsQ').value : q, had = document.activeElement && document.activeElement.id === 'dsQ';
    var sel = function (v, l) { return '<option value="' + v + '"' + (rng === v ? ' selected' : '') + '>' + l + '</option>'; };
    b.innerHTML = '<div class="card"><div class="dm-head"><div><h3>All disputes <span class="ad-pill">' + live + ' need action</span></h3><div class="dm-sub">Total: ' + tot + ' Dispute' + (tot === 1 ? '' : 's') + ' • ' + pct(nRes) + '% Resolved</div></div>' +
      '<div class="dm-tools"><input class="form-control" id="dsQ" placeholder="Search complaints, orders, users…"><select class="form-control" id="dsR">' + sel('all', 'All Time') + sel('today', 'Today') + sel('7', 'Last 7 days') + sel('30', 'Last 30 days') + '</select></div></div>' +
      '<div class="dm-tiles">' + T('live', 'Need action', live, '⚠️', '#b9770e') + T('Open', 'New', nOpen, '✨', '#3b82c4') + T('Investigating', 'Investigating', nInv, '🔍', '#6b5a49') + T('Resolved', 'Resolved', nRes, '✅', '#1aa56f') + T('Dismissed', 'Closed', nCl, '🔒', '#8a7f74') + T('all', 'All disputes', tot, '🗂️', '#a89880') + '</div>' +
      '<div class="dm-mid">' + donut + right + '</div>' +
      '<div class="am-tw"><table class="am-tb"><thead><tr><th>#</th><th>Complaint</th><th>Order</th><th>Raised by</th><th>Against</th><th>Date</th><th>Status</th><th></th></tr></thead><tbody>' + rows + '</tbody></table></div></div>';
    var qi = $('dsQ'); qi.value = keep; if (had) { qi.focus(); qi.setSelectionRange(keep.length, keep.length); }
    qi.oninput = function () { q = this.value.toLowerCase(); paint(); };
    $('dsR').onchange = function () { rng = this.value; paint(); };
    Array.prototype.forEach.call(b.querySelectorAll('[data-f]'), function (t) { t.onclick = function () { flt = t.getAttribute('data-f'); paint(); }; });
    Array.prototype.forEach.call(b.querySelectorAll('[data-m]'), function (t) { t.onclick = function () { window.__adOpenDispute(t.getAttribute('data-m')); }; });
  }

  var last = 0, wasActive = false;
  setInterval(function () {
    var item = $('navDisputes');
    if (!isAdmin()) { if (item) item.style.display = 'none'; return; }
    if (!build()) return;
    $('navDisputes').style.display = '';
    var act = document.querySelector('.page.active'), on = act && act.id === 'page-disputes';
    if (on) { var t = $('topbarTitle'); if (t && t.textContent !== 'Dispute Management') t.textContent = 'Dispute Management'; $('navDisputes').classList.add('active'); }
    if (on && (!wasActive || Date.now() - last > 20000)) { last = Date.now(); load(); }
    wasActive = !!on;
  }, 600);
  window.__adAfterDispute = function () { if ($('page-disputes') && $('page-disputes').classList.contains('active')) load(); };
})();
