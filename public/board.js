/* GENESIS 22: নোটিস বোর্ড। তথ্য data.json-এর notices থেকে।
   প্রতিটি নোটিস: { id, type: info|new|warn, cat, pinned, date: 'YYYY-MM-DD', title, text, link?, until?: 'YYYY-MM-DD' } */
(function () {
  'use strict';
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var safeHref = function (u) {
    var s = String(u == null ? '' : u).trim();
    if (!s) return '';
    if (/^#/.test(s) || /^\/(?!\/)/.test(s) || /^https?:\/\//i.test(s)) return s;
    return '';
  };
  var bn = function (n) { return String(n).replace(/\d/g, function (d) { return '০১২৩৪৫৬৭৮৯'[d]; }); };
  var getLang = function () {
    return (window.GEBShell && window.GEBShell.getLang) ? window.GEBShell.getLang() : (document.documentElement.getAttribute('lang') === 'bn' ? 'bn' : 'en');
  };
  var tr = function (enTxt, bnTxt) { return getLang() === 'bn' ? bnTxt : enTxt; };
  var fmtN = function (n) { return getLang() === 'bn' ? bn(n) : String(n); };
  var MON_BN = ['জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'];
  var MON_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function kindLabel(type) {
    if (type === 'warn') return tr('Important', 'জরুরি');
    if (type === 'new') return tr('New', 'নতুন');
    return tr('Notice', 'নোটিস');
  }
  function fdate(s) {
    var p = String(s).split('-');
    if (p.length !== 3) return s;
    var mon = (getLang() === 'bn' ? MON_BN : MON_EN)[+p[1] - 1] || p[1];
    return fmtN(+p[2]) + ' ' + mon + ' ' + fmtN(p[0]);
  }
  function ago(s) {
    var d = new Date(s + 'T00:00:00'), n = new Date(); n.setHours(0, 0, 0, 0);
    var k = Math.round((n - d) / 864e5);
    if (k <= 0) return tr('Today', 'আজ');
    if (k === 1) return tr('Yesterday', 'গতকাল');
    if (k < 30) return tr(k + ' day' + (k > 1 ? 's' : '') + ' ago', bn(k) + ' দিন আগে');
    if (k < 365) {
      var m = Math.floor(k / 30);
      return tr(m + ' mo ago', bn(m) + ' মাস আগে');
    }
    return fdate(s);
  }
  var currentD = null;
  var cat = 'all', q = '';
  function renderBoard() {
    var mount = document.getElementById('boardMount');
    if (!mount || !currentD) return;
    var today = new Date().toISOString().slice(0, 10);
    var all = (currentD.notices || []).filter(function (n) { return !n.until || n.until >= today; })
      .sort(function (a, b) { return (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0) || String(b.date).localeCompare(String(a.date)); });

    function card(n) {
      var cleanLink = safeHref(n.link);
      var link = cleanLink
        ? (/^#/.test(cleanLink)
            ? '<a class="nb-link" href="' + esc(cleanLink) + '">' + esc(tr('View', 'দেখুন')) + '</a>'
            : '<a class="nb-link" href="' + esc(cleanLink) + '" target="_blank" rel="noopener">' + esc(tr('Open Link', 'লিংক খুলুন')) + '</a>')
        : '';
      return '<article class="nb-card ' + esc(n.type || 'info') + (n.pinned ? ' pin' : '') + '"><div class="nb-top"><span class="nb-kind">' + esc(kindLabel(n.type)) + '</span><span class="nb-cat">' + esc(n.cat || tr('General', 'সাধারণ')) + '</span>' + (n.pinned ? '<span class="nb-pin">' + esc(tr('Pinned', 'পিন করা')) + '</span>' : '') + '<time datetime="' + esc(n.date) + '">' + esc(fdate(n.date)) + ' · ' + esc(ago(n.date)) + '</time></div>' +
        '<h3>' + esc(n.title || n.text) + '</h3>' + (n.title ? '<p>' + esc(n.text) + '</p>' : '') + link + '</article>';
    }

    if (!all.length) {
      mount.innerHTML =
        '<div class="empty-state" style="padding:48px 24px;max-width:640px;margin:8px auto">' +
        '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 16V11a6 6 0 1112 0v5l1.5 2h-15z"/><path d="M10 21h4"/></svg>' +
        '<b>' + esc(tr('Notice updates coming soon', 'শীঘ্রই নোটিস আপডেট দেওয়া হবে')) + '</b>' +
        '<span style="max-width:46ch;line-height:1.65">' + esc(tr('All class, exam, lab, and department announcements will be published here promptly. Stay tuned for updates.', 'ক্লাস, পরীক্ষা, ল্যাব এবং ডিপার্টমেন্টের গুরুত্বপূর্ণ সকল নোটিস যথাসময়ে এখানে সুন্দরভাবে প্রকাশ করা হবে। নতুন আপডেটের জন্য সাথেই থাকুন।')) + '</span>' +
        '</div>';
      return;
    }
    var defaultCat = tr('General', 'সাধারণ');
    var cats = []; all.forEach(function (n) { var c = n.cat || defaultCat; if (cats.indexOf(c) < 0) cats.push(c); });
    if (cat !== 'all' && cats.indexOf(cat) < 0) cat = 'all';
    var term = q.trim().toLowerCase();
    var list = all.filter(function (n) { return (cat === 'all' || (n.cat || defaultCat) === cat) && (!term || ((n.title || '') + ' ' + n.text).toLowerCase().indexOf(term) >= 0); });
    var keep = document.activeElement && document.activeElement.id === 'nbQ';
    mount.innerHTML = '<div class="nb-bar"><div class="seg tabs" role="group" aria-label="' + esc(tr('Categories', 'ক্যাটাগরি')) + '"><button type="button" data-nc="all" aria-pressed="' + (cat === 'all') + '">' + esc(tr('All (' + all.length + ')', 'সব (' + bn(all.length) + ')')) + '</button>' +
      cats.map(function (c) { return '<button type="button" data-nc="' + esc(c) + '" aria-pressed="' + (cat === c) + '">' + esc(c) + '</button>'; }).join('') + '</div>' +
      '<input class="fld" id="nbQ" type="search" placeholder="' + esc(tr('Search notices…', 'নোটিস খুঁজুন')) + '" value="' + esc(q) + '" aria-label="' + esc(tr('Search notices', 'নোটিস খুঁজুন')) + '"></div>' +
      '<div class="nb-list">' + (list.length ? list.map(card).join('') : '<div class="empty-state"><b>' + esc(tr('No notices found', 'কোনো নোটিস পাওয়া যায়নি')) + '</b><span>' + esc(tr('Try another keyword or category.', 'অন্য কীওয়ার্ড বা ক্যাটাগরি দিয়ে খুঁজুন।')) + '</span></div>') + '</div>';
    if (keep) { var i = document.getElementById('nbQ'); i.focus(); i.setSelectionRange(q.length, q.length); }
  }

  window.GEBReady = window.GEBReady || [];
  window.GEBReady.push(function (D) {
    currentD = D;
    var mount = document.getElementById('boardMount');
    if (mount && !mount.dataset.bound) {
      mount.dataset.bound = '1';
      mount.addEventListener('click', function (e) { var b = e.target.closest('[data-nc]'); if (b) { cat = b.dataset.nc; renderBoard(); } });
      mount.addEventListener('input', function (e) { if (e.target.id === 'nbQ') { q = e.target.value; renderBoard(); } });
    }
    if (!window.__gebBoardLangBound) {
      window.__gebBoardLangBound = true;
      window.addEventListener('geb:lang-change', renderBoard);
    }
    renderBoard();
  });
})();
