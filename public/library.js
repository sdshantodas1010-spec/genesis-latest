/* GENESIS 22: Course Library (#libMount) */
(function () {
  'use strict';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const safeHref = u => {
    const s = String(u == null ? '' : u).trim();
    return (/^\/(?!\/)/.test(s) || /^https?:\/\//i.test(s)) ? s : '';
  };
  const bn = n => String(n).replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[d]);
  const getLang = () => (window.GEBShell && window.GEBShell.getLang ? window.GEBShell.getLang() : (document.documentElement.getAttribute('lang') === 'bn' ? 'bn' : 'en'));
  const tr = (enTxt, bnTxt) => (getLang() === 'bn' ? bnTxt : enTxt);
  const fmtN = n => (getLang() === 'bn' ? bn(n) : String(n));

  let currentD = null;
  let q = '';

  function renderLibrary() {
    const mount = document.getElementById('libMount');
    if (!mount || !currentD) return;
    const lib = currentD.library || {};
    const sem = (currentD.curriculum || []).find(s => s.y === 1 && s.s === 2) || (currentD.curriculum || [])[0];
    const courses = sem ? sem.courses : [];
    const CM = currentD.subjects || {};

    const groupHtml = (title, items, courseCode) => {
      const list = Array.isArray(items) ? items : [];
      return `<div class="lb-g"><h4><span>${esc(title)}</span><em>${fmtN(list.length)}</em></h4>${
        list.length
          ? `<ul>${list.map(x => {
              const cleanHref = safeHref(x.url);
              return `<li class="lb-item"><div class="lb-t"><b>${esc(x.title || x.t || tr('File', 'ফাইল'))}</b>${x.by ? `<small>${esc(x.by)}</small>` : ''}</div>${cleanHref ? `<a class="lb-open" href="${esc(cleanHref)}" data-doc-title="${esc(x.title || x.t || tr('File', 'ফাইল'))}" data-doc-sub="${esc((courseCode ? courseCode + ' · ' : '') + title)}" target="_blank" rel="noopener">${esc(tr('Open', 'খুলুন'))}</a>` : `<span class="lb-tag">${esc(tr('Soon', 'শীঘ্রই'))}</span>`}</li>`;
            }).join('')}</ul>`
          : `<p class="lb-empty">${esc(tr('Nothing added yet', 'এখনো কিছু যোগ হয়নি'))}</p>`
      }</div>`;
    };

    const term = q.trim().toLowerCase();
    const filtered = courses.filter(c => !term || (c.code + ' ' + c.title).toLowerCase().includes(term));
    let totalItems = 0;
    courses.forEach(c => {
      const entry = lib[c.code] || {};
      totalItems += (entry.lectures || []).length + (entry.slides || []).length + (entry.books || []).length + (entry.notes || []).length;
    });

    const keep = document.activeElement && document.activeElement.id === 'lbQ';
    mount.innerHTML = `<div class="lb-bar">
        <p class="lb-sum">${esc(tr(`${courses.length} courses · ${totalItems} total resources`, `${bn(courses.length)}টি কোর্স · মোট ${bn(totalItems)}টি রিসোর্স`))}</p>
        <input class="fld" id="lbQ" type="search" placeholder="${esc(tr('Search course or code…', 'কোর্স বা কোড খুঁজুন…'))}" value="${esc(q)}" aria-label="${esc(tr('Search in library', 'লাইব্রেরিতে খুঁজুন'))}">
      </div>` +
      (filtered.length
        ? filtered.map((c, idx) => {
            const entry = lib[c.code] || {};
            const count = (entry.lectures || []).length + (entry.slides || []).length + (entry.books || []).length + (entry.notes || []).length;
            const color = (c.id && CM[c.id] && CM[c.id].c) || 'var(--accent)';
            return `<details class="lb-course"${idx < 2 || term ? ' open' : ''}><summary>
              <span class="lb-dot" style="--c:${esc(color)}"></span>
              <span class="lb-name"><b>${esc(c.title)}</b><small>${esc(c.code)} · ${esc(tr(`${c.cr} credits`, `${bn(c.cr)} ক্রেডিট`))}</small></span>
              <span class="lb-count">${esc(tr(`${count} file${count === 1 ? '' : 's'}`, `${bn(count)}টি ফাইল`))}</span>
            </summary><div class="lb-body">
              ${groupHtml(tr('Lecture Notes', 'লেকচার নোট'), entry.lectures, c.code)}
              ${groupHtml(tr('Slides', 'স্লাইড'), entry.slides, c.code)}
              ${groupHtml(tr('Books & References', 'বই ও রেফারেন্স'), entry.books, c.code)}
              ${groupHtml(tr('Handnotes / PDF', 'হ্যান্ডনোট / PDF'), entry.notes, c.code)}
            </div></details>`;
          }).join('')
        : `<div class="empty-state"><b>${esc(tr('No matching course', 'কোনো কোর্স মেলেনি'))}</b><span>${esc(tr('Try another keyword.', 'অন্য কীওয়ার্ড দিয়ে চেষ্টা করুন।'))}</span></div>`) +
      `<div class="lb-add"><div><b>${esc(tr('Upload notes, slides or books?', 'নোট, স্লাইড বা বই আপলোড করবেন?'))}</b><span>${esc(tr('Admins can upload PDFs, files, or links directly from the Admin Panel.', 'অ্যাডমিন প্যানেল থেকে সরাসরি ফাইল/PDF বা লিংক যোগ করা যাবে।'))}</span></div><div class="frow"><a class="btn pri sm" href="#admin">${esc(tr('Admin Panel', 'অ্যাডমিন প্যানেল'))}</a><a class="btn ghost sm" href="#community">${esc(tr('Community', 'কমিউনিটি'))}</a></div></div>`;

    if (keep) {
      const inp = document.getElementById('lbQ');
      if (inp) { inp.focus(); inp.setSelectionRange(q.length, q.length); }
    }

    if (!mount.dataset.bound) {
      mount.dataset.bound = '1';
      mount.addEventListener('input', e => {
        if (e.target.id === 'lbQ') { q = e.target.value; renderLibrary(); }
      });
      mount.addEventListener('click', e => {
        const openLink = e.target.closest('a.lb-open');
        if (openLink && typeof window.__gebOpenDocViewer === 'function') {
          e.preventDefault();
          window.__gebOpenDocViewer(
            openLink.getAttribute('href'),
            openLink.dataset.docTitle || tr('Resource File', 'রিসোর্স ফাইল'),
            openLink.dataset.docSub || tr('Course Library', 'কোর্স লাইব্রেরি')
          );
        }
      });
    }
  }

  window.GEBReady = window.GEBReady || [];
  window.GEBReady.push(function (D) {
    currentD = D;
    if (!window.__gebLibLangBound) {
      window.__gebLibLangBound = true;
      window.addEventListener('geb:lang-change', renderLibrary);
    }
    renderLibrary();
  });
})();
