/* GENESIS 22: App Shell navigation, Bento Dashboard, Document Viewer, Unread Notices, Bilingual i18n, Live Sync */
(function () {
  'use strict';
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const bnNum = n => String(n).replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[d]);

  const SEEN_NOTICES_KEY = 'geb_seen_notices_v1';
  const BUS_STOP_KEY = 'geb_sust_bus_stop_v1';

  const ICONS = {
    home: '<path d="M3 10.5L12 3l9 7.5V20a1 1 0 01-1 1h-5v-6H9v6H4a1 1 0 01-1-1z"/>',
    schedule: '<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/><path d="M12 14v3l2 1"/>',
    bus: '<path d="M4 16V6a3 3 0 013-3h10a3 3 0 013 3v10"/><path d="M4 11h16"/><path d="M6 16v2a1 1 0 001 1h1a1 1 0 001-1v-2M15 16v2a1 1 0 001 1h1a1 1 0 001-1v-2"/><circle cx="7.5" cy="13.5" r="1"/><circle cx="16.5" cy="13.5" r="1"/>',
    academic: '<path d="M2 5a2 2 0 012-2h6a3 3 0 013 3v14a2 2 0 00-2-2H4a2 2 0 01-2-2z"/><path d="M22 5a2 2 0 00-2-2h-6a3 3 0 00-3 3v14a2 2 0 012-2h7a2 2 0 002-2z"/>',
    board: '<path d="M6 16V11a6 6 0 1112 0v5l1.5 2h-15z"/><path d="M10 21h4"/>',
    library: '<path d="M3 7a2 2 0 012-2h4l2 2h8a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2z"/>',
    lab: '<path d="M9 3h6"/><path d="M10 3v6L4.5 18.5A2 2 0 006.3 21.5h11.4a2 2 0 001.8-3L14 9V3"/>',
    dnacard: '<path d="M7 3c0 6 10 6 10 12v6M17 3c0 6-10 6-10 12v6M7 7h10M8 17h8"/>',
    covermaker: '<path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><path d="M14 2v6h6"/><path d="M8 13h8M8 17h5"/>',
    funds: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/><path d="M16 15h2"/>',
    teachers: '<path d="M16 21v-2a4 4 0 00-4-4H6a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 00-3-3.87"/><path d="M16 3.13a4 4 0 010 7.75"/>',
    profile: '<path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/>',
    community: '<path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/>',
    gallery: '<polygon points="12 2 15 8.5 22 9.3 17 14 18.2 21 12 17.5 5.8 21 7 14 2 9.3 9 8.5 12 2"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 01-2.83 2.83l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09a1.65 1.65 0 00-1-1.51 1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06a1.65 1.65 0 00.33-1.82 1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09a1.65 1.65 0 001.51-1 1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06a1.65 1.65 0 001.82.33H9a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06a1.65 1.65 0 00-.33 1.82V9c.26.6.79 1 1.44 1.07H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z"/>',
    admin: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0110 0v4"/>',
    more: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>'
  };

  const NAV = [
    { id: 'home', en: 'Home', bn: 'হোম' },
    { id: 'schedule', en: 'Class Schedule', bn: 'ক্লাস শিডিউল' },
    { id: 'bus', en: 'SUST Bus Schedule', bn: 'SUST বাস শিডিউল' },
    { id: 'academic', en: 'Academic Tools', bn: 'একাডেমিক টুলস' },
    { id: 'board', en: 'Notice Board', bn: 'নোটিস বোর্ড' },
    { id: 'library', en: 'Library', bn: 'লাইব্রেরি' },
    { id: 'covermaker', en: 'Cover Page Maker', bn: 'কভার পেজ মেকার' },
    { id: 'funds', en: 'Batch Funds', bn: 'ব্যাচ ফান্ডস' },
    { id: 'dnacard', en: 'DNA Card', bn: 'DNA কার্ড' },
    { id: 'profile', en: 'Student Profile', bn: 'স্টুডেন্ট প্রোফাইল' },
    { id: 'teachers', en: 'Teachers', bn: 'শিক্ষকবৃন্দ' },
    { id: 'community', en: 'Community', bn: 'কমিউনিটি' },
    { id: 'gallery', en: 'Gallery', bn: 'গ্যালারি' },
    { id: 'settings', en: 'Settings', bn: 'সেটিংস' }
  ];

  const NAV_GROUPS = [
    { en: 'Academics', bn: 'একাডেমিক', ids: ['home', 'schedule', 'academic', 'library', 'board'] },
    { en: 'Campus & Studio', bn: 'ক্যাম্পাস ও স্টুডিও', ids: ['bus', 'covermaker', 'dnacard', 'funds'] },
    { en: 'Batch & System', bn: 'ব্যাচ ও সিস্টেম', ids: ['profile', 'teachers', 'community', 'gallery', 'settings'] }
  ];

  const ACAD_TABS = [
    { id: 'syllabus', en: 'Syllabus', bn: 'সিলেবাস' },
    { id: 'routine', en: 'Class routine', bn: 'ক্লাস রুটিন' },
    { id: 'calendar', en: 'Calendar', bn: 'ক্যালেন্ডার' },
    { id: 'exam', en: 'Exams & progress', bn: 'পরীক্ষা ও অগ্রগতি' },
    { id: 'planner', en: 'My planner', bn: 'আমার প্ল্যানার' },
    { id: 'gpa', en: 'GPA calculator', bn: 'GPA ক্যালকুলেটর' },
    { id: 'program', en: 'Program', bn: 'প্রোগ্রাম' }
  ];

  const SET_TABS = [
    { id: 'settings', en: 'Preferences', bn: 'পছন্দসমূহ' },
    { id: 'admin', en: 'Admin Panel', bn: 'অ্যাডমিন প্যানেল' }
  ];

  const SECTION_I18N = {
    syllabus: {
      en: ['OBE Syllabus', 'Select a semester to browse courses. Click any course for full details.'],
      bn: ['সিলেবাস', 'সেমিস্টার বেছে কোর্স তালিকা দেখুন। কোর্সে ক্লিক করলে বিস্তারিত খুলবে।']
    },
    routine: {
      en: ['Class Routine', '1st Year 2nd Semester weekly timetable with today highlighted.'],
      bn: ['ক্লাস রুটিন', '১ম বর্ষ ২য় সেমিস্টারের সাপ্তাহিক রুটিন। আজকের ক্লাস আলাদা করে দেখানো হয়।']
    },
    schedule: {
      en: ['Class Schedule', 'Live class countdown, today overview, and weekly timetable.'],
      bn: ['ক্লাস শিডিউল · Class Schedule', 'আজকের ক্লাস, পরীক্ষার কাউন্টডাউন এবং ১ম বর্ষ ২য় সেমিস্টারের সাপ্তাহিক সময়সূচি।']
    },
    bus: {
      en: ['SUST Bus Schedule', 'Student-only official bus trips, live next departure, and stop ETAs.'],
      bn: ['SUST Bus Schedule · বাস শিডিউল', 'ছাত্র/ছাত্রীদের অনুমোদিত সব বাস ট্রিপ, লাইভ পরবর্তী বাস ও এলাকা-ভিত্তিক রুট ফাইন্ডার।']
    },
    calendar: {
      en: ['Academic Calendar', 'Academic holidays & closures (Nov 2026 – Jun 2027). Fri & Sat are weekly holidays.'],
      bn: ['একাডেমিক ক্যালেন্ডার', 'নভেম্বর ২০২৬ থেকে জুন ২০২৭ পর্যন্ত ছুটি ও বন্ধের তালিকা। শুক্র ও শনিবার সাপ্তাহিক ছুটি।']
    },
    exam: {
      en: ['Exams & Progress', 'Practice mock tests, verify answers, and track weak topics locally.'],
      bn: ['পরীক্ষা দিন ও অগ্রগতি', 'প্রশ্নপত্র বা মক পরীক্ষা দিন, মডেল উত্তর মিলিয়ে নিজেই নম্বর দিন।']
    },
    community: {
      en: ['Community & Submissions', 'Official GEB & GENESIS 22 groups and direct note/feedback submission forms.'],
      bn: ['কমিউনিটি', 'GEB ও GENESIS 22-এর অফিশিয়াল Facebook গ্রুপ ও পেজ এবং সরাসরি নোট/মতামত পাঠানোর ফর্ম।']
    },
    board: {
      en: ['Notice Board', 'All departmental notices, class updates, exams, and lab deadlines.'],
      bn: ['নোটিস বোর্ড', 'ক্লাস, পরীক্ষা, ল্যাব ও ডেডলাইনের সব নোটিস এক জায়গায়।']
    },
    library: {
      en: ['Course Library', 'Lecture notes, slides, reference books, and PDFs organized by course.'],
      bn: ['লাইব্রেরি', '১ম বর্ষ ২য় সেমিস্টারের প্রতিটি কোর্সের লেকচার, বই ও নোট।']
    },
    teachers: {
      en: ['Faculty & Staff Directory', 'GEB department teachers, officers, and student advisors with one-tap contact.'],
      bn: ['শিক্ষকবৃন্দ', 'জেনেটিক ইঞ্জিনিয়ারিং ও বায়োটেকনোলজি বিভাগের শিক্ষক, কর্মকর্তা ও অ্যাডভাইজার।']
    },
    gpa: {
      en: ['GPA & CGPA Calculator', 'Enter course grades from the syllabus to calculate SGPA, CGPA, and target GPA.'],
      bn: ['GPA / CGPA ক্যালকুলেটর', 'সেমিস্টার বেছে প্রতিটি কোর্সের গ্রেড দিন। ক্রেডিট স্বয়ংক্রিয়ভাবে কারিকুলাম থেকে আসবে।']
    },
    program: {
      en: ['Program Overview', 'OBE curriculum vision, mission, credit breakdown, and learning outcomes.'],
      bn: ['প্রোগ্রাম পরিচিতি', 'OBE কারিকুলাম (2025-2026) অনুযায়ী ডিপার্টমেন্টের ভিশন, মিশন ও ক্রেডিট কাঠামো।']
    },
    planner: {
      en: ['My Study Planner', 'Focus Pomodoro timer, tasks, exam countdowns, and 75% attendance advisor.'],
      bn: ['আমার প্ল্যানার', 'ফোকাস টাইমার, অ্যাসাইনমেন্ট টাস্ক, উপস্থিতি ও পরীক্ষার কাউন্টডাউন এক জায়গায়।']
    },
    dnacard: {
      en: ['DNA Student ID Card', 'Customize and export high-resolution GENESIS 22 batch DNA cards.'],
      bn: ['DNA কার্ড · DNA Card', 'GENESIS 22 ব্যাচের কাস্টম স্টুডেন্ট DNA কার্ড তৈরি ও ডাউনলোড করুন।']
    },
    gallery: {
      en: ['Batch Gallery', 'Captured memories of GENESIS 22. Click any photo for full-screen view.'],
      bn: ['ব্যাচ গ্যালারি', 'আমাদের ব্যাচের মুহূর্ত। ছবিতে ক্লিক করলে বড় হয়ে খুলবে।']
    },
    profile: {
      en: ['Student Profile', 'GENESIS 22 · GEB 22nd Batch (SUST 36th · Session 2025–26)'],
      bn: ['স্টুডেন্ট প্রোফাইল', 'GENESIS 22 · GEB ২২তম ব্যাচ (SUST ৩৬তম · সেশন ২০২৫–২৬)']
    },
    admin: {
      en: ['Admin Panel', 'Manage routines, library PDFs, notices, bus alerts, gallery & batch funds.'],
      bn: ['অ্যাডমিন প্যানেল · Admin Panel', 'ইউজারনেম ও পাসওয়ার্ড দিয়ে লগইন করে ক্লাস রুটিন, নোট, স্লাইড, PDF ও নোটিস পরিচালনা করুন।']
    }
  };

  const VIEW_ASSETS = {
    schedule: { css: [], js: ['/routine.js', '/planner.js'], mount: '#scheduleMount' },
    'academic:syllabus': { css: [], js: [] },
    'academic:routine': { css: [], js: ['/routine.js'], mount: '#routineMount' },
    'academic:calendar': { css: [], js: [] },
    'academic:exam': { css: [], js: ['/exam.js'], mount: '#examMount' },
    'academic:planner': { css: [], js: ['/planner.js'], mount: '#plMount' },
    'academic:gpa': { css: [], js: [] },
    'academic:program': { css: [], js: [] },
    bus: { css: ['/bus.css'], js: ['/bus.js'], mount: '#busMount' },
    board: { css: [], js: ['/board.js'], mount: '#boardMount' },
    library: { css: [], js: ['/library.js'], mount: '#libMount' },
    covermaker: { css: ['/covermaker.css'], js: ['/covermaker.js'], mount: '#coverMount' },
    funds: { css: ['/funds.css'], js: ['/funds.js'], mount: '#fundsMount' },
    dnacard: { css: ['/dnacard.css'], js: ['/dnacard.js'], mount: '#dnaMount' },
    profile: { css: ['/profile.css'], js: ['/profile.js'], mount: '#profileMount' },
    teachers: { css: [], js: ['/teachers.js'], mount: '#tcMount' },
    community: { css: ['/social.css'], js: ['/connect.js'], mount: '#commMount' },
    'settings:admin': { css: [], js: ['/admin.js'], mount: '#adminMount' }
  };

  let lang = 'en';
  try { lang = JSON.parse(localStorage.getItem('geb_lang')) || 'en'; } catch (_) {}
  if (lang !== 'en' && lang !== 'bn') lang = 'en';

  let currentView = 'home';
  let currentAcad = 'syllabus';
  let currentSet = 'settings';
  let examStarted = false;
  let pushBusy = false;
  let authBusy = false;
  let unsubHubLive = null;

  const loadedCss = new Map();
  const loadedJs = new Map();
  const loadingViews = new Map();

  function loadCss(href) {
    if (loadedCss.has(href)) return loadedCss.get(href);
    const existing = document.querySelector(`link[rel="stylesheet"][href="${href}"]`);
    if (existing) {
      const p = Promise.resolve();
      loadedCss.set(href, p);
      return p;
    }
    const p = new Promise(resolve => {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = href;
      link.onload = () => resolve();
      link.onerror = () => resolve();
      document.head.appendChild(link);
    });
    loadedCss.set(href, p);
    return p;
  }

  function loadScript(src) {
    if (loadedJs.has(src)) return loadedJs.get(src);
    const existing = document.querySelector(`script[src="${src}"]`);
    if (existing) {
      const p = Promise.resolve();
      loadedJs.set(src, p);
      return p;
    }
    const p = new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = src;
      s.async = false;
      s.onload = () => resolve();
      s.onerror = () => reject(new Error('স্ক্রিপ্ট লোড হয়নি: ' + src));
      document.body.appendChild(s);
    });
    loadedJs.set(src, p);
    return p;
  }

  function getActiveAssetKey() {
    if (currentView === 'academic') return 'academic:' + currentAcad;
    if (currentView === 'settings') return 'settings:' + currentSet;
    return currentView;
  }

  async function ensureViewAssets(viewKey) {
    const spec = VIEW_ASSETS[viewKey];
    if (!spec) return;
    if (loadingViews.has(viewKey)) return loadingViews.get(viewKey);

    const task = (async () => {
      const needsJs = spec.js.filter(src => !loadedJs.has(src) && !document.querySelector(`script[src="${src}"]`));
      const mountEl = spec.mount ? $(spec.mount) : null;
      let showedSpinner = false;
      if (mountEl && needsJs.length && !mountEl.children.length) {
        showedSpinner = true;
        mountEl.innerHTML = `<div class="lazy-loading-card">
          <div class="lazy-skel-hd"><span class="lazy-dot"></span><span>${esc(lang === 'bn' ? 'মডিউল লোড হচ্ছে…' : 'Loading workspace module…')}</span></div>
          <div class="skel-bar w60"></div>
          <div class="skel-grid"><div class="skel-bar lg"></div><div class="skel-bar lg"></div><div class="skel-bar lg"></div></div>
        </div>`;
      }

      try {
        await Promise.all((spec.css || []).map(loadCss));
        const prevReadyLen = Array.isArray(window.GEBReady) ? window.GEBReady.length : 0;
        for (const src of (spec.js || [])) {
          await loadScript(src);
        }
        const D = window.GEB_D;
        if (D && Array.isArray(window.GEBReady)) {
          const fresh = window.GEBReady.slice(prevReadyLen);
          for (const fn of fresh) {
            try { await fn(D); } catch (err) { console.error('Lazy module init error:', err); }
          }
        }
        if (viewKey === 'academic:exam' && !examStarted && typeof window.startExam === 'function' && typeof window.__gebExamDeps === 'function') {
          examStarted = true;
          try { window.startExam(window.__gebExamDeps()); } catch (err) { console.error(err); }
        }
        if (currentView === 'academic') refreshAcadHub();
      } catch (err) {
        if (showedSpinner && mountEl) {
          mountEl.innerHTML = `<div class="empty-state"><b>${esc(lang === 'bn' ? 'লোড করতে সমস্যা হয়েছে' : 'Failed to load module')}</b><span>${esc(lang === 'bn' ? 'ইন্টারনেট সংযোগ পরীক্ষা করে আবার চেষ্টা করুন।' : 'Please check your connection and try again.')}</span></div>`;
        }
        console.error(err);
      } finally {
        loadingViews.delete(viewKey);
      }
    })();

    loadingViews.set(viewKey, task);
    return task;
  }

  function refreshAvatar() {
    const av = $('#avatarBtn');
    if (!av) return;
    const u = window.GEBAuth && typeof window.GEBAuth.getUser === 'function' ? window.GEBAuth.getUser() : null;
    if (u && u.photoURL) {
      av.innerHTML = `<img src="${esc(u.photoURL)}" width="40" height="40" alt="${esc(u.displayName || u.email || 'Profile')}" referrerpolicy="no-referrer">`;
      av.title = `${u.displayName || u.email} · সিঙ্ক চালু`;
    } else if (u && (u.displayName || u.email)) {
      const ch = (u.displayName || u.email).trim().slice(0, 1).toUpperCase();
      av.innerHTML = `<span class="av-init">${esc(ch)}</span>`;
      av.title = `${u.displayName || u.email} · সিঙ্ক চালু`;
    } else {
      av.innerHTML = '<picture><source srcset="/img/genesis22-avatar.webp" type="image/webp"><img src="/img/genesis22-avatar.jpg" width="40" height="40" alt="Profile" decoding="async"></picture>';
      av.title = lang === 'bn' ? 'সেটিংস ও ক্লাউড সিঙ্ক' : 'Settings & Cloud Sync';
    }
  }

  function initBrands() {
    const logo = $('#brandLogo');
    if (logo && !logo.querySelector('img')) {
      logo.innerHTML = '<picture><source srcset="/img/genesis22-avatar.webp" type="image/webp"><img src="/img/genesis22-avatar.jpg" width="46" height="46" alt="" decoding="async"></picture>';
    }
    const av = $('#avatarBtn');
    if (av && !av.dataset.bound) {
      av.dataset.bound = '1';
      av.addEventListener('click', () => { location.hash = '#profile'; });
    }
    refreshAvatar();
  }

  function formatSyncBadge() {
    const authApi = window.GEBAuth;
    if (!authApi || typeof authApi.getSyncState !== 'function') {
      return { text: lang === 'bn' ? 'Google সিঙ্ক চালু করুন' : 'Enable Google Sync', active: false };
    }
    const st = authApi.getSyncState();
    if (!st.signedIn) return { text: lang === 'bn' ? 'Google সিঙ্ক চালু করুন' : 'Enable Google Sync', active: false };
    if (st.status === 'syncing') return { text: lang === 'bn' ? 'ক্লাউড সিঙ্ক হচ্ছে…' : 'Syncing to Cloud…', active: true };
    if (st.status === 'synced') return { text: lang === 'bn' ? 'Firestore ক্লাউড সিঙ্ক চালু' : 'Firestore Sync Active', active: true };
    if (st.status === 'fallback') return { text: lang === 'bn' ? 'ক্লাউড ব্যাকআপ সিঙ্ক চালু' : 'Cloud Backup Active', active: true };
    return { text: lang === 'bn' ? 'Google সাইন-ইন সম্পন্ন' : 'Signed In with Google', active: true };
  }

  function renderStudentSyncCard() {
    const box = $('#stuSyncCard');
    if (!box) return;
    const authApi = window.GEBAuth;
    const u = authApi && typeof authApi.getUser === 'function' ? authApi.getUser() : null;
    const st = authApi && typeof authApi.getSyncState === 'function' ? authApi.getSyncState() : { signedIn: false, status: 'idle', lastSyncedAt: '' };
    const title = lang === 'bn' ? 'স্টুডেন্ট অ্যাকাউন্ট ও ক্লাউড সিঙ্ক' : 'Student Account & Cloud Sync';

    if (!u) {
      box.innerHTML = `<h3>${esc(title)}</h3>
        <p class="count" style="margin:0 0 12px">${esc(lang === 'bn'
          ? 'Google অ্যাকাউন্ট দিয়ে সাইন-ইন করলে প্ল্যানার টাস্ক, পরীক্ষার তারিখ, রুটিন নোট ও CGPA হিসাব যেকোনো ফোন বা পিসিতে স্বয়ংক্রিয়ভাবে সিঙ্ক থাকবে।'
          : 'Sign in with Google to automatically sync your planner tasks, exams, routine notes, and CGPA across all devices.')}</p>
        <div class="frow">
          <button type="button" class="btn pri sm" id="stuSignInBtn"${authBusy ? ' disabled' : ''}>${authBusy ? (lang === 'bn' ? 'সাইন-ইন হচ্ছে…' : 'Signing in…') : (lang === 'bn' ? 'Google দিয়ে সাইন-ইন করুন' : 'Sign in with Google')}</button>
        </div>`;
      return;
    }

    const statusLabel = st.status === 'syncing'
      ? (lang === 'bn' ? 'সিঙ্ক হচ্ছে…' : 'Syncing…')
      : st.status === 'synced'
      ? (lang === 'bn' ? 'Firestore ক্লাউড সিঙ্ক সক্রিয়' : 'Firestore Cloud Sync Active')
      : st.status === 'fallback'
      ? (lang === 'bn' ? 'সার্ভার ক্লাউড ব্যাকআপ সক্রিয়' : 'Server Cloud Backup Active')
      : st.status === 'error'
      ? (lang === 'bn' ? 'সিঙ্ক করতে সমস্যা হয়েছে' : 'Sync failed')
      : (lang === 'bn' ? 'সিঙ্কের জন্য প্রস্তুত' : 'Ready to sync');
    const lastStr = st.lastSyncedAt ? ` · ${lang === 'bn' ? 'সর্বশেষ' : 'Last'}: ${new Date(st.lastSyncedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}` : '';

    box.innerHTML = `<h3>${esc(title)}</h3>
      <div class="sync-user-row">
        ${u.photoURL ? `<img src="${esc(u.photoURL)}" width="40" height="40" alt="" referrerpolicy="no-referrer">` : `<span class="sync-av-ch">${esc((u.displayName || u.email || 'S').slice(0, 1).toUpperCase())}</span>`}
        <div>
          <b>${esc(u.displayName || 'GENESIS 22 Student')}</b>
          <small>${esc(u.email || '')}</small>
        </div>
      </div>
      <p class="sync-status-line${st.status === 'error' ? ' err' : ''}">${esc(statusLabel + lastStr)}</p>
      <div class="frow">
        <button type="button" class="btn pri sm" id="stuSyncNowBtn"${authBusy || st.status === 'syncing' ? ' disabled' : ''}>${lang === 'bn' ? 'এখনই সিঙ্ক করুন' : 'Sync Now'}</button>
        <button type="button" class="btn ghost sm" id="stuSignOutBtn"${authBusy ? ' disabled' : ''}>${lang === 'bn' ? 'সাইন-আউট' : 'Sign Out'}</button>
      </div>`;
  }

  async function renderPushCard() {
    const box = $('#pushPrefsCard');
    if (!box) return;
    const title = lang === 'bn' ? 'রিয়েল-টাইম পুশ নোটিফিকেশন' : 'Real-Time Push Notifications';
    const pushApi = window.__gebPush;
    if (!pushApi || !pushApi.isSupported()) {
      box.innerHTML = `<h3>${esc(title)}</h3>
        <p class="count" style="margin:0 0 12px">${esc(lang === 'bn' ? 'এই ব্রাউজার বা ইন-অ্যাপ ভিউ ওয়েব পুশ নোটিফিকেশন সমর্থন করে না।' : 'This browser does not support Web Push notifications.')}</p>`;
      return;
    }
    const st = await pushApi.getState();
    const permText = st.subscribed
      ? (lang === 'bn' ? 'চালু আছে — জরুরি নোটিস ও আপডেট সরাসরি ডিভাইসে আসবে' : 'Enabled — urgent notices and alerts arrive directly on this device')
      : st.permission === 'denied'
      ? (lang === 'bn' ? 'ব্রাউজার সেটিংস থেকে নোটিফিকেশন ব্লক করা আছে' : 'Notifications are blocked in your browser settings')
      : (lang === 'bn' ? 'বন্ধ আছে — চালু করলে নোটিস, CT পরীক্ষা ও বাস অ্যালার্ট পাবেন' : 'Off — enable to receive notices, exam reminders, and bus alerts');
    const topics = Array.isArray(st.topics) ? st.topics : ['notices', 'exams', 'bus'];

    box.innerHTML = `<h3>${esc(title)}</h3>
      <p class="count" style="margin:0 0 10px">${esc(permText)}</p>
      <div class="push-topics">
        <label class="chk"><input type="checkbox" data-push-topic="notices"${topics.includes('notices') ? ' checked' : ''}> <span>${lang === 'bn' ? 'জরুরি নোটিস ও ক্লাস আপডেট' : 'Urgent Notices & Class Updates'}</span></label>
        <label class="chk"><input type="checkbox" data-push-topic="exams"${topics.includes('exams') ? ' checked' : ''}> <span>${lang === 'bn' ? 'পরীক্ষা ও CT রিমাইন্ডার' : 'Exam & CT Reminders'}</span></label>
        <label class="chk"><input type="checkbox" data-push-topic="bus"${topics.includes('bus') ? ' checked' : ''}> <span>${lang === 'bn' ? 'SUST বাস স্পেশাল অ্যালার্ট' : 'SUST Bus Special Alerts'}</span></label>
      </div>
      <div class="frow">
        <button type="button" class="btn ${st.subscribed ? 'ghost' : 'pri'} sm" id="pushToggleBtn"${pushBusy ? ' disabled' : ''}>${pushBusy ? (lang === 'bn' ? 'অপেক্ষা করুন…' : 'Please wait…') : (st.subscribed ? (lang === 'bn' ? 'নোটিফিকেশন বন্ধ করুন' : 'Disable Notifications') : (lang === 'bn' ? 'পুশ নোটিফিকেশন চালু করুন' : 'Enable Push Notifications'))}</button>
        <button type="button" class="btn ghost sm" id="pushTestBtn"${pushBusy ? ' disabled' : ''}>${lang === 'bn' ? 'টেস্ট পুশ পাঠান' : 'Send Test Push'}</button>
      </div>`;
  }

  function renderOfflineModeCard() {
    const box = $('#offlineModeCard');
    if (!box) return;
    const stats = window.__gebPwa && typeof window.__gebPwa.getOfflineStats === 'function'
      ? window.__gebPwa.getOfflineStats()
      : { isOnline: typeof navigator === 'undefined' ? true : navigator.onLine, swActive: false, ready: false, lastCachedAt: '', pendingCount: 0 };
    const title = lang === 'bn' ? 'অফলাইন মোড ও অটো-সিঙ্ক' : 'Offline Mode & Auto-Sync';
    const statusTxt = !stats.isOnline
      ? (lang === 'bn' ? 'এখন অফলাইন মোডে চলছে — সব টুলস ও ক্যাশ ডেটা সক্রিয়' : 'Currently Offline — all cached tools and local data active')
      : stats.ready
      ? (lang === 'bn' ? 'অফলাইন মোড প্রস্তুত — নেট না থাকলেও সব সেকশন চলবে' : 'Offline Ready — all tools & data work without internet')
      : (lang === 'bn' ? 'অফলাইনে সব টুলস চালাতে একবার ক্যাশ সেভ করে নিন' : 'Save all tools & latest data once for full offline usage');
    const lastTxt = stats.lastCachedAt
      ? ` · ${lang === 'bn' ? 'সর্বশেষ সেভ' : 'Saved'}: ${new Date(stats.lastCachedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
      : '';
    const pendTxt = stats.pendingCount > 0
      ? (lang === 'bn' ? `অপেক্ষমান অফলাইন অ্যাডমিন আপডেট: ${bnNum(stats.pendingCount)}টি` : `Pending offline admin edits: ${stats.pendingCount}`)
      : '';

    box.innerHTML = `<h3>${esc(title)}</h3>
      <p class="count" style="margin:0 0 10px">${esc(statusTxt + lastTxt)}</p>
      ${pendTxt ? `<p class="sync-status-line" style="margin:0 0 10px">${esc(pendTxt)}</p>` : ''}
      <div class="frow">
        <button type="button" class="btn pri sm" id="offlineWarmBtn">${esc(lang === 'bn' ? 'সর্বশেষ ডেটা অফলাইনে সেভ করুন' : 'Save Latest Offline')}</button>
        ${stats.pendingCount > 0 && stats.isOnline ? `<button type="button" class="btn ghost sm" id="offlineFlushBtn">${esc(lang === 'bn' ? 'পেন্ডিং এডিট সিঙ্ক করুন' : 'Sync Pending Edits')}</button>` : ''}
      </div>`;
  }

  /* ---------- Unread Notice Tracking ---------- */
  function noticeKey(n) {
    if (!n) return '';
    if (n.id != null) return String(n.id);
    return String(n.date || '') + '|' + String(n.text || '').slice(0, 40);
  }

  function getSeenNoticeSet() {
    try {
      const arr = JSON.parse(localStorage.getItem(SEEN_NOTICES_KEY) || '[]');
      return new Set(Array.isArray(arr) ? arr.map(String) : []);
    } catch (_) {
      return new Set();
    }
  }

  function markAllNoticesRead() {
    const D = window.GEB_D || {};
    const notices = Array.isArray(D.notices) ? D.notices : [];
    const seen = getSeenNoticeSet();
    notices.forEach(n => {
      const k = noticeKey(n);
      if (k) seen.add(k);
    });
    try { localStorage.setItem(SEEN_NOTICES_KEY, JSON.stringify(Array.from(seen).slice(-120))); } catch (_) {}
    refreshBell();
    refreshTodayBento();
  }

  /* ---------- Live "Today at a Glance" Bento ---------- */
  function parseHmMins(str) {
    const m = String(str || '').match(/^(\d{1,2}):(\d{2})/);
    if (!m) return 0;
    let h = Number(m[1]);
    const min = Number(m[2]);
    if (h >= 1 && h <= 6) h += 12;
    return h * 60 + min;
  }

  function fmtDur(diffMins) {
    const d = Math.max(0, Math.round(diffMins));
    if (d < 60) return lang === 'bn' ? `${bnNum(d)} মি.` : `${d}m`;
    const h = Math.floor(d / 60), r = d % 60;
    return lang === 'bn'
      ? `${bnNum(h)} ঘণ্টা${r ? ' ' + bnNum(r) + ' মি.' : ''}`
      : `${h}h${r ? ' ' + r + 'm' : ''}`;
  }

  function computeLightBusInfo(nowMins, dayIdx) {
    if (typeof window.__gebBusNextInfo === 'function') {
      try {
        const info = window.__gebBusNextInfo();
        if (info) return info;
      } catch (_) {}
    }
    let stop = '';
    try { stop = localStorage.getItem(BUS_STOP_KEY) || ''; } catch (_) {}
    const waves = [
      { mins: 8 * 60 + 25, label: '8:25 AM', dir: 'to-campus' },
      { mins: 9 * 60 + 25, label: '9:25 AM', dir: 'to-campus' },
      { mins: 13 * 60 + 10, label: '1:10 PM', dir: 'from-campus' },
      { mins: 16 * 60 + 20, label: '4:20 PM', dir: 'from-campus' },
      { mins: 17 * 60 + 10, label: '5:10 PM', dir: 'from-campus', tag: 'Zindabazar' },
      { mins: 19 * 60 + 10, label: '7:10 PM', dir: 'from-campus' },
      { mins: 20 * 60 + 10, label: '8:10 PM', dir: 'from-campus', tag: 'Library' }
    ];
    const next = waves.find(w => w.mins >= nowMins - 2) || waves[0];
    const tomorrow = next.mins < nowMins - 2;
    return {
      stop,
      isWeekend: dayIdx === 5 || dayIdx === 6,
      timeLabel: next.label,
      dirLabel: next.dir === 'to-campus'
        ? (lang === 'bn' ? 'শহর → ক্যাম্পাস' : 'City → Campus')
        : (lang === 'bn' ? 'ক্যাম্পাস → শহর' : 'Campus → City'),
      diffMins: tomorrow ? (24 * 60 - nowMins + next.mins) : Math.max(0, next.mins - nowMins),
      tomorrow
    };
  }

  function refreshTodayBento() {
    const host = $('#homeTodayBento');
    if (!host) return;
    const D = window.GEB_D || {};
    const now = new Date();
    const nowMins = now.getHours() * 60 + now.getMinutes();
    const dayIdx = now.getDay();
    const todayIso = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    const calEv = window.GEBCal && typeof window.GEBCal.evOn === 'function' ? window.GEBCal.evOn(todayIso) : [];

    // 1. Class Card
    const slots = (D.routine && Array.isArray(D.routine.slots)) ? D.routine.slots : [];
    const todaySlots = slots
      .filter(s => Number(s[0]) === dayIdx)
      .map(s => ({ raw: s, sm: parseHmMins(s[1]), em: parseHmMins(s[2]) }))
      .sort((a, b) => a.sm - b.sm);

    let clsTag = lang === 'bn' ? 'শিডিউল' : 'SCHEDULE', clsTagCls = '';
    let clsVal = lang === 'bn' ? 'আজ কোনো ক্লাস নেই' : 'No classes today';
    let clsSub = lang === 'bn' ? 'সাপ্তাহিক রুটিন ও নোট দেখুন' : 'View full weekly routine & notes';

    if (calEv.length) {
      clsTag = lang === 'bn' ? 'ছুটি' : 'HOLIDAY';
      clsVal = calEv[0].t || clsVal;
      clsSub = lang === 'bn' ? 'একাডেমিক ক্যালেন্ডার অনুযায়ী আজ বন্ধ' : 'University closed per academic calendar';
    } else if (dayIdx === 5 || dayIdx === 6) {
      clsTag = lang === 'bn' ? 'সাপ্তাহিক ছুটি' : 'WEEKEND';
      clsVal = lang === 'bn' ? 'শুক্র-শনি সাপ্তাহিক ছুটি' : 'Weekend Break';
      clsSub = lang === 'bn' ? 'আগামী রবিবারের রুটিন দেখে নিন' : 'Check Sunday classes ahead';
    } else if (todaySlots.length) {
      const live = todaySlots.find(x => nowMins >= x.sm && nowMins < x.em);
      const next = todaySlots.find(x => x.sm > nowMins);
      if (live) {
        clsTag = lang === 'bn' ? 'চলমান' : 'LIVE';
        clsTagCls = ' live';
        clsVal = `${live.raw[3]} (${live.raw[4] === 'L' ? (lang === 'bn' ? 'ল্যাব' : 'Lab') : (lang === 'bn' ? 'থিওরি' : 'Theory')})`;
        clsSub = lang === 'bn'
          ? `চলছে ${bnNum(live.raw[1])}–${bnNum(live.raw[2])} · বাকি ${fmtDur(live.em - nowMins)}`
          : `Now ${live.raw[1]}–${live.raw[2]} · ${fmtDur(live.em - nowMins)} left`;
      } else if (next) {
        clsTag = lang === 'bn' ? `আর ${fmtDur(next.sm - nowMins)}` : `IN ${fmtDur(next.sm - nowMins)}`;
        clsVal = `${next.raw[3]} · ${lang === 'bn' ? bnNum(next.raw[1]) : next.raw[1]}`;
        clsSub = lang === 'bn'
          ? `আজ মোট ${bnNum(todaySlots.length)}টি ক্লাস নির্ধারিত`
          : `${todaySlots.length} class${todaySlots.length > 1 ? 'es' : ''} scheduled today`;
      } else {
        clsTag = lang === 'bn' ? 'সম্পন্ন' : 'DONE';
        clsVal = lang === 'bn' ? 'আজকের সব ক্লাস শেষ' : 'All classes finished today';
        clsSub = lang === 'bn'
          ? `আজ ${bnNum(todaySlots.length)}টি ক্লাস সম্পন্ন হয়েছে`
          : `Completed ${todaySlots.length} scheduled slot${todaySlots.length > 1 ? 's' : ''}`;
      }
    }

    // 2. Bus Card
    const bus = computeLightBusInfo(nowMins, dayIdx);
    const liveBusNotice = D.busNotice && D.busNotice.active ? D.busNotice : null;
    const busTag = liveBusNotice
      ? (lang === 'bn' ? 'স্পেশাল অ্যালার্ট' : 'ALERT')
      : bus.tomorrow
      ? (lang === 'bn' ? 'আগামীকাল' : 'TOMORROW')
      : (lang === 'bn' ? `আর ${fmtDur(bus.diffMins)}` : `IN ${fmtDur(bus.diffMins)}`);
    const busTagCls = liveBusNotice ? ' warn' : (!bus.tomorrow && bus.diffMins <= 20 ? ' live' : '');
    const busVal = liveBusNotice
      ? (liveBusNotice.bannerTitle || bus.timeLabel)
      : `${bus.timeLabel} · ${bus.dirLabel}`;
    const busSub = bus.stop
      ? (lang === 'bn' ? `স্টপেজ: ${bus.stop}` : `Stop: ${bus.stop}`)
      : (bus.isWeekend
        ? (lang === 'bn' ? 'সাপ্তাহিক ছুটিতে সীমিত বাস চলে' : 'Limited weekend schedule active')
        : (lang === 'bn' ? 'আপনার স্টপেজ সেভ করতে ট্যাপ করুন' : 'Tap to pin your bus stop ETA'));

    // 3. Planner & Exam Card
    let exTag = lang === 'bn' ? 'প্ল্যানার' : 'PLANNER', exTagCls = '';
    let exVal = lang === 'bn' ? 'কোনো আসন্ন পরীক্ষা নেই' : 'No upcoming exams';
    let exSub = lang === 'bn' ? 'টাস্ক, পরীক্ষা ও অ্যাটেনডেন্স ট্র্যাক করুন' : 'Track tasks, exams & 75% attendance';
    try {
      const pl = JSON.parse(localStorage.getItem('geb_planner_v1') || '{}');
      const exams = Array.isArray(pl.exams) ? pl.exams.filter(e => e.date >= todayIso).sort((a, b) => a.date.localeCompare(b.date)) : [];
      const pending = Array.isArray(pl.tasks) ? pl.tasks.filter(t => !t.done).length : 0;
      if (exams.length) {
        const diff = Math.round((new Date(exams[0].date + 'T00:00:00') - new Date(todayIso + 'T00:00:00')) / 86400000);
        exTag = diff === 0 ? (lang === 'bn' ? 'আজ!' : 'TODAY') : (lang === 'bn' ? `${bnNum(diff)} দিন` : `${diff}D LEFT`);
        if (diff <= 3) exTagCls = ' warn';
        exVal = exams[0].title;
        exSub = lang === 'bn'
          ? `${exams[0].course ? exams[0].course + ' · ' : ''}${pending ? bnNum(pending) + 'টি বাকি টাস্ক' : exams[0].date}`
          : `${exams[0].course ? exams[0].course + ' · ' : ''}${pending ? pending + ' pending task' + (pending > 1 ? 's' : '') : exams[0].date}`;
      } else if (pending) {
        exTag = lang === 'bn' ? `${bnNum(pending)}টি টাস্ক` : `${pending} TASKS`;
        exVal = lang === 'bn' ? `${bnNum(pending)}টি স্টাডি টাস্ক বাকি` : `${pending} study task${pending > 1 ? 's' : ''} pending`;
        exSub = lang === 'bn' ? 'ফোকাস টাইমার শুরু করতে প্ল্যানারে যান' : 'Open planner to start Focus Timer';
      }
    } catch (_) {}

    // 4. Notice Card
    const notices = Array.isArray(D.notices)
      ? D.notices.slice().sort((a, b) => (Number(b.pinned) - Number(a.pinned)) || String(b.date || '').localeCompare(String(a.date || '')))
      : [];
    const seen = getSeenNoticeSet();
    const unreadCnt = notices.filter(n => !seen.has(noticeKey(n))).length;
    const topNotice = notices[0] || null;
    const ntTag = unreadCnt > 0
      ? (lang === 'bn' ? `${bnNum(unreadCnt)}টি নতুন` : `${unreadCnt} UNREAD`)
      : (lang === 'bn' ? 'নোটিস বোর্ড' : 'UP TO DATE');
    const ntTagCls = unreadCnt > 0 ? ' warn' : '';
    const ntVal = topNotice ? (topNotice.title || topNotice.text) : (lang === 'bn' ? 'সব নোটিস পড়া হয়েছে' : 'No active notices');
    const ntSub = topNotice
      ? `${topNotice.date || ''} · ${topNotice.cat || (lang === 'bn' ? 'সাধারণ' : 'General')}`
      : (lang === 'bn' ? 'বিভাগীয় আপডেট এখানে দেখাবে' : 'Department announcements appear here');

    // 5. Batch Birthday Card (from cached directory, zero birth year)
    let bdayCardHtml = '';
    try {
      const dirRaw = localStorage.getItem('geb_dir_offline_cache_v1');
      if (dirRaw) {
        const parsed = JSON.parse(dirRaw);
        const list = Array.isArray(parsed?.list) ? parsed.list : [];
        const tMo = now.getMonth() + 1;
        const tDy = now.getDate();
        const tmrw = new Date(now.getTime() + 86400000);
        const nMo = tmrw.getMonth() + 1;
        const nDy = tmrw.getDate();
        const todayList = list.filter(p => Number(p?.identity?.dobMonth) === tMo && Number(p?.identity?.dobDay) === tDy);
        const tmrwList = list.filter(p => Number(p?.identity?.dobMonth) === nMo && Number(p?.identity?.dobDay) === nDy);
        if (todayList.length || tmrwList.length) {
          const isToday = todayList.length > 0;
          const picks = isToday ? todayList : tmrwList;
          const names = picks.slice(0, 2).map(p => p.displayName || 'Student').join(', ') + (picks.length > 2 ? ` +${picks.length - 2}` : '');
          const bTag = isToday
            ? (lang === 'bn' ? 'আজ!' : 'TODAY')
            : (lang === 'bn' ? 'আগামীকাল' : 'TOMORROW');
          const bK = lang === 'bn' ? 'ব্যাচের জন্মদিন' : 'Batch Birthday';
          const bSub = isToday
            ? (lang === 'bn' ? 'প্রোফাইল থেকে শুভেচ্ছা পাঠান' : 'Open Batch Directory to send wishes')
            : (lang === 'bn' ? 'আগামীকাল জন্মদিন · শুভেচ্ছার প্রস্তুতি নিন' : 'Celebrating tomorrow · Send wishes');
          bdayCardHtml = `<a class="bento-card" href="#profile" style="--b-accent:#E11D48">
            <div class="bento-top"><span class="bento-k">${esc(bK)}</span><span class="bento-tag${isToday ? ' live' : ''}">${esc(bTag)}</span></div>
            <div class="bento-v">${esc(names)}</div>
            <div class="bento-s">${esc(bSub)}</div>
          </a>`;
        }
      }
    } catch (_) {}

    host.innerHTML = `<h2 class="panel-h">${esc(lang === 'bn' ? 'আজকের একনজর' : 'Today at a glance')}</h2>
      <div class="bento-grid">
        <a class="bento-card" href="#schedule" style="--b-accent:var(--accent)">
          <div class="bento-top"><span class="bento-k">${esc(lang === 'bn' ? 'পরবর্তী ক্লাস' : 'Next Class')}</span><span class="bento-tag${clsTagCls}">${esc(clsTag)}</span></div>
          <div class="bento-v">${esc(clsVal)}</div>
          <div class="bento-s">${esc(clsSub)}</div>
        </a>
        <a class="bento-card" href="#bus" style="--b-accent:var(--cy)">
          <div class="bento-top"><span class="bento-k">${esc(lang === 'bn' ? 'পরবর্তী SUST বাস' : 'Next SUST Bus')}</span><span class="bento-tag${busTagCls}">${esc(busTag)}</span></div>
          <div class="bento-v">${esc(busVal)}</div>
          <div class="bento-s">${esc(busSub)}</div>
        </a>
        <a class="bento-card" href="#planner" style="--b-accent:var(--vi)">
          <div class="bento-top"><span class="bento-k">${esc(lang === 'bn' ? 'পরীক্ষা ও টাস্ক' : 'Exams & Tasks')}</span><span class="bento-tag${exTagCls}">${esc(exTag)}</span></div>
          <div class="bento-v">${esc(exVal)}</div>
          <div class="bento-s">${esc(exSub)}</div>
        </a>
        <a class="bento-card" href="#board" style="--b-accent:var(--signal)">
          <div class="bento-top"><span class="bento-k">${esc(lang === 'bn' ? 'সর্বশেষ নোটিস' : 'Latest Notice')}</span><span class="bento-tag${ntTagCls}">${esc(ntTag)}</span></div>
          <div class="bento-v">${esc(ntVal)}</div>
          <div class="bento-s">${esc(ntSub)}</div>
        </a>
        ${bdayCardHtml}
      </div>`;
  }

  /* ---------- Inline Document / PDF Viewer Modal ---------- */
  function toPreviewUrl(url) {
    const raw = String(url || '').trim();
    const gd = raw.match(/^https?:\/\/drive\.google\.com\/file\/d\/([^/]+)/i);
    if (gd) return `https://drive.google.com/file/d/${gd[1]}/preview`;
    return raw;
  }

  function isImageUrl(url) {
    const u = String(url || '').split('?')[0].toLowerCase();
    return /^data:image\//.test(url) || /\.(png|jpe?g|webp|gif|svg)$/.test(u);
  }

  function closeDocViewer() {
    const bd = $('#docViewerBackdrop');
    if (bd) bd.remove();
  }

  function openDocViewer(url, title, subtitle) {
    const rawUrl = String(url || '').trim();
    const cleanUrl = (/^\/(?!\/)/.test(rawUrl) || /^https?:\/\//i.test(rawUrl)) ? rawUrl : '';
    if (!cleanUrl) return;
    closeDocViewer();

    const bd = document.createElement('div');
    bd.id = 'docViewerBackdrop';
    bd.className = 'doc-backdrop';
    bd.setAttribute('role', 'dialog');
    bd.setAttribute('aria-modal', 'true');
    bd.setAttribute('aria-label', title || 'Document Viewer');

    const imgMode = isImageUrl(cleanUrl);
    const frameUrl = toPreviewUrl(cleanUrl);

    bd.innerHTML = `<div class="doc-modal">
      <div class="doc-hd">
        <div class="doc-title">
          <b>${esc(title || (lang === 'bn' ? 'ডকুমেন্ট ভিউয়ার' : 'Document Viewer'))}</b>
          ${subtitle ? `<small>${esc(subtitle)}</small>` : ''}
        </div>
        <div class="doc-acts">
          <a class="btn ghost sm" href="${esc(cleanUrl)}" target="_blank" rel="noopener">${esc(lang === 'bn' ? 'নতুন ট্যাবে খুলুন ↗' : 'Open New Tab ↗')}</a>
          <button type="button" class="btn pri sm" id="docViewerClose">${esc(lang === 'bn' ? 'বন্ধ করুন' : 'Close')}</button>
        </div>
      </div>
      <div class="doc-body">
        ${imgMode
          ? `<img class="doc-img" src="${esc(cleanUrl)}" alt="${esc(title || '')}">`
          : `<iframe class="doc-frame" src="${esc(frameUrl)}" title="${esc(title || 'Document Preview')}"></iframe>`}
      </div>
    </div>`;

    bd.addEventListener('click', e => {
      if (e.target === bd || e.target.closest('#docViewerClose')) closeDocViewer();
    });

    if (document.body) document.body.appendChild(bd);
    const cb = $('#docViewerClose');
    if (cb && cb.focus) cb.focus();
  }

  window.__gebOpenDocViewer = openDocViewer;
  window.__gebCloseDocViewer = closeDocViewer;

  function buildHomeView() {
    const main = $('#main');
    if (!main || $('#v-home')) return;

    const todayIso = new Date().toISOString().slice(0, 10);
    const evs = (window.GEBCal && window.GEBCal.events ? window.GEBCal.events : [])
      .filter(e => e.e >= todayIso)
      .slice(0, 5);

    const fmtDate = iso => {
      const d = new Date(iso + 'T00:00:00');
      return d.toLocaleDateString('en-US', { month: 'short', day: '2-digit' });
    };

    const qaItems = [
      { ix: '01', href: '#schedule', en: 'Class schedule', bn: 'ক্লাস শিডিউল', subEn: 'Weekly routine, live & next class', subBn: 'সাপ্তাহিক রুটিন ও পরবর্তী ক্লাস' },
      { ix: '02', href: '#library', en: 'Course library', bn: 'লাইব্রেরি', subEn: 'Lectures, slides, books & notes', subBn: 'কোর্স অনুযায়ী লেকচার, স্লাইড ও নোট' },
      { ix: '03', href: '#board', en: 'Notice board', bn: 'নোটিস বোর্ড', subEn: 'Departmental notices & deadlines', subBn: 'ক্লাস, পরীক্ষা ও ল্যাব নোটিস' },
      { ix: '04', href: '#syllabus', en: 'OBE Syllabus', bn: 'সিলেবাস', subEn: 'Courses, credits & details by semester', subBn: 'সেমিস্টার অনুযায়ী কোর্স তালিকা' },
      { ix: '05', href: '#teachers', en: 'Faculty directory', bn: 'শিক্ষকবৃন্দ', subEn: '24 teachers, officers & advisors', subBn: 'শিক্ষক, কর্মকর্তা ও অ্যাডভাইজার' },
      { ix: '06', href: '#covermaker', en: 'Cover Page Maker', bn: 'কভার পেজ মেকার', subEn: '10 A4 report & assignment templates', subBn: 'ল্যাব রিপোর্ট ও অ্যাসাইনমেন্ট কভার' },
      { ix: '07', href: '#funds', en: 'Batch Funds', bn: 'ব্যাচ ফান্ডস', subEn: 'Student deposits, expenses & bKash/Nagad QR', subBn: 'জমা, খরচ, ব্যালেন্স ও বিকাশ/নগদ QR' },
      { ix: '08', href: '#community', en: 'Community', bn: 'কমিউনিটি', subEn: 'Batch groups, note forms & updates', subBn: 'ব্যাচ গ্রুপ, নোট জমা ও ফর্ম' },
      { ix: '09', href: '#bus', en: 'SUST Bus Schedule', bn: 'SUST বাস শিডিউল', subEn: 'Live next bus, routes & 5:10 PM Zindabazar', subBn: 'লাইভ পরবর্তী বাস, রুট ও ৫:১০ জিন্দাবাজার ট্রিপ' },
      { ix: '10', href: '#profile', en: 'Student Profile', bn: 'স্টুডেন্ট প্রোফাইল', subEn: 'Batchmate directory, blood bank, tuition & skills', subBn: 'ব্যাচমেট ডিরেক্টরি, রক্তদান, টিউশন ও স্কিলস' }
    ];

    const dnaSvg = `<svg class="g-dna-bg" viewBox="0 0 120 180" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true">
      <path d="M24 10 C96 35, 96 65, 24 90 C96 115, 96 145, 24 170"/>
      <path d="M96 10 C24 35, 24 65, 96 90 C24 115, 24 145, 96 170"/>
      <line x1="38" y1="26" x2="82" y2="26"/>
      <line x1="48" y1="44" x2="72" y2="44"/>
      <line x1="48" y1="56" x2="72" y2="56"/>
      <line x1="38" y1="74" x2="82" y2="74"/>
      <line x1="38" y1="106" x2="82" y2="106"/>
      <line x1="48" y1="124" x2="72" y2="124"/>
      <line x1="48" y1="136" x2="72" y2="136"/>
      <line x1="38" y1="154" x2="82" y2="154"/>
    </svg>`;

    const vHome = document.createElement('div');
    vHome.id = 'v-home';
    vHome.innerHTML = `<div id="dash" class="dash">
      <section class="g-hero" aria-label="GENESIS 22">
        <div class="g-tx">
          ${dnaSvg}
          <div class="g-kick">SUST 36TH BATCH · GEB 22ND BATCH</div>
          <h1>GENESIS<span class="g-22">22</span></h1>
          <p class="g-b" data-i18n-key="heroDept">Department of Genetic Engineering &amp; Biotechnology</p>
          <p class="g-d" data-i18n-key="heroTag">From Discovery to Application: Pioneering the Next Bio-Revolution.</p>
          <div class="g-cta">
            <a class="go" href="#academic" data-i18n-key="cta1">Open academic tools</a>
            <a class="go sec" href="#schedule" data-i18n-key="ctaSched">Class schedule</a>
          </div>
        </div>
        <figure class="g-ph">
          <picture>
            <source srcset="/img/hero-banner.webp" type="image/webp">
            <img src="/assets/aistudio/WhatsApp_Image_2026-12-04_at_1.01.29_AM_ce3bf582.jpeg" alt="GENESIS 22, SUST 36th Batch &amp; GEB 22nd Batch in front of Academic Building-B" loading="eager" fetchpriority="high" decoding="async">
          </picture>
          <figcaption>GENESIS 22 · GEB 22nd Batch (SUST 36th Batch) · Academic Building-B</figcaption>
        </figure>
      </section>
      <section class="bento-sec" id="homeTodayBento" aria-label="Today at a glance"></section>
      <section class="g-qa" aria-label="Quick access">
        <h2 class="panel-h" data-i18n-key="qa">Workspace index</h2>
        <div class="qgrid2">
          ${qaItems.map(q => `<a class="qt" href="${q.href}">
            <span class="qt-ix">${q.ix}</span>
            <span class="qt-tx"><b data-en="${esc(q.en)}" data-bn="${esc(q.bn)}">${esc(lang === 'bn' ? q.bn : q.en)}</b><small data-en="${esc(q.subEn)}" data-bn="${esc(q.subBn)}">${esc(lang === 'bn' ? q.subBn : q.subEn)}</small></span>
            <span class="qt-ar" aria-hidden="true">→</span>
          </a>`).join('')}
        </div>
      </section>
      <aside class="g-ev" aria-label="Upcoming holidays">
        <h2 class="panel-h" data-i18n-key="hol">Academic calendar</h2>
        <ul class="evl">${evs.map(e => `<li><time datetime="${esc(e.s)}">${e.s === e.e ? fmtDate(e.s) : `${fmtDate(e.s)}–${fmtDate(e.e).split(' ')[1]}`}</time><div><b>${esc(e.t)}</b>${e.s !== e.e ? `<span>${fmtDate(e.s)} – ${fmtDate(e.e)}</span>` : ''}</div></li>`).join('')}</ul>
        <a class="vall" href="#calendar" data-i18n-key="fcal">Full calendar →</a>
      </aside>
    </div>`;

    main.insertBefore(vHome, main.firstChild);
    refreshTodayBento();

    // Build Academic Command Hub & subtabs bar
    const acadHub = document.createElement('section');
    acadHub.id = 'acadHub';
    acadHub.className = 'ac-hub';
    acadHub.setAttribute('aria-label', 'Academic Tools Overview');

    const acadBar = document.createElement('div');
    acadBar.id = 'acadTabs';
    acadBar.className = 'subtabs';
    acadBar.setAttribute('role', 'tablist');
    acadBar.innerHTML = ACAD_TABS.map(t => `<button type="button" role="tab" data-acad="${t.id}" aria-selected="${t.id === currentAcad}">${esc(lang === 'bn' ? t.bn : t.en)}</button>`).join('');
    const syl = $('#syllabus');
    if (syl) {
      main.insertBefore(acadHub, syl);
      main.insertBefore(acadBar, syl);
    }

    // Build Settings subtabs bar (Preferences | Admin Panel) right above #admin / #settings
    const setBar = document.createElement('div');
    setBar.id = 'setTabs';
    setBar.className = 'subtabs';
    setBar.setAttribute('role', 'tablist');
    setBar.innerHTML = SET_TABS.map(t => `<button type="button" role="tab" data-set="${t.id}" aria-selected="${t.id === currentSet}">${esc(lang === 'bn' ? t.bn : t.en)}</button>`).join('');
    const admSec = $('#admin');
    if (admSec) main.insertBefore(setBar, admSec);

    // Build Settings Preferences section
    if (!$('#settings')) {
      const sec = document.createElement('section');
      sec.className = 'blk';
      sec.id = 'settings';
      sec.innerHTML = `<div class="wrap"><div class="sh"><div><h2 data-set-i18n="title">সেটিংস · Settings</h2><p data-set-i18n="sub">থিম, ভাষা, Google ক্লাউড সিঙ্ক, পুশ নোটিফিকেশন এবং অ্যাডমিন প্যানেল এখান থেকে নিয়ন্ত্রণ করুন।</p></div></div>
        <div class="set-grid">
          <div class="panel">
            <h3 data-set-i18n="prefTitle">পছন্দসমূহ · Preferences</h3>
            <p class="count" data-set-i18n="prefSub" style="margin:0 0 12px">লাইট বা ডার্ক থিম এবং ইন্টারফেসের ভাষা পরিবর্তন করুন।</p>
            <div class="frow">
              <button type="button" class="btn ghost sm" id="setThemeBtn">থিম বদলান (Light / Dark)</button>
              <button type="button" class="btn ghost sm" id="setLangBtn">ভাষা বদলান (EN / বাংলা)</button>
            </div>
          </div>
          <div class="panel" id="stuSyncCard"></div>
          <div class="panel" id="pushPrefsCard"></div>
          <div class="panel" id="offlineModeCard"></div>
          <div class="panel">
            <h3 data-set-i18n="admTitle">অ্যাডমিন প্যানেল · Admin Panel</h3>
            <p class="count" data-set-i18n="admSub" style="margin:0 0 12px">অ্যাডমিন পাসওয়ার্ড দিয়ে লগইন করে ক্লাস রুটিন, লেকচার নোট, স্লাইড, বই, PDF, বাস ব্যানার ও পুশ নোটিস পরিচালনা করুন।</p>
            <div class="frow">
              <a class="btn pri sm" href="#admin" id="openAdminTab">অ্যাডমিন প্যানেল খুলুন →</a>
            </div>
          </div>
        </div></div>`;
      if (admSec) main.insertBefore(sec, admSec);
      else main.appendChild(sec);
    }

    // Build Mobile Bottom Navigation Bar inside #app
    const appEl = $('#app');
    if (appEl && !$('#mobileBnav')) {
      const bnav = document.createElement('nav');
      bnav.id = 'mobileBnav';
      bnav.className = 'bnav';
      bnav.setAttribute('aria-label', 'Mobile navigation');
      appEl.appendChild(bnav);
    }
    renderBottomNav();

    renderStudentSyncCard();
    void renderPushCard();
    renderOfflineModeCard();

    acadHub.addEventListener('click', e => {
      const card = e.target.closest('[data-acad-jump]');
      if (card) {
        currentAcad = card.dataset.acadJump;
        location.hash = '#' + currentAcad;
        return;
      }
      if (e.target.closest('[data-acad-search]')) {
        const pal = $('#openPal');
        if (pal) pal.click();
      }
    });
    acadBar.addEventListener('click', e => {
      const b = e.target.closest('[data-acad]');
      if (b) { currentAcad = b.dataset.acad; location.hash = '#' + currentAcad; }
    });
    setBar.addEventListener('click', e => {
      const b = e.target.closest('[data-set]');
      if (b) { currentSet = b.dataset.set; location.hash = '#' + currentSet; }
    });
  }

  function refreshAcadHub() {
    const hub = $('#acadHub');
    if (!hub) return;
    const fmtN = n => lang === 'bn' ? bnNum(n) : String(n);
    const D = window.GEB_D || {};
    const cur = D.curriculum || [];
    const sem12 = cur.find(s => s.y === 1 && s.s === 2) || cur[0];
    const semCr = sem12 ? sem12.courses.reduce((a, c) => a + (Number(c.cr) || 0), 0) : 0;
    const semCourses = sem12 ? sem12.courses.length : 0;

    let cgpaText = lang === 'bn' ? 'হিসাব শুরু করুন' : 'Start calculating';
    let cgpaSub = lang === 'bn' ? '০ / ১৬২ ক্রেডিট সম্পন্ন' : '0 / 162 credits completed';
    try {
      const saved = JSON.parse(localStorage.getItem('geb_saved') || '[]');
      if (Array.isArray(saved) && saved.length) {
        const tp = saved.reduce((a, x) => a + (Number(x.pts) || 0), 0);
        const tc = saved.reduce((a, x) => a + (Number(x.cr) || 0), 0);
        if (tc > 0) {
          cgpaText = (tp / tc).toFixed(2);
          cgpaSub = lang === 'bn' ? `${bnNum(tc)} / ১৬২ ক্রেডিট সম্পন্ন` : `${tc} / 162 credits completed`;
        }
      }
    } catch (_) {}

    let examText = lang === 'bn' ? 'কোনো পরীক্ষা নেই' : 'No upcoming exam';
    let taskSub = lang === 'bn' ? 'টাস্ক ও ফোকাস টাইমার' : 'Tasks & focus timer';
    try {
      const pl = JSON.parse(localStorage.getItem('geb_planner_v1') || '{}');
      const todayIso = new Date().toISOString().slice(0, 10);
      const exams = Array.isArray(pl.exams) ? pl.exams.filter(e => e.date >= todayIso).sort((a, b) => a.date.localeCompare(b.date)) : [];
      const tasks = Array.isArray(pl.tasks) ? pl.tasks.filter(t => !t.done) : [];
      if (exams.length) {
        const diff = Math.round((new Date(exams[0].date + 'T00:00:00') - new Date(todayIso + 'T00:00:00')) / 86400000);
        examText = diff === 0
          ? `${exams[0].title} · ${lang === 'bn' ? 'আজ' : 'Today'}`
          : `${exams[0].title} · ${lang === 'bn' ? bnNum(diff) + ' দিন' : diff + 'd'}`;
      }
      taskSub = tasks.length
        ? (lang === 'bn' ? `${bnNum(tasks.length)}টি বাকি টাস্ক` : `${tasks.length} pending task${tasks.length > 1 ? 's' : ''}`)
        : (lang === 'bn' ? 'সব টাস্ক সম্পন্ন' : 'All tasks completed');
    } catch (_) {}

    let wrongCount = 0, histCount = 0;
    try {
      if (window.GEBStore) {
        wrongCount = (window.GEBStore.wrong() || []).length;
        histCount = (window.GEBStore.hist() || []).length;
      }
    } catch (_) {}

    const activeLabel = ACAD_TABS.find(t => t.id === currentAcad);
    const syncInfo = formatSyncBadge();

    hub.innerHTML = `<div class="ac-hub-top">
      <div>
        <div class="ac-hub-k">ACADEMIC COMMAND HUB · GENESIS 22</div>
        <h2>${esc(lang === 'bn' ? 'একাডেমিক টুলস ওয়ার্কস্পেস' : 'Academic Tools Workspace')}</h2>
        <p>${esc(lang === 'bn' ? 'সিলেবাস, রুটিন, ক্যালেন্ডার, পরীক্ষা প্রস্তুতি, স্টাডি প্ল্যানার ও CGPA একসাথে।' : 'Syllabus, routine, calendar, exam prep, planner and CGPA in one place.')}</p>
      </div>
      <div class="ac-hub-acts">
        <a href="#settings" class="ac-hub-sync${syncInfo.active ? ' on' : ''}">${esc(syncInfo.text)}</a>
        <span class="ac-hub-cur">${esc(activeLabel ? (lang === 'bn' ? activeLabel.bn : activeLabel.en) : '')}</span>
        <button type="button" class="btn ghost sm" data-acad-search>${esc(lang === 'bn' ? 'কোর্স খুঁজুন (Ctrl+K)' : 'Find anything (Ctrl+K)')}</button>
      </div>
    </div>
    <div class="ac-hub-grid">
      <button type="button" class="ac-stat${currentAcad === 'syllabus' ? ' on' : ''}" data-acad-jump="syllabus">
        <span class="ac-stat-k">${esc(lang === 'bn' ? 'সক্রিয় সিলেবাস' : 'Active Syllabus')}</span>
        <b class="ac-stat-v">${esc(sem12 ? sem12.name : (lang === 'bn' ? '১ম বর্ষ ২য় সেমিস্টার' : '1st Year 2nd Semester'))}</b>
        <span class="ac-stat-s">${lang === 'bn' ? `${fmtN(semCourses)}টি কোর্স · ${fmtN(semCr)} ক্রেডিট` : `${semCourses} courses · ${semCr} credits`}</span>
      </button>
      <button type="button" class="ac-stat${currentAcad === 'gpa' ? ' on' : ''}" data-acad-jump="gpa">
        <span class="ac-stat-k">${esc(lang === 'bn' ? 'CGPA ও লক্ষ্য' : 'CGPA & Target')}</span>
        <b class="ac-stat-v">${esc(cgpaText)}</b>
        <span class="ac-stat-s">${esc(cgpaSub)}</span>
      </button>
      <button type="button" class="ac-stat${currentAcad === 'planner' ? ' on' : ''}" data-acad-jump="planner">
        <span class="ac-stat-k">${esc(lang === 'bn' ? 'প্ল্যানার ও পরীক্ষা' : 'Planner & Exams')}</span>
        <b class="ac-stat-v">${esc(examText)}</b>
        <span class="ac-stat-s">${esc(taskSub)}</span>
      </button>
      <button type="button" class="ac-stat${currentAcad === 'exam' ? ' on' : ''}" data-acad-jump="exam">
        <span class="ac-stat-k">${esc(lang === 'bn' ? 'পরীক্ষা ও ভুল খাতা' : 'Exams & Wrong Log')}</span>
        <b class="ac-stat-v">${lang === 'bn' ? `${fmtN(wrongCount)}টি ভুল প্রশ্ন` : `${wrongCount} wrong questions`}</b>
        <span class="ac-stat-s">${lang === 'bn' ? `${fmtN(histCount)}টি পরীক্ষা সম্পন্ন` : `${histCount} exams completed`}</span>
      </button>
    </div>`;
  }

  function renderNav() {
    const nav = $('#snav');
    if (!nav) return;
    nav.innerHTML = NAV_GROUPS.map(grp => `<div class="snav-grp">
      <div class="snav-lbl">${esc(lang === 'bn' ? grp.bn : grp.en)}</div>
      ${grp.ids.map(id => {
        const item = NAV.find(x => x.id === id);
        if (!item) return '';
        return `<a href="#${item.id}" class="${currentView === item.id ? 'on' : ''}">
          <svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[item.id]}</svg>
          <span>${esc(lang === 'bn' ? item.bn : item.en)}</span>
        </a>`;
      }).join('')}
    </div>`).join('');
  }

  function renderBottomNav() {
    const bnav = $('#mobileBnav');
    if (!bnav) return;
    const items = [
      { id: 'home', en: 'Home', bn: 'হোম' },
      { id: 'schedule', en: 'Schedule', bn: 'রুটিন' },
      { id: 'bus', en: 'Bus', bn: 'বাস' },
      { id: 'academic', en: 'Academic', bn: 'একাডেমিক' }
    ];
    bnav.innerHTML = items.map(it => `<a href="#${it.id}" class="${currentView === it.id ? 'on' : ''}">
      <svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[it.id]}</svg>
      <span>${esc(lang === 'bn' ? it.bn : it.en)}</span>
    </a>`).join('') + `<button type="button" id="bnavMoreBtn" aria-label="${esc(lang === 'bn' ? 'সব মেনু' : 'More menu')}">
      <svg viewBox="0 0 24 24" aria-hidden="true">${ICONS.more}</svg>
      <span>${esc(lang === 'bn' ? 'আরও' : 'More')}</span>
    </button>`;
  }

  function applySectionHeaders() {
    Object.keys(SECTION_I18N).forEach(id => {
      const sec = document.getElementById(id);
      if (!sec) return;
      const copy = SECTION_I18N[id][lang];
      if (!copy) return;
      const h2 = sec.querySelector('.sh h2');
      const p = sec.querySelector('.sh p');
      if (h2) h2.textContent = copy[0];
      if (p && copy[1]) p.textContent = copy[1];
    });

    const settingsTexts = {
      title: lang === 'bn' ? 'সেটিংস · Settings' : 'Settings · সেটিংস',
      sub: lang === 'bn' ? 'থিম, ভাষা, Google ক্লাউড সিঙ্ক, পুশ নোটিফিকেশন এবং অ্যাডমিন প্যানেল এখান থেকে নিয়ন্ত্রণ করুন।' : 'Control theme, language, Google cloud sync, push notifications, and admin tools.',
      prefTitle: lang === 'bn' ? 'পছন্দসমূহ · Preferences' : 'Preferences · পছন্দসমূহ',
      prefSub: lang === 'bn' ? 'লাইট বা ডার্ক থিম এবং ইন্টারফেসের ভাষা পরিবর্তন করুন।' : 'Switch between Light/Dark theme and English/Bengali interface.',
      admTitle: lang === 'bn' ? 'অ্যাডমিন প্যানেল · Admin Panel' : 'Admin Panel · অ্যাডমিন প্যানেল',
      admSub: lang === 'bn' ? 'অ্যাডমিন পাসওয়ার্ড দিয়ে লগইন করে ক্লাস রুটিন, লেকচার নোট, স্লাইড, বই, PDF, বাস ব্যানার ও পুশ নোটিস পরিচালনা করুন।' : 'Sign in as admin to manage class routine, notes, slides, books, PDFs, bus alerts, and notices.'
    };
    Object.keys(settingsTexts).forEach(k => {
      const el = $(`[data-set-i18n="${k}"]`);
      if (el) el.textContent = settingsTexts[k];
    });
    const setThemeBtn = $('#setThemeBtn');
    if (setThemeBtn) setThemeBtn.textContent = lang === 'bn' ? 'থিম বদলান (Light / Dark)' : 'Toggle Theme (Light / Dark)';
    const setLangBtn = $('#setLangBtn');
    if (setLangBtn) setLangBtn.textContent = lang === 'bn' ? 'ভাষা বদলান (EN / বাংলা)' : 'Switch Language (EN / বাংলা)';
    const openAdm = $('#openAdminTab');
    if (openAdm) openAdm.textContent = lang === 'bn' ? 'অ্যাডমিন প্যানেল খুলুন →' : 'Open Admin Panel →';

    const footText = document.querySelector('footer .wrap > span');
    if (footText) {
      footText.textContent = lang === 'bn'
        ? 'SUST ৩৬তম ব্যাচ · GEB ২২তম ব্যাচ, জেনেটিক ইঞ্জিনিয়ারিং ও বায়োটেকনোলজি বিভাগ। এটি শিক্ষার্থীদের তৈরি অনানুষ্ঠানিক সহায়িকা। চূড়ান্ত তথ্যের জন্য বিভাগের অফিসিয়াল নোটিস দেখুন।'
        : 'SUST 36th Batch · GEB 22nd Batch, Department of Genetic Engineering & Biotechnology. Student-built academic companion. Refer to official department notices for final updates.';
    }
  }

  function applyLang(l) {
    lang = l === 'bn' ? 'bn' : 'en';
    try { localStorage.setItem('geb_lang', JSON.stringify(lang)); } catch (_) {}
    if (document.documentElement) {
      try { document.documentElement.setAttribute('lang', lang); } catch (_) {}
    }
    $$('#langSw button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.l === lang)));
    renderNav();
    renderBottomNav();
    const s = $('.search span');
    if (s) s.textContent = lang === 'bn' ? 'কোর্স, শিক্ষক, বাস বা যেকোনো কিছু খুঁজুন…' : 'Search courses, teachers, bus stops, or tools…';
    $$('#acadTabs [data-acad]').forEach(b => {
      const t = ACAD_TABS.find(x => x.id === b.dataset.acad);
      if (t) b.textContent = lang === 'bn' ? t.bn : t.en;
    });
    $$('#setTabs [data-set]').forEach(b => {
      const t = SET_TABS.find(x => x.id === b.dataset.set);
      if (t) b.textContent = lang === 'bn' ? t.bn : t.en;
    });
    $$('#v-home [data-en]').forEach(el => { el.textContent = lang === 'bn' ? el.dataset.bn : el.dataset.en; });
    const map = {
      heroDept: lang === 'bn' ? 'জেনেটিক ইঞ্জিনিয়ারিং ও বায়োটেকনোলজি বিভাগ' : 'Department of Genetic Engineering & Biotechnology',
      heroTag: lang === 'bn' ? 'আবিষ্কার থেকে প্রয়োগে: পরবর্তী বায়ো-বিপ্লবের পথিকৃৎ GENESIS 22।' : 'From Discovery to Application: Pioneering the Next Bio-Revolution.',
      cta1: lang === 'bn' ? 'একাডেমিক টুলস খুলুন' : 'Open academic tools',
      ctaSched: lang === 'bn' ? 'ক্লাস শিডিউল' : 'Class schedule',
      qa: lang === 'bn' ? 'প্রয়োজনীয় বিভাগ' : 'Workspace index',
      hol: lang === 'bn' ? 'আসন্ন একাডেমিক ছুটি' : 'Academic calendar',
      fcal: lang === 'bn' ? 'পূর্ণ ক্যালেন্ডার →' : 'Full calendar →'
    };
    Object.keys(map).forEach(k => { const el = $(`[data-i18n-key="${k}"]`); if (el) el.textContent = map[k]; });
    applySectionHeaders();
    refreshTodayBento();
    refreshAcadHub();
    refreshBell();
    renderStudentSyncCard();
    void renderPushCard();
    renderOfflineModeCard();
    try { window.dispatchEvent(new CustomEvent('geb:lang-change', { detail: { lang } })); } catch (_) {}
  }

  function updateVisibility() {
    const vHome = $('#v-home');
    const acadHub = $('#acadHub');
    const acadBar = $('#acadTabs');
    const setBar = $('#setTabs');
    const notices = $('#notices');

    const acadIds = ACAD_TABS.map(t => t.id);
    const setIds = SET_TABS.map(t => t.id);
    const singleViews = ['schedule', 'bus', 'board', 'library', 'covermaker', 'funds', 'dnacard', 'profile', 'teachers', 'community', 'gallery'];

    if (vHome) vHome.hidden = currentView !== 'home';
    if (notices) notices.hidden = currentView !== 'home';
    if (acadHub) acadHub.hidden = currentView !== 'academic';
    if (acadBar) acadBar.hidden = currentView !== 'academic';
    if (setBar) setBar.hidden = currentView !== 'settings';

    acadIds.forEach(id => {
      const el = document.getElementById(id);
      if (el) el.hidden = !(currentView === 'academic' && currentAcad === id);
    });
    setIds.forEach(id => {
      const el = document.getElementById(id);
      if (el) el.hidden = !(currentView === 'settings' && currentSet === id);
    });
    singleViews.forEach(id => {
      const el = document.getElementById(id);
      if (el) el.hidden = currentView !== id;
    });

    $$('#acadTabs [role="tab"]').forEach(b => b.setAttribute('aria-selected', String(b.dataset.acad === currentAcad)));
    $$('#setTabs [role="tab"]').forEach(b => b.setAttribute('aria-selected', String(b.dataset.set === currentSet)));
    if (currentView === 'home') refreshTodayBento();
    if (currentView === 'academic') refreshAcadHub();
    if (currentView === 'settings' && currentSet === 'settings') {
      renderStudentSyncCard();
      void renderPushCard();
      renderOfflineModeCard();
    }
    renderNav();
    renderBottomNav();
  }

  function navigate(target) {
    const clean = String(target || 'home').replace(/^#/, '').split('?')[0] || 'home';
    if (clean === 'home') { currentView = 'home'; }
    else if (clean === 'academic') { currentView = 'academic'; }
    else if (ACAD_TABS.some(t => t.id === clean)) { currentView = 'academic'; currentAcad = clean; }
    else if (clean === 'settings') { currentView = 'settings'; currentSet = 'settings'; }
    else if (clean === 'admin') { currentView = 'settings'; currentSet = 'admin'; }
    else if (['schedule', 'bus', 'board', 'library', 'covermaker', 'funds', 'dnacard', 'profile', 'teachers', 'community', 'gallery'].includes(clean)) { currentView = clean; }
    else if (clean.startsWith('cm-')) { currentView = 'covermaker'; }
    else { currentView = 'home'; }

    updateVisibility();
    void ensureViewAssets(getActiveAssetKey());
    document.body.classList.remove('nav-open');
    window.scrollTo({ top: 0 });
  }

  function refreshBell() {
    const D = window.GEB_D || {};
    const notices = Array.isArray(D.notices) ? D.notices : [];
    const seen = getSeenNoticeSet();
    const unreadNotices = notices.filter(n => !seen.has(noticeKey(n)));
    const pop = $('#bellPop'), cnt = $('#bellN');
    if (cnt) {
      if (unreadNotices.length) {
        cnt.textContent = String(unreadNotices.length);
        cnt.hidden = false;
      } else {
        cnt.hidden = true;
      }
    }
    if (pop) {
      const headerHtml = `<div class="pop-hd"><h3>${esc(lang === 'bn' ? 'সাম্প্রতিক নোটিস' : 'Recent Notices')}</h3>${unreadNotices.length ? `<button type="button" class="pop-mark" id="bellMarkRead">${esc(lang === 'bn' ? 'সব পড়া হয়েছে' : 'Mark all read')}</button>` : ''}</div>`;
      const listHtml = notices.length
        ? notices.slice(0, 10).map(n => {
            const isUnread = !seen.has(noticeKey(n));
            return `<li class="${isUnread ? 'unread' : ''}"><b>${esc(n.date || '')} · ${esc(n.cat || (lang === 'bn' ? 'সাধারণ' : 'General'))}</b><span>${esc(n.text || '')}</span></li>`;
          }).join('')
        : `<li>${esc(lang === 'bn' ? 'নোটিস বোর্ডে শীঘ্রই নতুন নোটিস আপডেট দেওয়া হবে।' : 'New notices will appear here soon.')}</li>`;
      pop.innerHTML = `${headerHtml}<ul>${listHtml}</ul>`;
    }
  }

  function initBell() {
    refreshBell();
    const btn = $('#bellBtn'), pop = $('#bellPop');
    if (btn && pop) {
      btn.addEventListener('click', e => {
        e.stopPropagation();
        const open = pop.hidden;
        pop.hidden = !open;
        btn.setAttribute('aria-expanded', String(open));
      });
      pop.addEventListener('click', e => {
        if (e.target.closest('#bellMarkRead')) {
          e.stopPropagation();
          markAllNoticesRead();
        }
      });
      document.addEventListener('click', e => {
        if (!pop.hidden && !e.target.closest('.popwrap')) {
          pop.hidden = true;
          btn.setAttribute('aria-expanded', 'false');
        }
      });
    }
  }

  function initHubLiveSync() {
    if (unsubHubLive) return;
    if (!window.GEBAuth || typeof window.GEBAuth.subscribeHubSnapshot !== 'function') return;
    unsubHubLive = window.GEBAuth.subscribeHubSnapshot(snap => {
      if (!snap || !window.GEB_D) return;
      let changed = false;
      if (Array.isArray(snap.notices) && snap.notices.length && JSON.stringify(snap.notices) !== JSON.stringify(window.GEB_D.notices || [])) {
        window.GEB_D.notices = snap.notices;
        changed = true;
      }
      if (snap.routine && Array.isArray(snap.routine.slots) && JSON.stringify(snap.routine) !== JSON.stringify(window.GEB_D.routine || {})) {
        window.GEB_D.routine = snap.routine;
        changed = true;
      }
      if (snap.busNotice && typeof snap.busNotice === 'object') {
        window.GEB_D.busNotice = snap.busNotice;
        try { window.dispatchEvent(new CustomEvent('geb:bus-live-updated', { detail: snap.busNotice })); } catch (_) {}
        changed = true;
      }
      if (changed && window.GEBShell && typeof window.GEBShell.refreshData === 'function') {
        window.GEBShell.refreshData(window.GEB_D);
      }
    });
  }

  function bindGlobal() {
    const toast = m => (window.__gebToast ? window.__gebToast(m) : null);
    const menu = $('#menuBtn'), scrim = $('#sideScrim');
    if (menu) menu.addEventListener('click', () => document.body.classList.toggle('nav-open'));
    if (scrim) scrim.addEventListener('click', () => document.body.classList.remove('nav-open'));

    const ls = $('#langSw');
    if (ls) ls.addEventListener('click', e => { const b = e.target.closest('[data-l]'); if (b) applyLang(b.dataset.l); });

    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && $('#docViewerBackdrop')) {
        closeDocViewer();
      }
    });

    document.addEventListener('click', async e => {
      if (e.target.closest('#bnavMoreBtn')) {
        document.body.classList.toggle('nav-open');
        return;
      }
      if (e.target.id === 'setThemeBtn') { const tb = $('#themeBtn'); if (tb) tb.click(); }
      if (e.target.id === 'setLangBtn') { applyLang(lang === 'en' ? 'bn' : 'en'); }

      if (e.target.id === 'stuSignInBtn' && !authBusy) {
        if (!window.GEBAuth || typeof window.GEBAuth.signInWithGoogle !== 'function') {
          toast('Google Auth এখনো প্রস্তুত নয়');
          return;
        }
        authBusy = true; renderStudentSyncCard();
        try {
          const { token } = await window.GEBAuth.signInWithGoogle();
          await fetch('/api/auth/session', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token }
          }).catch(() => null);
          refreshAvatar();
          toast('Google সাইন-ইন ও ক্লাউড সিঙ্ক চালু হয়েছে');
        } catch (err) {
          const raw = String((err && (err.code || err.message)) || err || '');
          const host = (typeof location !== 'undefined' && location.hostname) ? location.hostname : '';
          toast(/unauthorized-domain/i.test(raw)
            ? `এই ডোমেইন (${host}) Firebase Authorized domains-এ যুক্ত নেই`
            : /popup-blocked/i.test(raw)
              ? 'ব্রাউজার পপআপ ব্লক করেছে — পপআপ অনুমতি দিন'
              : 'Google সাইন-ইন বাতিল হয়েছে');
        } finally {
          authBusy = false;
          renderStudentSyncCard();
          refreshAcadHub();
        }
      }

      if (e.target.id === 'stuSyncNowBtn' && !authBusy) {
        if (!window.GEBAuth || typeof window.GEBAuth.syncNow !== 'function') return;
        authBusy = true; renderStudentSyncCard();
        try {
          await window.GEBAuth.syncNow();
          toast('আপনার সব ডেটা ক্লাউডে সিঙ্ক হয়েছে');
        } catch (_) {
          toast('সিঙ্ক করতে সমস্যা হয়েছে');
        } finally {
          authBusy = false;
          renderStudentSyncCard();
        }
      }

      if (e.target.id === 'stuSignOutBtn' && !authBusy) {
        if (!window.GEBAuth || typeof window.GEBAuth.signOut !== 'function') return;
        authBusy = true; renderStudentSyncCard();
        try {
          await window.GEBAuth.signOut();
          refreshAvatar();
          toast('সাইন-আউট হয়েছে');
        } finally {
          authBusy = false;
          renderStudentSyncCard();
          refreshAcadHub();
        }
      }

      if (e.target.id === 'pushToggleBtn' && !pushBusy) {
        if (!window.__gebPush) return;
        pushBusy = true; void renderPushCard();
        try {
          const st = await window.__gebPush.getState();
          if (st.subscribed) {
            await window.__gebPush.unsubscribe();
            toast('পুশ নোটিফিকেশন বন্ধ করা হয়েছে');
          } else {
            const topics = $$('[data-push-topic]:checked').map(el => el.dataset.pushTopic);
            await window.__gebPush.subscribe(topics);
            toast('পুশ নোটিফিকেশন চালু হয়েছে');
          }
        } catch (err) {
          toast((err && err.message) || 'পুশ সেটিংস পরিবর্তন হয়নি');
        } finally {
          pushBusy = false;
          void renderPushCard();
        }
      }

      if (e.target.id === 'offlineWarmBtn') {
        if (window.__gebPwa && typeof window.__gebPwa.warmOfflineCache === 'function') {
          void window.__gebPwa.warmOfflineCache(false).then(() => renderOfflineModeCard());
        }
        return;
      }

      if (e.target.id === 'offlineFlushBtn') {
        if (window.__gebAdmin && typeof window.__gebAdmin.flushOfflineQueue === 'function') {
          void window.__gebAdmin.flushOfflineQueue().then(() => renderOfflineModeCard());
        } else {
          window.dispatchEvent(new CustomEvent('geb:online-reconnect'));
        }
        return;
      }

      if (e.target.id === 'pushTestBtn' && !pushBusy) {
        if (!window.__gebPush) return;
        pushBusy = true; void renderPushCard();
        try {
          await window.__gebPush.sendTest();
          toast('টেস্ট পুশ পাঠানো হয়েছে!');
        } catch (err) {
          toast((err && err.message) || 'টেস্ট পুশ পাঠানো যায়নি');
        } finally {
          pushBusy = false;
          void renderPushCard();
        }
      }
    });

    document.addEventListener('change', async e => {
      if (e.target && e.target.matches('[data-push-topic]')) {
        if (!window.__gebPush) return;
        const topics = $$('[data-push-topic]:checked').map(el => el.dataset.pushTopic);
        try {
          await window.__gebPush.setTopics(topics);
          toast('নোটিফিকেশন পছন্দ সেভ হয়েছে');
        } catch (_) {}
      }
    });

    window.addEventListener('hashchange', () => navigate(location.hash));
    ['geb:gpa-updated', 'geb:planner-updated', 'geb:exam-updated', 'geb:auth-sync', 'geb:auth-change', 'geb:dir-cache-updated', 'geb:profile-bridge', 'geb:bus-live-updated', 'geb:offline-queue-change', 'geb:online-reconnect'].forEach(evName => {
      window.addEventListener(evName, () => {
        if (evName === 'geb:auth-sync' || evName === 'geb:auth-change') {
          refreshAvatar();
          renderStudentSyncCard();
        }
        if (evName === 'geb:offline-queue-change' || evName === 'geb:online-reconnect') {
          renderOfflineModeCard();
        }
        if (currentView === 'home') refreshTodayBento();
        if (currentView === 'academic') refreshAcadHub();
      });
    });
    window.addEventListener('geb-pwa-change', () => {
      if (currentView === 'settings' && currentSet === 'settings') renderOfflineModeCard();
    });
    window.addEventListener('geb-push-change', () => {
      if (currentView === 'settings' && currentSet === 'settings') void renderPushCard();
    });
  }

  function persistOfflineSnapshot(d) {
    if (!d) return;
    try { localStorage.setItem('geb_offline_data_v1', JSON.stringify(d)); } catch (_) {}
    try {
      if (typeof navigator !== 'undefined' && navigator.serviceWorker && navigator.serviceWorker.controller) {
        navigator.serviceWorker.controller.postMessage({ type: 'geb:cache-data', data: d });
      }
    } catch (_) {}
  }

  window.GEBShell = {
    VIEW_ASSETS,
    ensureViewAssets,
    getLang() { return lang; },
    ready() {
      initBrands();
      buildHomeView();
      initBell();
      bindGlobal();
      applyLang(lang);
      refreshAcadHub();
      refreshTodayBento();
      initHubLiveSync();
      navigate(location.hash || '#home');
      if (typeof setInterval === 'function') {
        setInterval(() => {
          if (currentView === 'home') refreshTodayBento();
        }, 60000);
      }
    },
    refreshAcadHub,
    refreshTodayBento,
    refreshData(newD) {
      if (!newD) return;
      window.GEB_D = newD;
      persistOfflineSnapshot(newD);
      refreshBell();
      refreshAcadHub();
      refreshTodayBento();
      if (typeof window.__gebUpdateAppData === 'function') {
        try { window.__gebUpdateAppData(newD); } catch (e) { console.error(e); }
      }
      (window.GEBReady || []).forEach(f => {
        try { f(newD); } catch (e) { console.error(e); }
      });
    }
  };
})();
