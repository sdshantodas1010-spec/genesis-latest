import { initializeApp } from 'firebase/app';
import { initializeAppCheck, ReCaptchaV3Provider } from 'firebase/app-check';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut as fbSignOut,
  onAuthStateChanged,
  type User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  getDocFromServer,
  getFirestore,
  initializeFirestore,
  limit,
  onSnapshot,
  orderBy,
  persistentLocalCache,
  persistentMultipleTabManager,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
  type Firestore,
  type Unsubscribe,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);
try {
  const appCheckKey = String(
    (firebaseConfig as Record<string, any>).recaptchaSiteKey ||
      (typeof window !== 'undefined' ? (window as any).__GEB_APP_CHECK_KEY : '') ||
      (typeof document !== 'undefined'
        ? document.querySelector('meta[name="firebase-app-check-key"]')?.getAttribute('content')
        : '') ||
      ''
  ).trim();
  if (appCheckKey) {
    initializeAppCheck(app, {
      provider: new ReCaptchaV3Provider(appCheckKey),
      isTokenAutoRefreshEnabled: true,
    });
  }
} catch (_) {}
function createDb(): Firestore {
  try {
    return initializeFirestore(
      app,
      { localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }) },
      firebaseConfig.firestoreDatabaseId
    );
  } catch (_) {
    return getFirestore(app, firebaseConfig.firestoreDatabaseId);
  }
}
export const db: Firestore = createDb();
export const auth = getAuth(app);
const googleAuthProvider = new GoogleAuthProvider();

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection() {
  if (typeof navigator !== 'undefined' && !navigator.onLine) return;
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.warn('Firestore operating in offline cache mode.');
    }
  }
}
void testConnection();

export interface StudentWorkspacePayload {
  planner: {
    exams: any[];
    tasks: any[];
    att: Record<string, { p: number; t: number }>;
    focus: { date: string; count: number };
  };
  gpa: {
    grades: Record<string, number>;
    saved: Array<{ name: string; sgpa: number; pts: number; cr: number }>;
    target: { cgpa: string; nextCr: string };
  };
  scheduleNotes: Record<string, string>;
}

let currentUser: User | null = null;
let currentIdToken = '';
let unsubWorkspace: Unsubscribe | null = null;
let syncTimer: ReturnType<typeof setTimeout> | null = null;
let isApplyingRemote = false;
let hasCreatedRemoteDoc = false;
let syncStatus: 'idle' | 'syncing' | 'synced' | 'fallback' | 'error' = 'idle';
let lastSyncedAt = '';
let lastSyncError = '';

const listeners = new Set<(state: { user: User | null; token: string }) => void>();
const syncListeners = new Set<(state: ReturnType<typeof getSyncState>) => void>();

function notifySync() {
  const st = getSyncState();
  syncListeners.forEach((fn) => {
    try {
      fn(st);
    } catch (_) {}
  });
  try {
    window.dispatchEvent(new CustomEvent('geb:auth-sync', { detail: st }));
  } catch (_) {}
}

function readJsonLs<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed == null ? fallback : parsed;
  } catch (_) {
    return fallback;
  }
}

function sanitizeWorkspace(raw: any): StudentWorkspacePayload {
  const pl = raw?.planner && typeof raw.planner === 'object' ? raw.planner : {};
  const gpa = raw?.gpa && typeof raw.gpa === 'object' ? raw.gpa : {};
  const notesRaw = raw?.scheduleNotes && typeof raw.scheduleNotes === 'object' ? raw.scheduleNotes : {};

  const exams = Array.isArray(pl.exams)
    ? pl.exams.slice(0, 100).filter((x: any) => x && typeof x === 'object' && typeof x.title === 'string')
    : [];
  const tasks = Array.isArray(pl.tasks)
    ? pl.tasks.slice(0, 200).filter((x: any) => x && typeof x === 'object' && typeof x.title === 'string')
    : [];
  const att: Record<string, { p: number; t: number }> = {};
  if (pl.att && typeof pl.att === 'object') {
    for (const [k, v] of Object.entries(pl.att).slice(0, 60)) {
      if (v && typeof v === 'object') {
        att[String(k).slice(0, 32)] = {
          p: Math.max(0, Number((v as any).p) || 0),
          t: Math.max(0, Number((v as any).t) || 0),
        };
      }
    }
  }
  const focus =
    pl.focus && typeof pl.focus === 'object'
      ? { date: String(pl.focus.date || '').slice(0, 20), count: Math.max(0, Number(pl.focus.count) || 0) }
      : { date: '', count: 0 };

  const grades: Record<string, number> = {};
  if (gpa.grades && typeof gpa.grades === 'object') {
    for (const [k, v] of Object.entries(gpa.grades).slice(0, 160)) {
      if (typeof v === 'number' && Number.isFinite(v)) {
        grades[String(k).slice(0, 64)] = v;
      }
    }
  }
  const saved = Array.isArray(gpa.saved)
    ? gpa.saved.slice(0, 16).filter((x: any) => x && typeof x === 'object' && typeof x.name === 'string')
    : [];
  const target =
    gpa.target && typeof gpa.target === 'object'
      ? {
          cgpa: String(gpa.target.cgpa || '3.50').slice(0, 10),
          nextCr: String(gpa.target.nextCr || '').slice(0, 10),
        }
      : { cgpa: '3.50', nextCr: '' };

  const scheduleNotes: Record<string, string> = {};
  for (const [k, v] of Object.entries(notesRaw).slice(0, 60)) {
    if (typeof v === 'string' && v.trim()) {
      scheduleNotes[String(k).slice(0, 32)] = v.trim().slice(0, 400);
    }
  }

  return {
    planner: { exams, tasks, att, focus },
    gpa: { grades, saved, target },
    scheduleNotes,
  };
}

function buildLocalWorkspace(): StudentWorkspacePayload {
  const planner = readJsonLs('geb_planner_v1', { exams: [], att: {}, tasks: [], focus: { date: '', count: 0 } });
  const grades = readJsonLs('geb_grades', {});
  const saved = readJsonLs('geb_saved', []);
  const target = readJsonLs('geb_gpa_target', { cgpa: '3.50', nextCr: '' });
  const scheduleNotes = readJsonLs('geb_schedule_notes_v1', {});
  return sanitizeWorkspace({ planner, gpa: { grades, saved, target }, scheduleNotes });
}

function hasWorkspaceData(ws: StudentWorkspacePayload): boolean {
  return (
    ws.planner.exams.length > 0 ||
    ws.planner.tasks.length > 0 ||
    Object.keys(ws.planner.att).length > 0 ||
    ws.planner.focus.count > 0 ||
    Object.keys(ws.gpa.grades).length > 0 ||
    ws.gpa.saved.length > 0 ||
    Object.keys(ws.scheduleNotes).length > 0
  );
}

function applyRemoteWorkspace(raw: any) {
  const ws = sanitizeWorkspace(raw);
  isApplyingRemote = true;
  try {
    localStorage.setItem('geb_planner_v1', JSON.stringify(ws.planner));
    localStorage.setItem('geb_grades', JSON.stringify(ws.gpa.grades));
    localStorage.setItem('geb_saved', JSON.stringify(ws.gpa.saved));
    localStorage.setItem('geb_gpa_target', JSON.stringify(ws.gpa.target));
    localStorage.setItem('geb_schedule_notes_v1', JSON.stringify(ws.scheduleNotes));

    window.dispatchEvent(new CustomEvent('geb:planner-updated', { detail: { source: 'cloud' } }));
    window.dispatchEvent(new CustomEvent('geb:gpa-sync', { detail: { source: 'cloud' } }));
    window.dispatchEvent(new CustomEvent('geb:schedule-sync', { detail: { source: 'cloud' } }));
  } finally {
    setTimeout(() => {
      isApplyingRemote = false;
    }, 50);
  }
}

async function pushWorkspaceToServerFallback(ws: StudentWorkspacePayload) {
  const token = await getIdToken();
  if (!token) return false;
  const res = await fetch('/api/student/workspace', {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: 'Bearer ' + token,
    },
    body: JSON.stringify(ws),
  });
  return res.ok;
}

async function fetchWorkspaceFromServerFallback(): Promise<StudentWorkspacePayload | null> {
  const token = await getIdToken();
  if (!token) return null;
  const res = await fetch('/api/student/workspace', {
    method: 'GET',
    headers: { Authorization: 'Bearer ' + token },
  });
  if (!res.ok) return null;
  const json = await res.json().catch(() => null);
  return json && json.workspace ? sanitizeWorkspace(json.workspace) : null;
}

async function pushWorkspace() {
  if (!currentUser || isApplyingRemote) return;
  const uid = currentUser.uid;
  const ws = buildLocalWorkspace();
  syncStatus = 'syncing';
  lastSyncError = '';
  notifySync();

  const path = `students/${uid}`;
  let firestoreOk = false;
  try {
    const ref = doc(db, 'students', uid);
    const basePayload: Record<string, any> = {
      uid,
      email: (currentUser.email || '').slice(0, 200),
      displayName: (currentUser.displayName || '').slice(0, 120),
      planner: ws.planner,
      gpa: ws.gpa,
      scheduleNotes: ws.scheduleNotes,
      updatedAt: serverTimestamp(),
    };
    if (!hasCreatedRemoteDoc) {
      const snap = await getDoc(ref);
      hasCreatedRemoteDoc = snap.exists();
    }
    if (!hasCreatedRemoteDoc) {
      basePayload.createdAt = serverTimestamp();
      await setDoc(ref, basePayload);
      hasCreatedRemoteDoc = true;
    } else {
      await setDoc(ref, basePayload, { merge: true });
    }
    firestoreOk = true;
  } catch (error) {
    try {
      handleFirestoreError(error, OperationType.WRITE, path);
    } catch (structuredErr: any) {
      lastSyncError = structuredErr?.message || String(error);
    }
  }

  let serverOk = false;
  try {
    serverOk = await pushWorkspaceToServerFallback(ws);
  } catch (_) {}

  if (firestoreOk) {
    syncStatus = 'synced';
    lastSyncedAt = new Date().toISOString();
    lastSyncError = '';
  } else if (serverOk) {
    syncStatus = 'fallback';
    lastSyncedAt = new Date().toISOString();
    lastSyncError = '';
  } else {
    syncStatus = 'error';
  }
  notifySync();
}

function schedulePushWorkspace() {
  if (!currentUser || isApplyingRemote) return;
  if (syncTimer) clearTimeout(syncTimer);
  syncTimer = setTimeout(() => {
    void pushWorkspace();
  }, 900);
}

function detachWorkspaceListener() {
  if (unsubWorkspace) {
    unsubWorkspace();
    unsubWorkspace = null;
  }
  hasCreatedRemoteDoc = false;
}

function attachWorkspaceSync(user: User) {
  detachWorkspaceListener();
  syncStatus = 'syncing';
  lastSyncError = '';
  notifySync();

  const path = `students/${user.uid}`;
  const ref = doc(db, 'students', user.uid);
  let initialResolved = false;

  const fallbackSync = async () => {
    try {
      const srvWs = await fetchWorkspaceFromServerFallback();
      const localWs = buildLocalWorkspace();
      if (srvWs && hasWorkspaceData(srvWs)) {
        applyRemoteWorkspace(srvWs);
      } else if (hasWorkspaceData(localWs)) {
        await pushWorkspaceToServerFallback(localWs);
      }
      syncStatus = 'fallback';
      lastSyncedAt = new Date().toISOString();
      lastSyncError = '';
    } catch (_) {
      syncStatus = 'error';
    }
    notifySync();
  };

  unsubWorkspace = onSnapshot(
    ref,
    (snap) => {
      if (snap.exists()) {
        hasCreatedRemoteDoc = true;
        const data = snap.data();
        const remoteWs = sanitizeWorkspace(data);
        if (!initialResolved) {
          initialResolved = true;
          const localWs = buildLocalWorkspace();
          if (!hasWorkspaceData(remoteWs) && hasWorkspaceData(localWs)) {
            void pushWorkspace();
            return;
          }
        }
        applyRemoteWorkspace(remoteWs);
        syncStatus = 'synced';
        lastSyncedAt = new Date().toISOString();
        lastSyncError = '';
        notifySync();
      } else {
        hasCreatedRemoteDoc = false;
        if (!initialResolved) {
          initialResolved = true;
          const localWs = buildLocalWorkspace();
          if (hasWorkspaceData(localWs)) {
            void pushWorkspace();
          } else {
            void fallbackSync();
          }
        }
      }
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.GET, path);
      } catch (structuredErr: any) {
        lastSyncError = structuredErr?.message || String(error);
      }
      void fallbackSync();
    }
  );
}

['geb:planner-updated', 'geb:gpa-updated', 'geb:schedule-notes-updated'].forEach((evName) => {
  window.addEventListener(evName, (ev: any) => {
    if (ev?.detail?.source === 'cloud') return;
    schedulePushWorkspace();
  });
});

window.addEventListener('online', () => {
  if (currentUser && (syncStatus === 'error' || syncStatus === 'fallback')) {
    void pushWorkspace();
  }
});

onAuthStateChanged(auth, async (user) => {
  currentUser = user;
  currentIdToken = user ? await user.getIdToken().catch(() => '') : '';
  if (user) {
    attachWorkspaceSync(user);
  } else {
    detachWorkspaceListener();
    syncStatus = 'idle';
    lastSyncedAt = '';
    lastSyncError = '';
    notifySync();
  }
  listeners.forEach((fn) => {
    try {
      fn({ user: currentUser, token: currentIdToken });
    } catch (_) {}
  });
  try {
    window.dispatchEvent(new CustomEvent('geb:auth-change', { detail: { user: getUser() } }));
  } catch (_) {}
});

async function signInWithGoogle() {
  const result = await signInWithPopup(auth, googleAuthProvider);
  currentUser = result.user;
  currentIdToken = await result.user.getIdToken();
  return { user: currentUser, token: currentIdToken };
}

async function signOut() {
  detachWorkspaceListener();
  await fbSignOut(auth);
  currentUser = null;
  currentIdToken = '';
  syncStatus = 'idle';
  lastSyncedAt = '';
  lastSyncError = '';
  notifySync();
}

async function getIdToken() {
  if (!auth.currentUser) return '';
  currentIdToken = await auth.currentUser.getIdToken();
  return currentIdToken;
}

function sanitizeImgUrl(raw: unknown): string {
  const s = typeof raw === 'string' ? raw.trim() : '';
  if (!s) return '';
  if (/^\/(?!\/)/.test(s) || /^https?:\/\//i.test(s)) return s.slice(0, 600);
  return '';
}

function getUser() {
  return currentUser
    ? {
        uid: currentUser.uid,
        email: currentUser.email || '',
        emailVerified: Boolean(currentUser.emailVerified),
        displayName: currentUser.displayName || '',
        photoURL: sanitizeImgUrl(currentUser.photoURL),
      }
    : null;
}

function getSyncState() {
  return {
    signedIn: Boolean(currentUser),
    status: syncStatus,
    lastSyncedAt,
    error: lastSyncError,
  };
}

function onChange(fn: (state: { user: User | null; token: string }) => void) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

function onSyncChange(fn: (state: ReturnType<typeof getSyncState>) => void) {
  syncListeners.add(fn);
  return () => syncListeners.delete(fn);
}

async function publishHubSnapshot(snapshot: { notices?: any[]; routine?: any; busNotice?: any }) {
  if (!currentUser) return false;
  const path = 'hub_public/live_state';
  try {
    await setDoc(
      doc(db, 'hub_public', 'live_state'),
      {
        notices: Array.isArray(snapshot.notices) ? snapshot.notices.slice(0, 60) : [],
        routine: snapshot.routine || {},
        busNotice: snapshot.busNotice || {},
        updatedByUid: currentUser.uid,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
    return true;
  } catch (error) {
    try {
      handleFirestoreError(error, OperationType.WRITE, path);
    } catch (_) {
      return false;
    }
  }
}

async function fetchHubSnapshot(): Promise<{ notices?: any[]; routine?: any; busNotice?: any } | null> {
  const path = 'hub_public/live_state';
  try {
    const snap = await getDoc(doc(db, 'hub_public', 'live_state'));
    return snap.exists() ? (snap.data() as { notices?: any[]; routine?: any; busNotice?: any }) : null;
  } catch (error) {
    try {
      handleFirestoreError(error, OperationType.GET, path);
    } catch (_) {
      return null;
    }
  }
}

function subscribeHubSnapshot(cb: (snap: { notices?: any[]; routine?: any; busNotice?: any }) => void): Unsubscribe {
  const path = 'hub_public/live_state';
  return onSnapshot(
    doc(db, 'hub_public', 'live_state'),
    (snap) => {
      if (snap.exists()) {
        try {
          cb(snap.data() as { notices?: any[]; routine?: any; busNotice?: any });
        } catch (_) {}
      }
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.GET, path);
      } catch (_) {}
    }
  );
}

const PROFILE_SECTORS = [
  'identity',
  'contact',
  'residence',
  'education',
  'academics',
  'biotech',
  'sports',
  'signature',
] as const;

type ProfileSectorKey = (typeof PROFILE_SECTORS)[number];

function cleanSectorMap(raw: any): Record<string, any> {
  const out: Record<string, any> = {};
  if (!raw || typeof raw !== 'object') return out;
  for (const [k, v] of Object.entries(raw).slice(0, 44)) {
    const key = String(k).slice(0, 48);
    if (v == null) continue;
    if (typeof v === 'string') {
      out[key] = v.slice(0, 600);
    } else if (typeof v === 'number') {
      out[key] = Number.isFinite(v) ? v : 0;
    } else if (typeof v === 'boolean') {
      out[key] = v;
    } else if (Array.isArray(v)) {
      out[key] = v.slice(0, 40).map((item) => {
        if (typeof item === 'string') return item.slice(0, 140);
        if (item && typeof item === 'object') {
          const itemObj: Record<string, string> = {};
          for (const [ik, iv] of Object.entries(item).slice(0, 6)) {
            itemObj[String(ik).slice(0, 24)] = String(iv ?? '').slice(0, 200);
          }
          return itemObj;
        }
        return item;
      });
    } else if (typeof v === 'object') {
      const sub: Record<string, any> = {};
      for (const [sk, sv] of Object.entries(v).slice(0, 30)) {
        sub[String(sk).slice(0, 48)] = typeof sv === 'string' ? sv.slice(0, 200) : sv;
      }
      out[key] = sub;
    }
  }
  return out;
}

function cleanFieldVisibility(raw: any): Record<string, 'public' | 'private'> {
  const out: Record<string, 'public' | 'private'> = {};
  if (!raw || typeof raw !== 'object') return out;
  for (const [k, v] of Object.entries(raw).slice(0, 135)) {
    const key = String(k).slice(0, 80);
    out[key] = v === 'public' ? 'public' : 'private';
  }
  return out;
}

function cleanSignature(raw: any) {
  if (!raw || typeof raw !== 'object') {
    return { svgPath: '', width: 420, height: 140, strokeCount: 0, updatedAt: '' };
  }
  return {
    svgPath: typeof raw.svgPath === 'string' ? raw.svgPath.slice(0, 23500) : '',
    width: Math.min(800, Math.max(100, Math.round(Number(raw.width) || 420))),
    height: Math.min(400, Math.max(60, Math.round(Number(raw.height) || 140))),
    strokeCount: Math.min(600, Math.max(0, Math.round(Number(raw.strokeCount) || 0))),
    updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt.slice(0, 40) : '',
  };
}

async function loadOwnProfile(): Promise<Record<string, any> | null> {
  if (!currentUser || !currentUser.emailVerified) return null;
  const path = `profiles_private/${currentUser.uid}`;
  try {
    const snap = await getDoc(doc(db, 'profiles_private', currentUser.uid));
    return snap.exists() ? (snap.data() as Record<string, any>) : null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function formatBirthdayMonthDay(dobStr: unknown) {
  const s = typeof dobStr === 'string' ? dobStr.trim() : '';
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
  if (!m) return { monthDay: '', dobMonth: 0, dobDay: 0 };
  const month = Number(m[2]);
  const day = Number(m[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return { monthDay: '', dobMonth: 0, dobDay: 0 };
  return {
    monthDay: `${day} ${MONTH_NAMES[month - 1]}`,
    dobMonth: month,
    dobDay: day,
  };
}

async function saveStudentProfile(input: Record<string, any>) {
  if (!currentUser || !currentUser.emailVerified) {
    throw new Error('Google Sign-In with a verified email is required.');
  }
  const access = await checkBatchAccess();
  if (!access.allowed) {
    throw new Error('Admin approval is required before creating a GENESIS 22 student profile.');
  }
  const uid = currentUser.uid;
  const displayName = String(input?.identity?.fullName || currentUser.displayName || 'GENESIS 22 Student')
    .trim()
    .slice(0, 120) || 'GENESIS 22 Student';
  const photoURL = sanitizeImgUrl(input?.identity?.photoURL || currentUser.photoURL || '');
  const email = String(currentUser.email || '').slice(0, 200);
  const hideFromDirectory = Boolean(input?.hideFromDirectory);

  const rawVis = input?.visibility && typeof input.visibility === 'object' ? input.visibility : {};
  const visibility: Record<ProfileSectorKey, 'public' | 'private'> = {
    identity: rawVis.identity === 'public' ? 'public' : 'private',
    contact: rawVis.contact === 'public' ? 'public' : 'private',
    residence: rawVis.residence === 'public' ? 'public' : 'private',
    education: rawVis.education === 'public' ? 'public' : 'private',
    academics: rawVis.academics === 'public' ? 'public' : 'private',
    biotech: rawVis.biotech === 'public' ? 'public' : 'private',
    sports: rawVis.sports === 'public' ? 'public' : 'private',
    signature: rawVis.signature === 'public' ? 'public' : 'private',
  };
  const fieldVisibility = cleanFieldVisibility(input?.fieldVisibility);

  const isFieldPublic = (sec: ProfileSectorKey, fieldKey: string): boolean => {
    const fk = `${sec}.${fieldKey}`;
    if (fk in fieldVisibility) return fieldVisibility[fk] === 'public';
    return visibility[sec] === 'public';
  };

  const identity = cleanSectorMap(input?.identity);
  const contact = cleanSectorMap(input?.contact);
  const residence = cleanSectorMap(input?.residence);
  const education = cleanSectorMap(input?.education);
  const academics = cleanSectorMap(input?.academics);
  const biotech = cleanSectorMap(input?.biotech);
  const sports = cleanSectorMap(input?.sports);
  const signature = cleanSignature(input?.signature);

  const verifiedSust = isBatchEmailDomain(email);
  identity.verifiedSust = verifiedSust;

  const privRef = doc(db, 'profiles_private', uid);
  const privPath = `profiles_private/${uid}`;
  let existingPrivCreatedAt: any = null;
  try {
    const privSnap = await getDoc(privRef);
    if (privSnap.exists()) {
      existingPrivCreatedAt = privSnap.data()?.createdAt || null;
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, privPath);
  }

  const privateDoc: Record<string, any> = {
    uid,
    email,
    displayName,
    photoURL,
    hideFromDirectory,
    visibility,
    fieldVisibility,
    identity,
    contact,
    residence,
    education,
    academics,
    biotech,
    sports,
    signature,
    createdAt: existingPrivCreatedAt || serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(privRef, privateDoc);
  } catch (error) {
    handleFirestoreError(error, existingPrivCreatedAt ? OperationType.UPDATE : OperationType.CREATE, privPath);
  }

  const pubRef = doc(db, 'profiles_public', uid);
  const pubPath = `profiles_public/${uid}`;
  let existingPubCreatedAt: any = null;
  try {
    const pubSnap = await getDoc(pubRef);
    if (pubSnap.exists()) {
      existingPubCreatedAt = pubSnap.data()?.createdAt || null;
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, pubPath);
  }

  if (hideFromDirectory) {
    if (existingPubCreatedAt) {
      try {
        await deleteDoc(pubRef);
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, pubPath);
      }
    }
    return { ok: true, publicSectorsCount: 0, hiddenFromDirectory: true };
  }

  const filterSector = (sec: ProfileSectorKey, mapObj: Record<string, any>) => {
    const out: Record<string, any> = {};
    for (const [k, v] of Object.entries(mapObj)) {
      if (sec === 'identity' && k === 'nidNumber' && mapObj.provideNid !== 'Yes') continue;
      if (isFieldPublic(sec, k)) out[k] = v;
    }
    return out;
  };

  const pubIdentity = filterSector('identity', identity);
  pubIdentity.verifiedSust = verifiedSust;
  const pubContact = filterSector('contact', contact);
  const pubResidence = filterSector('residence', residence);
  const pubEducation = filterSector('education', education);
  const pubAcademics = filterSector('academics', academics);
  const pubBiotech = filterSector('biotech', biotech);
  const pubSports = filterSector('sports', sports);
  const sigPublic = isFieldPublic('signature', 'svgPath') && Boolean(signature.svgPath);

  // Batch-shared directory fields always projected for signed-in verified batchmates
  if (identity.regNumber) pubIdentity.regNumber = identity.regNumber;
  const bday = formatBirthdayMonthDay(identity.dob);
  if (bday.monthDay) {
    pubIdentity.dobMonthDay = bday.monthDay;
    pubIdentity.dobMonth = bday.dobMonth;
    pubIdentity.dobDay = bday.dobDay;
  }

  if (education.altUniversity) pubEducation.altUniversity = education.altUniversity;
  if (education.altUniversityCustom) pubEducation.altUniversityCustom = education.altUniversityCustom;
  if (education.altSubject) pubEducation.altSubject = education.altSubject;
  if (education.altSubjectCustom) pubEducation.altSubjectCustom = education.altSubjectCustom;

  if (Array.isArray(academics.helpAreas) && academics.helpAreas.length) {
    pubAcademics.helpAreas = academics.helpAreas;
  }

  if (biotech.emergencyVolunteer) pubBiotech.emergencyVolunteer = biotech.emergencyVolunteer;
  if (biotech.favBacteria) pubBiotech.favBacteria = biotech.favBacteria;
  if (biotech.favBacteriaCustom) pubBiotech.favBacteriaCustom = biotech.favBacteriaCustom;
  if (biotech.favVirus) pubBiotech.favVirus = biotech.favVirus;
  if (biotech.favVirusCustom) pubBiotech.favVirusCustom = biotech.favVirusCustom;
  if (biotech.favFungus) pubBiotech.favFungus = biotech.favFungus;
  if (biotech.favFungusCustom) pubBiotech.favFungusCustom = biotech.favFungusCustom;
  if (biotech.favHangout) pubBiotech.favHangout = biotech.favHangout;
  if (biotech.favHangoutCustom) pubBiotech.favHangoutCustom = biotech.favHangoutCustom;

  for (const sk of [
    'interestedInSports',
    'cricketRole',
    'cricketBattingPos',
    'partTimeBowler',
    'partTimeBowlingStyle',
    'cricketBowlerType',
    'cricketBowlingArm',
    'footballPosition',
  ]) {
    if (sports[sk]) pubSports[sk] = sports[sk];
  }

  const publicSectors: ProfileSectorKey[] = [];
  if (Object.keys(pubIdentity).length) publicSectors.push('identity');
  if (Object.keys(pubContact).length) publicSectors.push('contact');
  if (Object.keys(pubResidence).length) publicSectors.push('residence');
  if (Object.keys(pubEducation).length) publicSectors.push('education');
  if (Object.keys(pubAcademics).length) publicSectors.push('academics');
  if (Object.keys(pubBiotech).length) publicSectors.push('biotech');
  if (Object.keys(pubSports).length) publicSectors.push('sports');
  if (sigPublic) publicSectors.push('signature');

  const publicDoc: Record<string, any> = {
    uid,
    displayName,
    nickname: isFieldPublic('identity', 'nickname') ? String(identity.nickname || '').slice(0, 80) : '',
    photoURL: isFieldPublic('identity', 'photoURL') ? photoURL : '',
    publicSectors,
    createdAt: existingPubCreatedAt || serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  if (Object.keys(pubIdentity).length) {
    publicDoc.identity = pubIdentity;
    if (isFieldPublic('identity', 'bloodGroup') && identity.bloodGroup) {
      publicDoc.bloodGroup = String(identity.bloodGroup).slice(0, 16);
    }
  }
  if (Object.keys(pubContact).length) publicDoc.contact = pubContact;
  if (Object.keys(pubResidence).length) publicDoc.residence = pubResidence;
  if (Object.keys(pubEducation).length) publicDoc.education = pubEducation;
  if (Object.keys(pubAcademics).length) {
    publicDoc.academics = pubAcademics;
    if (isFieldPublic('academics', 'tuitionStatus') && academics.tuitionStatus) {
      publicDoc.tuitionStatus = String(academics.tuitionStatus).slice(0, 60);
    }
  }
  if (Object.keys(pubBiotech).length) {
    publicDoc.biotech = pubBiotech;
    if (isFieldPublic('biotech', 'batchRole') && biotech.batchRole) {
      publicDoc.batchRole = String(biotech.batchRole).slice(0, 80);
    }
    if (biotech.emergencyVolunteer) {
      publicDoc.emergencyVolunteer = String(biotech.emergencyVolunteer).slice(0, 60);
    }
  }
  if (Object.keys(pubSports).length) publicDoc.sports = pubSports;
  if (sigPublic) publicDoc.signature = signature;

  try {
    await setDoc(pubRef, publicDoc);
  } catch (error) {
    handleFirestoreError(error, existingPubCreatedAt ? OperationType.UPDATE : OperationType.CREATE, pubPath);
  }

  return { ok: true, publicSectorsCount: publicSectors.length, hiddenFromDirectory: false };
}

function isBatchEmailDomain(email?: string): boolean {
  const em = String(email || '').trim().toLowerCase();
  return /^[^@]+@(student\.)?sust\.edu$/.test(em);
}

const BOOTSTRAPPED_ADMIN_EMAIL = 'ovimanisanto93@gmail.com';

export interface AccessRequestRecord {
  uid: string;
  email: string;
  displayName: string;
  fullName: string;
  regNumber: string;
  note: string;
  photoURL: string;
  status: 'pending' | 'approved' | 'rejected';
  adminNote: string;
  reviewedByUid: string;
  createdAt?: any;
  updatedAt?: any;
}

async function getOwnAccessRequest(): Promise<AccessRequestRecord | null> {
  if (!currentUser || !currentUser.emailVerified) return null;
  const path = `access_requests/${currentUser.uid}`;
  try {
    const snap = await getDoc(doc(db, 'access_requests', currentUser.uid));
    if (!snap.exists()) return null;
    const d = snap.data() as Record<string, any>;
    return {
      uid: String(d.uid || currentUser.uid),
      email: String(d.email || currentUser.email || '').toLowerCase(),
      displayName: String(d.displayName || ''),
      fullName: String(d.fullName || ''),
      regNumber: String(d.regNumber || ''),
      note: String(d.note || ''),
      photoURL: sanitizeImgUrl(d.photoURL),
      status: d.status === 'approved' ? 'approved' : d.status === 'rejected' ? 'rejected' : 'pending',
      adminNote: String(d.adminNote || ''),
      reviewedByUid: String(d.reviewedByUid || ''),
      createdAt: d.createdAt || null,
      updatedAt: d.updatedAt || null,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

async function submitAccessRequest(input: { fullName?: string; regNumber?: string; note?: string }) {
  if (!currentUser || !currentUser.emailVerified) {
    throw new Error('Verified Google Sign-In is required.');
  }
  const uid = currentUser.uid;
  const email = String(currentUser.email || '').trim().toLowerCase();
  if (!email) throw new Error('Verified email address is required.');

  const fullName = String(input?.fullName || currentUser.displayName || email.split('@')[0] || '')
    .trim()
    .slice(0, 120);
  if (!fullName) {
    throw new Error('Full Name is required.');
  }
  const regNumber = String(input?.regNumber || '').trim().slice(0, 40);
  const note = String(input?.note || '').trim().slice(0, 240);
  const displayName = String(currentUser.displayName || fullName).trim().slice(0, 120);
  const photoURL = sanitizeImgUrl(currentUser.photoURL);

  const reqRef = doc(db, 'access_requests', uid);
  const path = `access_requests/${uid}`;

  let existsAlready = false;
  try {
    const snap = await getDoc(reqRef);
    existsAlready = snap.exists();
    if (existsAlready && snap.data()?.status === 'approved') {
      return { ok: true, status: 'approved' as const };
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }

  try {
    if (!existsAlready) {
      await setDoc(reqRef, {
        uid,
        email,
        displayName,
        fullName,
        regNumber,
        note,
        photoURL,
        status: 'pending',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(reqRef, {
        displayName,
        fullName,
        regNumber,
        note,
        photoURL,
        status: 'pending',
        updatedAt: serverTimestamp(),
      });
    }
    return { ok: true, status: 'pending' as const };
  } catch (error) {
    handleFirestoreError(error, existsAlready ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

function isMissingIndexError(error: unknown): boolean {
  const code = String((error as any)?.code || '').toLowerCase();
  const msg = String((error as any)?.message || error || '').toLowerCase();
  return code === 'failed-precondition' || msg.includes('requires an index') || msg.includes('failed-precondition');
}

function getTimestampMillis(val: any): number {
  if (!val) return 0;
  if (typeof val.toMillis === 'function') return val.toMillis();
  if (typeof val.seconds === 'number') return val.seconds * 1000;
  const parsed = Date.parse(String(val));
  return Number.isFinite(parsed) ? parsed : 0;
}

async function listAccessRequests(): Promise<AccessRequestRecord[]> {
  if (!currentUser || !currentUser.emailVerified) return [];
  const path = 'access_requests';
  const mapSnap = (snap: any): AccessRequestRecord[] =>
    snap.docs.map((d: any) => {
      const data = d.data() as Record<string, any>;
      return {
        uid: String(data.uid || d.id),
        email: String(data.email || '').toLowerCase(),
        displayName: String(data.displayName || ''),
        fullName: String(data.fullName || data.displayName || ''),
        regNumber: String(data.regNumber || ''),
        note: String(data.note || ''),
        photoURL: sanitizeImgUrl(data.photoURL),
        status: data.status === 'approved' ? 'approved' : data.status === 'rejected' ? 'rejected' : 'pending',
        adminNote: String(data.adminNote || ''),
        reviewedByUid: String(data.reviewedByUid || ''),
        createdAt: data.createdAt || null,
        updatedAt: data.updatedAt || null,
      };
    });
  try {
    const q = query(collection(db, 'access_requests'), orderBy('updatedAt', 'desc'), limit(150));
    const snap = await getDocs(q);
    return mapSnap(snap);
  } catch (error) {
    if (isMissingIndexError(error)) {
      try {
        const fallbackSnap = await getDocs(query(collection(db, 'access_requests'), limit(150)));
        return mapSnap(fallbackSnap).sort(
          (a, b) => getTimestampMillis(b.updatedAt) - getTimestampMillis(a.updatedAt)
        );
      } catch (fallbackErr) {
        handleFirestoreError(fallbackErr, OperationType.LIST, path);
      }
    }
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

async function reviewAccessRequest(
  targetUid: string,
  targetEmail: string,
  decision: 'approved' | 'rejected',
  adminNote = ''
) {
  if (!currentUser || !currentUser.emailVerified) {
    throw new Error('Firebase Google Admin sign-in is required.');
  }
  const uid = String(targetUid || '').trim();
  const email = String(targetEmail || '').trim().toLowerCase();
  if (!uid || !email) throw new Error('Target UID and email are required.');

  const noteClean = String(adminNote || '').trim().slice(0, 200);
  const reqRef = doc(db, 'access_requests', uid);
  const reqPath = `access_requests/${uid}`;

  if (decision === 'approved') {
    const allowRef = doc(db, 'allowed_emails', email);
    let allowExists = false;
    try {
      const allowSnap = await getDoc(allowRef);
      allowExists = allowSnap.exists();
    } catch (_) {}

    try {
      const batch = writeBatch(db);
      if (!allowExists) {
        batch.set(allowRef, {
          email,
          note: (noteClean || `Approved request (${uid})`).slice(0, 160),
          addedByUid: currentUser.uid,
          createdAt: serverTimestamp(),
        });
      }
      batch.update(reqRef, {
        status: 'approved',
        adminNote: noteClean,
        reviewedByUid: currentUser.uid,
        updatedAt: serverTimestamp(),
      });
      await batch.commit();
      return { ok: true, status: 'approved' as const, email };
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, reqPath);
    }
  } else {
    try {
      await updateDoc(reqRef, {
        status: 'rejected',
        adminNote: noteClean,
        reviewedByUid: currentUser.uid,
        updatedAt: serverTimestamp(),
      });
      return { ok: true, status: 'rejected' as const, email };
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, reqPath);
    }
  }
}

async function checkBatchAccess(): Promise<{
  allowed: boolean;
  reason: 'sust' | 'allowlisted' | 'admin' | 'denied' | 'unverified' | 'signed_out';
  email: string;
  requestStatus?: 'none' | 'pending' | 'approved' | 'rejected';
  request?: AccessRequestRecord | null;
}> {
  if (!currentUser) {
    return { allowed: false, reason: 'signed_out', email: '', requestStatus: 'none', request: null };
  }
  const email = String(currentUser.email || '').trim().toLowerCase();
  if (!currentUser.emailVerified || !email) {
    return { allowed: false, reason: 'unverified', email, requestStatus: 'none', request: null };
  }
  if (isBatchEmailDomain(email)) {
    return { allowed: true, reason: 'sust', email, requestStatus: 'none', request: null };
  }
  if (email === BOOTSTRAPPED_ADMIN_EMAIL) {
    return { allowed: true, reason: 'admin', email, requestStatus: 'approved', request: null };
  }
  try {
    const allowSnap = await getDoc(doc(db, 'allowed_emails', email));
    if (allowSnap.exists()) {
      return { allowed: true, reason: 'allowlisted', email, requestStatus: 'approved', request: null };
    }
  } catch (_) {}
  try {
    const adminSnap = await getDoc(doc(db, 'admins', currentUser.uid));
    if (adminSnap.exists()) {
      return { allowed: true, reason: 'admin', email, requestStatus: 'approved', request: null };
    }
  } catch (_) {}

  let req: AccessRequestRecord | null = null;
  try {
    req = await getOwnAccessRequest();
  } catch (_) {}

  return {
    allowed: false,
    reason: 'denied',
    email,
    requestStatus: req ? req.status : 'none',
    request: req,
  };
}

async function listAllowedEmails(): Promise<Array<{ id: string; email: string; note: string; addedByUid: string }>> {
  if (!currentUser || !currentUser.emailVerified) return [];
  const path = 'allowed_emails';
  const mapSnap = (snap: any) =>
    snap.docs.map((d: any) => {
      const data = d.data() as Record<string, any>;
      return {
        id: d.id,
        email: String(data.email || d.id),
        note: String(data.note || ''),
        addedByUid: String(data.addedByUid || ''),
        _ts: getTimestampMillis(data.createdAt),
      };
    });
  try {
    const q = query(collection(db, 'allowed_emails'), orderBy('createdAt', 'desc'), limit(200));
    const snap = await getDocs(q);
    return mapSnap(snap).map(({ _ts, ...rest }: any) => rest);
  } catch (error) {
    if (isMissingIndexError(error)) {
      try {
        const fallbackSnap = await getDocs(query(collection(db, 'allowed_emails'), limit(200)));
        return mapSnap(fallbackSnap)
          .sort((a: any, b: any) => b._ts - a._ts)
          .map(({ _ts, ...rest }: any) => rest);
      } catch (fallbackErr) {
        handleFirestoreError(fallbackErr, OperationType.LIST, path);
      }
    }
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

async function addAllowedEmail(rawEmail: string, note = '') {
  if (!currentUser || !currentUser.emailVerified) {
    throw new Error('Firebase Google Admin sign-in is required.');
  }
  const email = String(rawEmail || '').trim().toLowerCase();
  if (!/^[a-z0-9._%+\-]+@[a-z0-9.\-]+\.[a-z]{2,}$/.test(email) || email.length > 160) {
    throw new Error('Valid email address is required.');
  }
  const path = `allowed_emails/${email}`;
  try {
    await setDoc(doc(db, 'allowed_emails', email), {
      email,
      note: String(note || '').trim().slice(0, 160),
      addedByUid: currentUser.uid,
      createdAt: serverTimestamp(),
    });
    return { ok: true, email };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

async function removeAllowedEmail(rawEmail: string) {
  if (!currentUser || !currentUser.emailVerified) {
    throw new Error('Firebase Google Admin sign-in is required.');
  }
  const email = String(rawEmail || '').trim().toLowerCase();
  if (!email) throw new Error('Email is required.');
  const path = `allowed_emails/${email}`;
  try {
    await deleteDoc(doc(db, 'allowed_emails', email));
    return { ok: true, email };
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

async function listBatchProfiles(): Promise<Record<string, any>[]> {
  if (!currentUser || !currentUser.emailVerified) return [];
  const path = 'profiles_public';
  try {
    const q = query(collection(db, 'profiles_public'), orderBy('updatedAt', 'desc'), limit(120));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  } catch (error) {
    if (isMissingIndexError(error)) {
      try {
        const fallbackSnap = await getDocs(query(collection(db, 'profiles_public'), limit(120)));
        return fallbackSnap.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .sort((a: any, b: any) => getTimestampMillis(b.updatedAt) - getTimestampMillis(a.updatedAt));
      } catch (fallbackErr) {
        handleFirestoreError(fallbackErr, OperationType.LIST, path);
      }
    }
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

(window as any).GEBAuth = {
  signInWithGoogle,
  signOut,
  getIdToken,
  getUser,
  onChange,
  onSyncChange,
  getSyncState,
  syncNow: pushWorkspace,
  publishHubSnapshot,
  fetchHubSnapshot,
  subscribeHubSnapshot,
  loadOwnProfile,
  saveStudentProfile,
  listBatchProfiles,
  isBatchEmailDomain,
  checkBatchAccess,
  getOwnAccessRequest,
  submitAccessRequest,
  listAccessRequests,
  reviewAccessRequest,
  listAllowedEmails,
  addAllowedEmail,
  removeAllowedEmail,
};
