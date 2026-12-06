import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import vm from 'node:vm';
import { createApp } from './server.ts';

const ROOT = process.cwd();
const PUBLIC_DIR = path.join(ROOT, 'public');

function createMockDomEnv(initialHash = '#home') {
  const lsStore = new Map<string, string>();
  const ssStore = new Map<string, string>();
  const listeners = new Map<string, Array<(e: any) => void>>();

  class MockElement {
    tagName: string;
    id = '';
    className = '';
    dataset: Record<string, string> = {};
    attributes: Record<string, string> = {};
    children: MockElement[] = [];
    parentNode: MockElement | null = null;
    hidden = false;
    disabled = false;
    checked = false;
    value = '';
    style: Record<string, string> = {};
    title = '';
    private _innerHTML = '';
    private _textContent = '';

    private _listeners = new Map<string, Array<(e: any) => void>>();

    constructor(tag: string) {
      this.tagName = tag.toUpperCase();
    }

    get innerHTML() {
      return this._innerHTML;
    }
    set innerHTML(val: string) {
      this._innerHTML = String(val ?? '');
      // Register synthetic elements with explicit IDs from HTML string so querySelector finds them cleanly
      const idMatches = this._innerHTML.matchAll(/id=["']([^"']+)["']/g);
      for (const m of idMatches) {
        if (!byId.has(m[1])) {
          const child = new MockElement('div');
          child.id = m[1];
          child.parentNode = this;
          this.children.push(child);
          byId.set(m[1], child);
        }
      }
    }

    get textContent() {
      return this._textContent || this._innerHTML.replace(/<[^>]+>/g, ' ');
    }
    set textContent(val: string) {
      this._textContent = String(val ?? '');
      this._innerHTML = '';
    }

    setAttribute(k: string, v: string) {
      this.attributes[k] = String(v);
      if (k.startsWith('data-')) {
        const camel = k.slice(5).replace(/-([a-z])/g, (_, c) => c.toUpperCase());
        this.dataset[camel] = String(v);
      }
      if (k === 'id') {
        this.id = String(v);
        byId.set(this.id, this);
      }
    }
    getAttribute(k: string) {
      return this.attributes[k] ?? null;
    }
    addEventListener(ev: string, fn: (e: any) => void) {
      if (!this._listeners.has(ev)) this._listeners.set(ev, []);
      this._listeners.get(ev)!.push(fn);
    }
    click() {
      const ev = { target: this, currentTarget: this, preventDefault: () => {}, stopPropagation: () => {} };
      let cur: MockElement | null = this;
      while (cur) {
        ev.currentTarget = cur;
        const fns = cur._listeners.get('click') || [];
        for (const fn of fns) fn(ev);
        cur = cur.parentNode;
      }
    }
    removeAttribute() {}
    matches(sel: string) {
      if (sel.startsWith('#')) return this.id === sel.slice(1);
      const attrEq = sel.match(/^\[([^\]=]+)=["']([^"']+)["']\]$/);
      if (attrEq) return this.attributes[attrEq[1]] === attrEq[2];
      const attrOnly = sel.match(/^\[([^\]]+)\]$/);
      if (attrOnly) return Object.prototype.hasOwnProperty.call(this.attributes, attrOnly[1]);
      return false;
    }
    closest(sel: string): MockElement | null {
      let cur: MockElement | null = this;
      while (cur) {
        if (cur.matches(sel)) return cur;
        cur = cur.parentNode;
      }
      return null;
    }
    querySelector(sel: string): MockElement | null {
      if (sel.startsWith('#')) return byId.get(sel.slice(1)) || null;
      const attrEq = sel.match(/^\[([^\]=]+)=["']([^"']+)["']\]$/);
      if (attrEq && (this._innerHTML.includes(`${attrEq[1]}="${attrEq[2]}"`) || this._innerHTML.includes(`${attrEq[1]}='${attrEq[2]}'`))) {
        const el = new MockElement('button');
        el.parentNode = this;
        el.setAttribute(attrEq[1], attrEq[2]);
        return el;
      }
      const attrOnly = sel.match(/^\[([^\]]+)\]$/);
      if (attrOnly && this._innerHTML.includes(attrOnly[1])) {
        const el = new MockElement('button');
        el.parentNode = this;
        el.setAttribute(attrOnly[1], '');
        return el;
      }
      return null;
    }
    querySelectorAll(): MockElement[] {
      return [];
    }
    appendChild(el: MockElement) {
      el.parentNode = this;
      this.children.push(el);
      if (el.id) byId.set(el.id, el);
      return el;
    }
    insertBefore(el: MockElement, ref: MockElement | null) {
      el.parentNode = this;
      const idx = ref ? this.children.indexOf(ref) : -1;
      if (idx >= 0) this.children.splice(idx, 0, el);
      else this.children.push(el);
      if (el.id) byId.set(el.id, el);
      return el;
    }
    remove() {}
    classList = {
      add: () => {},
      remove: () => {},
      toggle: () => {},
      contains: () => false,
    };
  }

  const byId = new Map<string, MockElement>();
  const ensureId = (id: string, tag = 'div') => {
    if (!byId.has(id)) {
      const el = new MockElement(tag);
      el.id = id;
      byId.set(id, el);
    }
    return byId.get(id)!;
  };

  for (const id of [
    'app', 'main', 'side', 'sideScrim', 'menuBtn', 'openPal', 'brandLogo', 'avatarBtn', 'snav',
    'langSw', 'bellBtn', 'bellPop', 'bellN', 'themeBtn', 'themeIco', 'offBadge', 'installSlot',
    'syllabus', 'routine', 'schedule', 'bus', 'calendar', 'exam', 'community', 'board',
    'library', 'teachers', 'gpa', 'program', 'planner', 'covermaker', 'funds', 'dnacard',
    'gallery', 'profile', 'admin', 'scheduleMount', 'routineMount', 'todayStrip', 'plMount', 'busMount',
    'boardMount', 'libMount', 'tcMount', 'commMount', 'coverMount', 'fundsMount', 'dnaMount',
    'profileMount', 'adminMount', 'examMount', 'toast',
  ]) {
    ensureId(id);
  }

  const dispatchedEvents: string[] = [];

  const documentObj = {
    head: ensureId('__head', 'head'),
    body: ensureId('__body', 'body'),
    documentElement: ensureId('__html', 'html'),
    createElement: (tag: string) => new MockElement(tag),
    getElementById: (id: string) => byId.get(id) || null,
    querySelector: (sel: string) => {
      if (sel.startsWith('#')) return byId.get(sel.slice(1)) || null;
      return null;
    },
    querySelectorAll: () => [],
    addEventListener: () => {},
  };

  const windowObj: any = {
    document: documentObj,
    location: { hash: initialHash, protocol: 'https:', hostname: 'localhost', origin: 'https://localhost' },
    localStorage: {
      getItem: (k: string) => (lsStore.has(k) ? lsStore.get(k)! : null),
      setItem: (k: string, v: string) => { lsStore.set(k, String(v)); },
      removeItem: (k: string) => { lsStore.delete(k); },
    },
    sessionStorage: {
      getItem: (k: string) => (ssStore.has(k) ? ssStore.get(k)! : null),
      setItem: (k: string, v: string) => { ssStore.set(k, String(v)); },
      removeItem: (k: string) => { ssStore.delete(k); },
    },
    addEventListener: (ev: string, fn: (e: any) => void) => {
      if (!listeners.has(ev)) listeners.set(ev, []);
      listeners.get(ev)!.push(fn);
    },
    dispatchEvent: (ev: any) => {
      const name = typeof ev === 'string' ? ev : ev?.type;
      if (name) dispatchedEvents.push(name);
      const fns = listeners.get(name) || [];
      fns.forEach((fn) => fn(ev));
      return true;
    },
    CustomEvent: class CustomEvent {
      type: string;
      detail: any;
      constructor(type: string, init?: { detail?: any }) {
        this.type = type;
        this.detail = init?.detail;
      }
    },
    scrollTo: () => {},
    matchMedia: () => ({ matches: false }),
    navigator: { onLine: true, userAgent: 'node-test' },
    GEBReady: [],
    GEB_D: null,
    setTimeout,
    clearTimeout,
    setInterval: () => 0,
    clearInterval: () => {},
    fetch: async () => ({ ok: false, json: async () => ({}) }),
    console,
    Date,
    Math,
    JSON,
    Array,
    Object,
    String,
    Number,
    Boolean,
    Promise,
    Map,
    Set,
    Error,
  };
  windowObj.window = windowObj;
  windowObj.self = windowObj;

  return {
    ctx: vm.createContext(windowObj),
    windowObj,
    byId,
    lsStore,
    dispatchedEvents,
  };
}

test('bundle optimization removes unused legacy scripts and defers heavy modules in index.html', () => {
  for (const deadFile of [
    'bio-core.js', 'bio-data.js', 'bio-glossary.js', 'bio-lab.js',
    'bio-seq.js', 'biotools.js', 'biotools.css', 'vlab.js',
  ]) {
    assert.equal(fs.existsSync(path.join(PUBLIC_DIR, deadFile)), false, `${deadFile} should be deleted`);
  }

  const indexHtml = fs.readFileSync(path.join(PUBLIC_DIR, 'index.html'), 'utf8');
  for (const lazyScript of [
    '/covermaker.js', '/funds.js', '/dnacard.js', '/bus.js', '/admin.js',
    '/exam.js', '/planner.js', '/routine.js', '/board.js', '/library.js', '/teachers.js', '/connect.js',
  ]) {
    assert.equal(indexHtml.includes(`<script src="${lazyScript}"`), false, `${lazyScript} must be lazy-loaded, not eager`);
  }

  for (const lazyCss of ['/covermaker.css', '/funds.css', '/dnacard.css', '/bus.css', '/social.css']) {
    assert.equal(indexHtml.includes(`href="${lazyCss}"`), false, `${lazyCss} must be lazy-loaded`);
  }

  for (const coreScript of ['/shell.js', '/store.js', '/pwa.js', '/social-core.js', '/app.js', '/campus.js', '/firebase-auth.js']) {
    assert.equal(indexHtml.includes(`<script src="${coreScript}"`), true, `${coreScript} should remain eager`);
  }
});

test('shell.js initializes home/academic/settings UI cleanly, renders Today Batch Birthday from cache without birth year, and provides lazy loader manifest', () => {
  const data = JSON.parse(fs.readFileSync(path.join(PUBLIC_DIR, 'data.json'), 'utf8'));
  const env = createMockDomEnv('#home');
  env.windowObj.GEB_D = data;

  const now = new Date();
  env.windowObj.localStorage.setItem('geb_dir_offline_cache_v1', JSON.stringify({
    ts: now.toISOString(),
    list: [{
      uid: 'stu_bday',
      displayName: 'Ankur Hasan',
      identity: { dobMonth: now.getMonth() + 1, dobDay: now.getDate(), dobMonthDay: 'Today', dob: '2006-05-12' },
    }],
  }));

  const shellSrc = fs.readFileSync(path.join(PUBLIC_DIR, 'shell.js'), 'utf8');
  vm.runInContext(shellSrc, env.ctx);
  env.windowObj.GEBShell.ready();

  const homeHtml = env.byId.get('v-home')?.innerHTML || '';
  const bentoHtml = env.byId.get('homeTodayBento')?.innerHTML || '';
  assert.ok(homeHtml.includes('GENESIS'), 'Home dashboard should render');
  assert.match(bentoHtml, /Ankur Hasan/, 'Home Today Bento should surface cached birthday student');
  assert.match(bentoHtml, /href="#profile"/, 'Birthday bento card should link to #profile');
  assert.equal(bentoHtml.includes('2006-05-12'), false, 'Home Today Bento must never expose birth year');
  assert.ok(env.byId.get('acadHub')?.innerHTML.includes('ACADEMIC COMMAND HUB'), 'Academic hub should render');
  assert.ok(env.byId.get('stuSyncCard'), 'Student Google Sync card should exist in Settings');
  assert.ok(env.byId.get('pushPrefsCard'), 'Web Push preferences card should exist in Settings');

  const manifest = JSON.parse(JSON.stringify(env.windowObj.GEBShell.VIEW_ASSETS));
  assert.deepEqual(manifest.covermaker.js, ['/covermaker.js']);
  assert.deepEqual(manifest.funds.js, ['/funds.js']);
  assert.deepEqual(manifest.dnacard.js, ['/dnacard.js']);
  assert.deepEqual(manifest.bus.js, ['/bus.js']);
  assert.deepEqual(manifest.profile.js, ['/profile.js']);
  assert.deepEqual(manifest['settings:admin'].js, ['/admin.js']);
});

test('profile.js enforces Google sign-in privacy gate, 60s Quick-Start, and cross-app profile bridge lifecycle', async () => {
  const data = JSON.parse(fs.readFileSync(path.join(PUBLIC_DIR, 'data.json'), 'utf8'));
  const env = createMockDomEnv('#profile');
  env.windowObj.GEB_D = data;

  let currentUser: any = null;
  let savedPayload: any = null;
  env.windowObj.GEBAuth = {
    getUser: () => currentUser,
    loadOwnProfile: async () => null,
    saveStudentProfile: async (p: any) => { savedPayload = p; return { ok: true, publicSectorsCount: 6 }; },
    listBatchProfiles: async () => [],
  };

  const profileSrc = fs.readFileSync(path.join(PUBLIC_DIR, 'profile.js'), 'utf8');
  vm.runInContext(profileSrc, env.ctx);
  assert.equal(env.windowObj.GEBReady.length, 1);

  // Unauthenticated: strictly blocked by redesigned architectural Google Sign-In gate
  env.windowObj.GEBReady[0](data);
  const gateHtml = env.byId.get('profileMount')?.innerHTML || '';
  assert.match(gateHtml, /prfGateSignIn/);
  assert.match(gateHtml, /GEB 22nd Student Profile/);
  assert.match(gateHtml, /@sust\.edu \/ @student\.sust\.edu/);
  assert.equal(gateHtml.includes('prf-gate-rules'), false, 'Legacy 3-box clutter must be removed');
  assert.equal(gateHtml.includes('prfSaveBtn'), false, 'Unauthenticated user must not see editor');

  // Signed in: auto-fills Google identity, shows 60-Second Quick-Start, and populates cross-app bridge
  currentUser = {
    uid: 'stu_123',
    email: 'student@student.sust.edu',
    displayName: 'Tariqul Islam',
    photoURL: 'https://example.com/photo.jpg',
  };
  env.windowObj.dispatchEvent(new env.windowObj.CustomEvent('geb:auth-change', { detail: { user: currentUser } }));
  await new Promise(r => setTimeout(r, 15));

  const authedHtml = env.byId.get('profileMount')?.innerHTML || '';
  assert.match(authedHtml, /Tariqul Islam/);
  assert.match(authedHtml, /Verified SUSTian/);
  assert.match(authedHtml, /prfQuickStartBox/, '60-Second Quick-Start card should appear when essentials are missing');
  assert.match(authedHtml, /prfQuickSaveBtn/);
  assert.match(authedHtml, /prfSaveBtn/);
  assert.match(authedHtml, /prfPreviewBtn/);
  assert.equal(authedHtml.includes('prfDnaBtn'), false, 'Duplicate DNA ID Card button must be removed from profile');
  assert.match(authedHtml, /data-vis-sec="identity"/);
  assert.match(authedHtml, /data-fvis-sec="identity"/);
  assert.match(authedHtml, /data-privacy-preset="campus_safe"/);
  assert.match(authedHtml, /data-privacy-preset="emergency_hero"/);
  assert.equal(authedHtml.includes('In Future Try Korbo'), false, 'Outdated growth label must not render');
  assert.equal(profileSrc.includes("const GROWTH_TIERS_SW = ['Will Try in Future'"), true, 'Software tiers must use Will Try in Future');
  assert.equal(profileSrc.includes("const GROWTH_TIERS_TALENT = ['Will Try in Future'"), true, 'Talent tiers must use Will Try in Future');
  assert.equal(profileSrc.includes('Supportive Friend'), true, 'Batch Role must include Supportive Friend');
  assert.equal(/const SUST_CLUBS = \[[^\]]*(Swapnotthan|Dhruvo|Aaj Mukto Moncho)/.test(profileSrc), false, 'Removed non-SUST club names must not appear in SUST_CLUBS');
  assert.equal(profileSrc.includes('Nongor') && profileSrc.includes('SVS') && profileSrc.includes('SUST Research Club'), true, 'Authentic SUST clubs must be present');
  assert.equal(profileSrc.includes('provideNid') && profileSrc.includes('willingToDonateBlood') && profileSrc.includes('interestedInSports') && profileSrc.includes('interestedInJersey') && profileSrc.includes('viaDhakaDistrict'), true, 'Conditional profile controls must be wired');

  // Complete 60s Quick-Start -> updates saved profile & geb_profile_bridge_v1 and hides Quick-Start
  (env.byId.get('prfQsReg') as any).value = '202551211077';
  (env.byId.get('prfQsBlood') as any).value = 'AB+';
  (env.byId.get('prfQsArea') as any).value = 'Modina Market';
  env.byId.get('profileMount')?.querySelector('#prfQuickSaveBtn')?.click();
  await new Promise(r => setTimeout(r, 15));

  assert.equal(savedPayload?.identity?.regNumber, '202551211077');
  assert.equal(savedPayload?.identity?.bloodGroup, 'AB+');
  assert.equal((env.byId.get('profileMount')?.innerHTML || '').includes('prfQuickStartBox'), false, 'Quick-Start should dismiss after save');
  const bridge = JSON.parse(env.windowObj.localStorage.getItem('geb_profile_bridge_v1') || '{}');
  assert.equal(bridge.fullName, 'Tariqul Islam');
  assert.equal(bridge.regNumber, '202551211077');
  assert.equal(bridge.bloodGroup, 'AB+');
  assert.equal(bridge.sylhetArea, 'Modina Market');

  // Privacy preset & sticky save bar
  const presetBtn = env.byId.get('profileMount')?.querySelector('[data-privacy-preset="campus_safe"]');
  assert.ok(presetBtn, 'Campus Safe privacy preset button must exist');
  presetBtn.click();
  assert.match(env.byId.get('profileMount')?.innerHTML || '', /prfFloatSaveBtn/);

  // Sign-out clears local directory cache and profile bridge cleanly
  currentUser = null;
  env.windowObj.dispatchEvent(new env.windowObj.CustomEvent('geb:auth-change', { detail: { user: null } }));
  assert.equal(env.windowObj.localStorage.getItem('geb_profile_bridge_v1'), null, 'Sign-out must clear profile bridge');
  assert.equal(env.windowObj.localStorage.getItem('geb_dir_offline_cache_v1'), null, 'Sign-out must clear directory cache');

  // Verify Cover Maker & DNA Card bundle sources consume geb_profile_bridge_v1 cleanly
  const cmTs = fs.readFileSync(path.join(ROOT, 'src', 'client', 'covermaker.ts'), 'utf8');
  const dnaTs = fs.readFileSync(path.join(ROOT, 'src', 'client', 'dnacard.ts'), 'utf8');
  assert.match(cmTs, /geb_profile_bridge_v1/);
  assert.match(cmTs, /cmSyncProfileBtn/);
  assert.match(dnaTs, /geb_profile_bridge_v1/);
  assert.match(dnaTs, /dSyncProfileBtn/);
  assert.match(dnaTs, /normalizeBloodForCard/);
});

test('profile.js Batch Directory renders Command Overview, vCard .vcf export, Blood Strip, and all HD sub-tabs', async () => {
  const data = JSON.parse(fs.readFileSync(path.join(PUBLIC_DIR, 'data.json'), 'utf8'));
  const env = createMockDomEnv('#profile');
  env.windowObj.GEB_D = data;

  let capturedVcf = '';
  env.windowObj.Blob = class MockBlob {
    parts: any[];
    constructor(parts: any[]) { this.parts = parts; }
  };
  env.windowObj.URL = {
    createObjectURL: (b: any) => { capturedVcf = (b?.parts || []).join(''); return 'blob:mock-vcf'; },
    revokeObjectURL: () => {},
  };

  const recentIso = new Date(Date.now() - 10 * 86400000).toISOString().slice(0, 10);
  const eligibleIso = new Date(Date.now() - 130 * 86400000).toISOString().slice(0, 10);
  const soonDate = new Date(Date.now() + 2 * 86400000);
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  const sampleProfiles = [
    {
      uid: 'stu_1',
      displayName: 'Shanto Das',
      bloodGroup: 'O+',
      tuitionStatus: 'Has Available Tuition (Contact Me!)',
      emergencyVolunteer: 'Yes, Ready to Help Anytime',
      publicSectors: ['identity', 'contact', 'residence', 'education', 'academics', 'biotech', 'sports'],
      identity: { regNumber: '202551211051', verifiedSust: true, dobMonthDay: '14 Mar', dobMonth: 3, dobDay: 14, bloodGroup: 'O+', lastBloodDonation: recentIso, willingToDonateBlood: 'Yes' },
      contact: { phone: '01711000001', emergencyContact: '01811000001', emergencyRelation: 'Hall Friend' },
      residence: { homeDistrict: 'Cumilla', sylhetArea: 'Modina Market', residenceType: 'Mess', hallOrMessName: 'Modina Mess', campusCommute: 'Walking', commonBuses: ['Ena', 'Hanif'] },
      education: { schoolVersion: 'Bangla Version', collegeVersion: 'Bangla Version', altUniversity: 'University of Dhaka (DU)', altSubject: 'Microbiology' },
      academics: { tuitionStatus: 'Has Available Tuition (Contact Me!)', tuitionArea: 'Modina Market', tuitionClass: 'HSC', tuitionSubjects: 'Biology', helpAreas: ['Python / Coding', 'Lab Reports & Practicals'] },
      biotech: { sustClubs: ['SUST Career Club', 'Nongor (নোঙর)'], emergencyVolunteer: 'Yes, Ready to Help Anytime', favBacteria: 'Escherichia coli (E. coli)', favVirus: 'Bacteriophage T4', favFungus: 'Saccharomyces cerevisiae', favHangout: 'E-Tong', tshirtSize: 'L', interestedInJersey: 'Yes', jerseyName: 'SHANTO', jerseyNumber: '10' },
      sports: { interestedInSports: 'Yes', cricketRole: 'All-Rounder', cricketBattingPos: 'Top Order (1–3)', cricketBowlerType: 'Off-Spin Bowler', cricketBowlingArm: 'Right-Arm', footballPosition: 'Attacking Midfielder' }
    },
    {
      uid: 'stu_2',
      displayName: 'Ankur Hasan',
      bloodGroup: 'A+',
      tuitionStatus: 'Interested in Tuition',
      emergencyVolunteer: 'Available Daytime',
      publicSectors: ['identity', 'residence', 'education', 'academics', 'biotech', 'sports'],
      identity: { regNumber: '202551211012', dobMonthDay: `${soonDate.getDate()} ${months[soonDate.getMonth()]}`, dobMonth: soonDate.getMonth() + 1, dobDay: soonDate.getDate(), bloodGroup: 'A+', lastBloodDonation: eligibleIso, willingToDonateBlood: 'Yes' },
      contact: { whatsapp: '01722000002' },
      residence: { homeDistrict: 'Cumilla', sylhetArea: 'Topobon', residenceType: 'Hall', hallOrMessName: 'Shah Paran Hall', campusCommute: 'SUST Bus', commonBuses: ['Ena'] },
      education: { schoolVersion: 'English Version', collegeVersion: 'English Version', altUniversity: 'BUET', altSubject: 'Computer Science & Engineering (CSE)' },
      academics: { tuitionStatus: 'Interested in Tuition', tuitionPrefArea: 'Modina Market', tuitionPrefClass: 'Class 9-10', tuitionSubScope: 'All Science Subjects', helpAreas: ['Exam Prep & Viva'] },
      biotech: { sustClubs: ['SUST Career Club'], emergencyVolunteer: 'Available Daytime', favBacteria: 'Escherichia coli (E. coli)', favVirus: 'SARS-CoV-2', favFungus: 'Penicillium notatum', favHangout: 'Food Court', tshirtSize: 'M', interestedInJersey: 'Yes' },
      sports: { interestedInSports: 'Yes', cricketRole: 'Batter', cricketBattingPos: 'Opener', partTimeBowler: 'Yes', partTimeBowlingStyle: 'Right-Arm Off-Spin', footballPosition: 'Forward / Striker' }
    }
  ];

  env.windowObj.GEBAuth = {
    getUser: () => ({ uid: 'stu_1', email: 'shanto@student.sust.edu', displayName: 'Shanto Das' }),
    loadOwnProfile: async () => ({
      identity: { fullName: 'Shanto Das', regNumber: '202551211051' },
      residence: { homeDistrict: 'Cumilla', commonBuses: ['Ena'] }
    }),
    saveStudentProfile: async () => ({ ok: true, publicSectorsCount: 7 }),
    listBatchProfiles: async () => sampleProfiles,
  };

  const profileSrc = fs.readFileSync(path.join(PUBLIC_DIR, 'profile.js'), 'utf8');
  vm.runInContext(profileSrc, env.ctx);
  env.windowObj.GEBReady[0](data);
  await new Promise(r => setTimeout(r, 15));

  const dirTabBtn = env.byId.get('profileMount')?.querySelector('[data-prf-tab="directory"]');
  assert.ok(dirTabBtn, 'Directory tab button must exist');
  dirTabBtn.click();
  await new Promise(r => setTimeout(r, 25));

  // Overview renders Executive Command Overview + Blood Supply Bar + Match Bar + Area/Ready controls
  const overviewHtml = env.byId.get('profileMount')?.innerHTML || '';
  assert.match(overviewHtml, /Verified SUSTian/);
  assert.match(overviewHtml, /prf-cmd-grid/, 'Command overview grid must render');
  assert.match(overviewHtml, /prf-blood-bar/, 'Blood group quick-filter strip must render');
  assert.match(overviewHtml, /prf-match-bar/, 'Your Batch Network match bar must render');
  assert.match(overviewHtml, /prf-blood-mono/, 'Corner blood monogram must render on cards');
  assert.match(overviewHtml, /dirAreaSel/, 'Sylhet area filter control must render');
  assert.match(overviewHtml, /dirSortSel/, 'Sort control must render');
  assert.match(overviewHtml, /dirQuickReadyBtn/, 'Ready 90d+ filter button must render');
  assert.match(overviewHtml, /data-copy-blood-sos/, 'SOS blood list copy button must render');
  assert.match(overviewHtml, /All Cards<small>2<\/small>/, 'Directory sub-tab must display live counts');
  assert.match(overviewHtml, /Birthday Spotlight/);
  assert.match(overviewHtml, /Send Wish/);
  assert.match(overviewHtml, /Cooldown \(/);
  assert.match(overviewHtml, /Ready to Donate/);
  assert.match(overviewHtml, /data-vcf-uid="stu_1"/);

  // Test 1-tap Ready Donor SOS copy
  env.byId.get('profileMount')?.querySelector('[data-copy-blood-sos]')?.click();
  assert.match(String(env.windowObj.__gebLastBloodSosCopy || ''), /Ankur Hasan \(A\+\)/, 'SOS copy must include ready donors');
  assert.equal(String(env.windowObj.__gebLastBloodSosCopy || '').includes('Shanto Das'), false, 'SOS copy must exclude cooldown donors');

  // Test 1-tap .vcf download respects only public fields
  env.byId.get('profileMount')?.querySelector('[data-vcf-uid="stu_1"]')?.click();
  assert.match(capturedVcf, /BEGIN:VCARD/);
  assert.match(capturedVcf, /FN:Shanto Das/);
  assert.match(capturedVcf, /TEL;TYPE=CELL:01711000001/);

  // Click through every sub-tab to verify all HD sector views
  const clickSub = (tab: string) => {
    const btn = env.byId.get('profileMount')?.querySelector(`[data-dir-subtab="${tab}"]`);
    assert.ok(btn, `Sub-tab ${tab} must exist`);
    btn.click();
    return env.byId.get('profileMount')?.innerHTML || '';
  };

  // Test Ready 90d+ filter on cards tab and reset
  const cardsHtml = clickSub('cards');
  assert.match(cardsHtml, /data-view-profile="stu_1"/);
  assert.match(cardsHtml, /data-view-profile="stu_2"/);
  env.byId.get('profileMount')?.querySelector('#dirQuickReadyBtn')?.click();
  const readyCardsHtml = env.byId.get('profileMount')?.innerHTML || '';
  assert.match(readyCardsHtml, /data-view-profile="stu_2"/);
  assert.equal(readyCardsHtml.includes('data-view-profile="stu_1"'), false, 'Ready 90d+ filter must hide cooldown donor card');
  env.byId.get('profileMount')?.querySelector('#dirQuickReadyBtn')?.click();

  const bloodHtml = clickSub('blood_bday');
  assert.match(bloodHtml, /14 Mar/);
  assert.match(bloodHtml, /Ready to Donate/);

  const contactsHtml = clickSub('contacts');
  assert.match(contactsHtml, /01711000001/);
  assert.match(contactsHtml, /01811000001/);
  assert.match(contactsHtml, /Hall Friend/);
  assert.match(contactsHtml, /dirExportContactsCsv/, 'Contacts tab must include CSV export');

  const tuitionHtml = clickSub('tuition');
  assert.match(tuitionHtml, /Exact Area Match/);

  const resHtml = clickSub('residence');
  assert.match(resHtml, /Modina Market/);
  assert.match(resHtml, /Topobon/);
  assert.match(resHtml, /Shah Paran Hall/);

  const commuteHtml = clickSub('commute');
  assert.match(commuteHtml, /Route & Bus Travel Buddies/);
  assert.match(commuteHtml, /Walking/);

  const campusHtml = clickSub('campus');
  assert.match(campusHtml, /Bangla Version/);
  assert.match(campusHtml, /English Version/);
  assert.match(campusHtml, /University of Dhaka \(DU\)/);
  assert.match(campusHtml, /Python \/ Coding/);
  assert.match(campusHtml, /SUST Career Club/);

  const bioHtml = clickSub('biotech_sports');
  assert.match(bioHtml, /Escherichia coli \(E\. coli\)/);
  assert.match(bioHtml, /E-Tong/);
  assert.match(bioHtml, /Cricket · All-Rounder/);
  assert.match(bioHtml, /Football · Attacking Midfielder/);

  const analyticsHtml = clickSub('analytics');
  assert.match(analyticsHtml, /Sylhet Emergency Area Radar/);
  assert.match(analyticsHtml, /data-radar-blood="O\+"/);

  const squadsHtml = clickSub('squads');
  assert.match(squadsHtml, /Cricket Playing XI/);
  assert.match(squadsHtml, /Football Playing XI/);
  assert.match(squadsHtml, /prf-size-tally/, 'Jersey size tally bar must render');
  assert.match(squadsHtml, /dirExportJerseyCsv/);

  // Test Detail Modal human-readable labels & Connected Batchmates
  env.byId.get('profileMount')?.querySelector('[data-view-profile="stu_1"]')?.click();
  const modalHtml = env.byId.get('profileMount')?.innerHTML || '';
  assert.match(modalHtml, /Mobile Phone/, 'Detail modal must display human-readable field labels');
  assert.match(modalHtml, /prf-modal-sim/, 'Detail modal must show Connected Batchmates');
  assert.match(modalHtml, /Ankur Hasan <small>Cumilla<\/small>/, 'Connected Batchmates must link shared district/bus peer');
});

test('routine.js renders Ultra Pro Max schedule without attendance controls and emits sync events', () => {
  const data = JSON.parse(fs.readFileSync(path.join(PUBLIC_DIR, 'data.json'), 'utf8'));
  const env = createMockDomEnv('#schedule');
  env.windowObj.GEB_D = data;

  const routineSrc = fs.readFileSync(path.join(PUBLIC_DIR, 'routine.js'), 'utf8');
  vm.runInContext(routineSrc, env.ctx);

  assert.equal(env.windowObj.GEBReady.length, 1);
  env.windowObj.GEBReady[0](data);

  const schedHtml = env.byId.get('scheduleMount')?.innerHTML || '';
  assert.ok(schedHtml.length > 200, 'Schedule mount should render full timetable HTML');
  assert.equal(/উপস্থিত|অনুপস্থিত/.test(schedHtml), false, 'Attendance UI must stay removed from Class Schedule');
});

test('pwa.js exposes Web Push controller and sw.js defines push & notificationclick handlers', () => {
  const env = createMockDomEnv('#settings');
  const pwaSrc = fs.readFileSync(path.join(PUBLIC_DIR, 'pwa.js'), 'utf8');
  vm.runInContext(pwaSrc, env.ctx);

  const pushApi = env.windowObj.__gebPush;
  assert.equal(typeof pushApi.isSupported, 'function');
  assert.equal(typeof pushApi.getState, 'function');
  assert.equal(typeof pushApi.subscribe, 'function');
  assert.equal(typeof pushApi.unsubscribe, 'function');
  assert.equal(typeof pushApi.setTopics, 'function');
  assert.equal(typeof pushApi.sendTest, 'function');
  assert.equal(typeof pushApi.checkExamReminders, 'function');

  const swSrc = fs.readFileSync(path.join(PUBLIC_DIR, 'sw.js'), 'utf8');
  assert.match(swSrc, /addEventListener\(['"]push['"]/);
  assert.match(swSrc, /addEventListener\(['"]notificationclick['"]/);
  assert.match(swSrc, /showNotification\(/);
});

test('Web Push & Student Workspace API routes enforce validation, SSRF protection, and auth boundaries', async () => {
  const app = createApp();
  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', () => resolve()));
  const addr = server.address();
  if (!addr || typeof addr === 'string') throw new Error('Bind failed');
  const baseUrl = `http://127.0.0.1:${addr.port}`;

  try {
    // 1. Student cloud workspace strictly requires Firebase Auth
    const unauthWsGet = await fetch(`${baseUrl}/api/student/workspace`);
    assert.equal(unauthWsGet.status, 401);
    const unauthWsPut = await fetch(`${baseUrl}/api/student/workspace`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ planner: {}, gpa: {}, scheduleNotes: {} }),
    });
    assert.equal(unauthWsPut.status, 401);

    // 2. VAPID public key endpoint returns URL-safe base64 key
    const vapidRes = await fetch(`${baseUrl}/api/push/vapid-key`);
    assert.equal(vapidRes.status, 200);
    const vapidJson = await vapidRes.json();
    assert.equal(vapidJson.ok, true);
    assert.match(vapidJson.publicKey, /^[A-Za-z0-9_-]{32,}$/);

    // 3. Push subscribe blocks insecure / loopback / private SSRF endpoints
    for (const badEndpoint of [
      'http://fcm.googleapis.com/fcm/send/abc',
      'https://localhost/push',
      'https://127.0.0.1/push',
      'https://192.168.1.50/push',
    ]) {
      const badSub = await fetch(`${baseUrl}/api/push/subscribe`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subscription: { endpoint: badEndpoint, keys: { p256dh: 'abc123', auth: 'def456' } },
        }),
      });
      assert.equal(badSub.status, 400, `Should reject blocked endpoint ${badEndpoint}`);
    }

    // 4. Valid push subscribe + unsubscribe roundtrip
    const testEndpoint = `https://fcm.googleapis.com/fcm/send/test-endpoint-${Date.now()}`;
    const subRes = await fetch(`${baseUrl}/api/push/subscribe`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        subscription: { endpoint: testEndpoint, keys: { p256dh: 'BNtestKey123456', auth: 'authSecret123' } },
        topics: ['notices', 'exams'],
      }),
    });
    assert.equal(subRes.status, 200);
    const subJson = await subRes.json();
    assert.equal(subJson.ok, true);
    assert.deepEqual(subJson.topics, ['notices', 'exams']);

    const unsubRes = await fetch(`${baseUrl}/api/push/unsubscribe`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ endpoint: testEndpoint }),
    });
    assert.equal(unsubRes.status, 200);
    const unsubJson = await unsubRes.json();
    assert.equal(unsubJson.removed, true);

    // 5. Admin broadcast push requires admin auth & validates input
    const unauthPush = await fetch(`${baseUrl}/api/admin/push/send`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: 'Test', body: 'Hello' }),
    });
    assert.equal(unauthPush.status, 401);

    const loginRes = await fetch(`${baseUrl}/api/admin/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: process.env.ADMIN_USER || 'admin',
        password: process.env.ADMIN_PASSWORD || 'genesis22',
      }),
    });
    const { token } = await loginRes.json();

    const emptyBroadcast = await fetch(`${baseUrl}/api/admin/push/send`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ title: '', body: '' }),
    });
    assert.equal(emptyBroadcast.status, 400);

    const okBroadcast = await fetch(`${baseUrl}/api/admin/push/send`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ title: 'CT Reminder', body: 'Tomorrow at 10 AM', topic: 'exams', url: '/#planner' }),
    });
    assert.equal(okBroadcast.status, 200);
    const broadcastJson = await okBroadcast.json();
    assert.equal(broadcastJson.ok, true);
  } finally {
    await new Promise<void>((resolve, reject) => server.close((err) => (err ? reject(err) : resolve())));
  }
});

test('security UI: profile.js gates @gmail.com behind Admin Approval, supports hideFromDirectory once approved, and board/library block javascript: links', async () => {
  const data = JSON.parse(fs.readFileSync(path.join(PUBLIC_DIR, 'data.json'), 'utf8'));
  const env = createMockDomEnv('#profile');
  env.windowObj.GEB_D = data;

  let savedProfile: any = null;
  let approvedByAdmin = false;
  let submittedReq: any = null;
  env.windowObj.GEBAuth = {
    getUser: () => ({ uid: 'stu_ext', email: 'outsider@gmail.com', emailVerified: true, displayName: 'External User' }),
    loadOwnProfile: async () => ({ hideFromDirectory: true, identity: { fullName: 'External User' } }),
    saveStudentProfile: async (p: any) => { savedProfile = p; return { ok: true, publicSectorsCount: 0, hiddenFromDirectory: Boolean(p.hideFromDirectory) }; },
    checkBatchAccess: async () => approvedByAdmin
      ? { allowed: true, reason: 'allowlisted', email: 'outsider@gmail.com', requestStatus: 'approved', request: submittedReq }
      : { allowed: false, reason: 'denied', email: 'outsider@gmail.com', requestStatus: submittedReq ? 'pending' : 'none', request: submittedReq },
    submitAccessRequest: async (payload: any) => {
      submittedReq = { uid: 'stu_ext', email: 'outsider@gmail.com', ...payload, status: 'pending' };
      return { ok: true, status: 'pending' };
    },
    listBatchProfiles: async () => { throw new Error('Missing or insufficient permissions'); },
  };

  const profileSrc = fs.readFileSync(path.join(PUBLIC_DIR, 'profile.js'), 'utf8');
  vm.runInContext(profileSrc, env.ctx);
  env.windowObj.GEBReady[0](data);
  await new Promise(r => setTimeout(r, 20));

  // Unapproved @gmail.com user is stopped at Admin Approval Gate — editor must NOT open
  const reqGateHtml = env.byId.get('profileMount')?.innerHTML || '';
  assert.match(reqGateHtml, /prfReqSubmitBtn/, 'Unapproved @gmail.com must see approval request form');
  assert.equal(reqGateHtml.includes('prfSaveBtn'), false, 'Unapproved @gmail.com must not access profile editor');

  // Submit Admin approval request
  (env.byId.get('prfReqName') as any).value = 'Sadia Rahman';
  (env.byId.get('prfReqReg') as any).value = '202551211044';
  (env.byId.get('prfReqNote') as any).value = 'GEB 22nd Batch';
  env.byId.get('profileMount')?.querySelector('#prfReqSubmitBtn')?.click();
  await new Promise(r => setTimeout(r, 20));

  assert.equal(submittedReq?.fullName, 'Sadia Rahman');
  assert.equal(submittedReq?.regNumber, '202551211044');
  const pendingHtml = env.byId.get('profileMount')?.innerHTML || '';
  assert.match(pendingHtml, /PENDING ADMIN APPROVAL/);
  assert.match(pendingHtml, /prfCheckAccessBtn/);

  // Once Admin approves, checking status unlocks Profile Editor & hideFromDirectory opt-out
  approvedByAdmin = true;
  env.byId.get('profileMount')?.querySelector('#prfCheckAccessBtn')?.click();
  await new Promise(r => setTimeout(r, 20));

  const edHtml = env.byId.get('profileMount')?.innerHTML || '';
  assert.match(edHtml, /prfHideDirToggle/, 'Master hide-from-directory toggle must render once approved');

  // Preview Public while hidden shows opt-out message & zero public sectors
  env.byId.get('profileMount')?.querySelector('#prfPreviewBtn')?.click();
  const prevHtml = env.byId.get('profileMount')?.innerHTML || '';
  assert.match(prevHtml, /hidden from Batch Directory/i);
  env.byId.get('profileMount')?.querySelector('#prfModalClose')?.click();

  // Save triggers saveStudentProfile with hideFromDirectory=true
  env.byId.get('profileMount')?.querySelector('#prfSaveBtn')?.click();
  await new Promise(r => setTimeout(r, 15));
  assert.equal(savedProfile?.hideFromDirectory, true);

  // Revoking allowlist before opening Batch Directory shows friendly batch-only verification message
  approvedByAdmin = false;
  env.byId.get('profileMount')?.querySelector('[data-prf-tab="directory"]')?.click();
  await new Promise(r => setTimeout(r, 20));
  const dirHtml = env.byId.get('profileMount')?.innerHTML || '';
  assert.match(dirHtml, /prf-access-gate/);
  assert.match(dirHtml, /@sust\.edu/);

  // Verify admin.js renders and approves pending @gmail.com requests
  const admEnv = createMockDomEnv('#admin');
  admEnv.windowObj.GEB_D = data;
  admEnv.windowObj.sessionStorage.setItem('geb_admin_token_v1', 'mock-token');
  admEnv.windowObj.sessionStorage.setItem('geb_admin_meta_v1', JSON.stringify({ username: 'admin', authType: 'password' }));
  let reviewedDecision: any = null;
  admEnv.windowObj.GEBAuth = {
    getUser: () => ({ uid: 'adm_1', email: 'ovimanisanto93@gmail.com', emailVerified: true }),
    listAllowedEmails: async () => [],
    listAccessRequests: async () => [{ uid: 'stu_ext', email: 'outsider@gmail.com', fullName: 'Sadia Rahman', regNumber: '202551211044', note: 'GEB 22nd', status: 'pending' }],
    reviewAccessRequest: async (uid: string, email: string, decision: string) => {
      reviewedDecision = { uid, email, decision };
      return { ok: true, status: decision, email };
    },
  };
  vm.runInContext(fs.readFileSync(path.join(PUBLIC_DIR, 'admin.js'), 'utf8'), admEnv.ctx);
  await admEnv.windowObj.GEBReady[0](data);
  admEnv.byId.get('adminMount')?.querySelector('[data-adm-tab="password"]')?.click();
  await new Promise(r => setTimeout(r, 20));
  const admHtml = admEnv.byId.get('adminMount')?.innerHTML || '';
  assert.match(admHtml, /Sadia Rahman/);
  assert.match(admHtml, /outsider@gmail\.com/);
  admEnv.byId.get('adminMount')?.querySelector('[data-req-approve="stu_ext"]')?.click();
  await new Promise(r => setTimeout(r, 20));
  assert.deepEqual(reviewedDecision, { uid: 'stu_ext', email: 'outsider@gmail.com', decision: 'approved' });

  // board.js & library.js drop javascript: URLs cleanly
  const xssEnv = createMockDomEnv('#board');
  const xssData = {
    ...data,
    notices: [{ id: 999, type: 'info', cat: 'General', date: '2026-12-06', title: 'XSS Notice', text: 'Check link', link: 'javascript:alert(1)' }],
    library: {
      'GEB 0512 1231': {
        lectures: [{ id: 'bad_1', title: 'Malicious Slide', url: 'javascript:alert(2)' }],
        slides: [], books: [], notes: [],
      },
    },
  };
  xssEnv.windowObj.GEB_D = xssData;
  vm.runInContext(fs.readFileSync(path.join(PUBLIC_DIR, 'board.js'), 'utf8'), xssEnv.ctx);
  vm.runInContext(fs.readFileSync(path.join(PUBLIC_DIR, 'library.js'), 'utf8'), xssEnv.ctx);
  xssEnv.windowObj.GEBReady.forEach((fn: any) => fn(xssData));

  const boardHtml = xssEnv.byId.get('boardMount')?.innerHTML || '';
  const libHtml = xssEnv.byId.get('libMount')?.innerHTML || '';
  assert.equal(/javascript:/i.test(boardHtml), false, 'board.js must never render javascript: href');
  assert.equal(/javascript:/i.test(libHtml), false, 'library.js must never render javascript: href');
});
