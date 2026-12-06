/* GENESIS 22: Today Strip (#todayStrip) + Student Planner (#plMount) */
(function () {
  'use strict';
  const KEY = 'geb_planner_v1';
  const DAYS_BN = ['রবিবার', 'সোমবার', 'মঙ্গলবার', 'বুধবার', 'বৃহস্পতিবার', 'শুক্রবার', 'শনিবার'];
  const DAYS_EN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const MON_BN = ['জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'];
  const MON_EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const bn = n => String(n).replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[d]);
  const getLang = () => (window.GEBShell && window.GEBShell.getLang ? window.GEBShell.getLang() : (document.documentElement.getAttribute('lang') === 'bn' ? 'bn' : 'en'));
  const tr = (enTxt, bnTxt) => (getLang() === 'bn' ? bnTxt : enTxt);
  const fmtN = n => (getLang() === 'bn' ? bn(n) : String(n));

  function presetLabel(mins) {
    if (mins === 50) return tr('Deep Work', 'ডিপ ওয়ার্ক');
    if (mins === 5) return tr('Short Break', 'ছোট বিরতি');
    if (mins === 15) return tr('Long Break', 'দীর্ঘ বিরতি');
    return tr('Focus Session', 'ফোকাস সেশন');
  }

  function isoToday() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function fmtClock(sec) {
    const s = Math.max(0, Math.floor(sec));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return fmtN(`${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`);
  }

  function loadState() {
    const today = isoToday();
    try {
      const s = JSON.parse(localStorage.getItem(KEY)) || {};
      const focus = (s.focus && s.focus.date === today)
        ? { date: today, count: Number(s.focus.count) || 0 }
        : { date: today, count: 0 };
      return {
        exams: Array.isArray(s.exams) ? s.exams : [],
        att: (s.att && typeof s.att === 'object') ? s.att : {},
        tasks: Array.isArray(s.tasks) ? s.tasks : [],
        focus
      };
    } catch (_) {
      return { exams: [], att: {}, tasks: [], focus: { date: today, count: 0 } };
    }
  }

  function saveState(st) {
    try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (_) {}
  }

  function chime() {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      const ctx = new AC();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.18);
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.45);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.46);
    } catch (_) {}
  }

  function startPlanner(D) {
    if (window.__gebPlannerTick) {
      clearInterval(window.__gebPlannerTick);
      window.__gebPlannerTick = null;
    }

    const strip = document.getElementById('todayStrip');
    const mount = document.getElementById('plMount');
    const sem = (D.curriculum || []).find(s => s.y === 1 && s.s === 2) || (D.curriculum || [])[0];
    const courses = sem ? sem.courses : [];
    const rt = D.routine;
    let st = loadState();
    let taskFilter = 'all';

    const timer = {
      mode: 25,
      total: 25 * 60,
      rem: 25 * 60,
      running: false
    };

    function notifyExternal() {
      try { window.dispatchEvent(new CustomEvent('geb:planner-updated', { detail: { source: 'planner' } })); } catch (_) {}
    }

    function syncTimerDom() {
      if (!mount) return;
      const disp = mount.querySelector('[data-pl-timer]');
      const bar = mount.querySelector('[data-pl-tbar]');
      const btn = mount.querySelector('[data-pl-tbtn]');
      const fcnt = mount.querySelector('[data-pl-fcount]');
      const modeEl = mount.querySelector('[data-pl-tmode]');
      if (disp) disp.textContent = fmtClock(timer.rem);
      if (bar) {
        const pct = timer.total ? Math.round(((timer.total - timer.rem) / timer.total) * 100) : 0;
        bar.style.width = `${Math.min(100, Math.max(0, pct))}%`;
      }
      if (btn) btn.textContent = timer.running ? tr('Pause', 'বিরতি') : (timer.rem < timer.total && timer.rem > 0 ? tr('Resume', 'চালিয়ে যান') : tr('Start', 'শুরু করুন'));
      if (modeEl) modeEl.textContent = presetLabel(timer.mode);
      if (fcnt) fcnt.textContent = tr(`Completed today: ${st.focus.count} session${st.focus.count === 1 ? '' : 's'}`, `আজ সম্পন্ন: ${bn(st.focus.count)}টি সেশন`);
    }

    function stopTimer() {
      timer.running = false;
      if (window.__gebPlannerTick) {
        clearInterval(window.__gebPlannerTick);
        window.__gebPlannerTick = null;
      }
    }

    function tickTimer() {
      if (!timer.running) return;
      if (timer.rem > 0) {
        timer.rem -= 1;
        syncTimerDom();
      }
      if (timer.rem <= 0) {
        stopTimer();
        chime();
        const today = isoToday();
        if (st.focus.date !== today) st.focus = { date: today, count: 0 };
        if (timer.mode >= 25) {
          st.focus.count += 1;
          saveState(st);
          notifyExternal();
        }
        timer.rem = timer.total;
        syncTimerDom();
        if (window.__gebToast) window.__gebToast(tr(`${presetLabel(timer.mode)} completed!`, `${presetLabel(timer.mode)} সম্পন্ন হয়েছে!`));
      }
    }

    function startOrPauseTimer() {
      if (timer.running) {
        stopTimer();
        syncTimerDom();
      } else {
        timer.running = true;
        if (!window.__gebPlannerTick) {
          window.__gebPlannerTick = setInterval(tickTimer, 1000);
        }
        syncTimerDom();
      }
    }

    function setPreset(mins) {
      stopTimer();
      timer.mode = mins;
      timer.total = mins * 60;
      timer.rem = mins * 60;
      if (mount) {
        mount.querySelectorAll('[data-timer-preset]').forEach(b => {
          b.setAttribute('aria-pressed', String(Number(b.dataset.timerPreset) === mins));
        });
      }
      syncTimerDom();
    }

    function todaySummary() {
      const now = new Date();
      const dateStr = getLang() === 'bn'
        ? `আজ, ${DAYS_BN[now.getDay()]}, ${bn(now.getDate())} ${MON_BN[now.getMonth()]} ${bn(now.getFullYear())}`
        : `Today, ${DAYS_EN[now.getDay()]}, ${now.getDate()} ${MON_EN[now.getMonth()]} ${now.getFullYear()}`;
      const todayIso = isoToday();
      const daySlots = rt && Array.isArray(rt.slots) ? rt.slots.filter(x => x[0] === now.getDay()) : [];
      const calEv = window.GEBCal && window.GEBCal.evOn ? window.GEBCal.evOn(todayIso) : [];
      let classTitle = tr('View Class Routine', 'ক্লাস রুটিন দেখুন'), classSub = tr('No scheduled classes today.', 'আজ কোনো নির্ধারিত ক্লাস নেই।');
      if (calEv.length) {
        classTitle = calEv[0].t;
        classSub = tr('Holiday on the academic calendar today.', 'একাডেমিক ক্যালেন্ডার অনুযায়ী আজ ছুটি।');
      } else if (daySlots.length) {
        classTitle = tr(`${daySlots.length} class${daySlots.length > 1 ? 'es' : ''} today`, `আজ ${bn(daySlots.length)}টি ক্লাস আছে`);
        classSub = daySlots.map(s => `${s[3]} (${fmtN(s[1])})`).join(' · ');
      } else if (!rt || !rt.slots) {
        classTitle = tr('Add Class Routine', 'ক্লাস রুটিন যোগ করুন');
        classSub = tr('Your scheduled classes for today will appear here.', 'আজ কোন ক্লাস, কখন, সেটা এখানেই দেখাবে।');
      }

      const upcomingExams = st.exams
        .filter(e => e.date >= todayIso)
        .sort((a, b) => a.date.localeCompare(b.date));
      const pendingTasks = st.tasks.filter(t => !t.done).length;
      let exTitle = tr('No upcoming exams added', 'কোনো পরীক্ষা যোগ করা নেই');
      let exSub = pendingTasks
        ? tr(`${pendingTasks} study task${pendingTasks > 1 ? 's' : ''} pending`, `${bn(pendingTasks)}টি স্টাডি টাস্ক বাকি আছে`)
        : tr('Add CT or final dates to track your countdown.', 'CT বা ফাইনালের তারিখ দিলে কাউন্টডাউন চলবে।');
      if (upcomingExams.length) {
        const nx = upcomingExams[0];
        const diff = Math.round((new Date(nx.date + 'T00:00:00') - new Date(todayIso + 'T00:00:00')) / 86400000);
        exTitle = `${nx.title} — ${diff === 0 ? tr('Today!', 'আজ!') : tr(`${diff} day${diff > 1 ? 's' : ''} left`, `${bn(diff)} দিন বাকি`)}`;
        exSub = `${nx.course ? nx.course + ' · ' : ''}${nx.date}${pendingTasks ? ' · ' + tr(`${pendingTasks} task${pendingTasks > 1 ? 's' : ''} left`, `${bn(pendingTasks)}টি টাস্ক বাকি`) : ''}`;
      }

      if (strip) {
        strip.innerHTML = `<div class="wrap"><div class="pl-ts">
          <div class="pl-ts-col"><div class="pl-ts-k">${esc(dateStr)}</div><div class="pl-ts-v">${esc(classTitle)}</div><div class="pl-ts-s">${esc(classSub)}</div></div>
          <div class="pl-ts-col"><div class="pl-ts-k">${esc(tr('Next Exam & Tasks', 'পরের পরীক্ষা ও টাস্ক'))}</div><div class="pl-ts-v">${esc(exTitle)}</div><div class="pl-ts-s">${esc(exSub)}</div></div>
          <a class="btn pri sm" href="#planner">${esc(tr('Open Planner', 'প্ল্যানার খুলুন'))}</a>
        </div></div>`;
      }
    }

    function renderPlanner() {
      if (!mount) return;
      const todayIso = isoToday();
      if (st.focus.date !== todayIso) st.focus = { date: todayIso, count: 0 };

      const courseOpts = `<option value="">${esc(tr('General / All', 'সাধারণ / সব'))}</option>${courses.map(c => `<option value="${esc(c.code)}">${esc(c.code)} — ${esc(c.title)}</option>`).join('')}`;

      // 1. Focus Timer Card
      const tPct = timer.total ? Math.round(((timer.total - timer.rem) / timer.total) * 100) : 0;
      const focusHtml = `<section class="pl-card pl-timer-card">
        <div class="pl-hd">
          <div>
            <h3>${esc(tr('Study Focus Timer', 'স্টাডি ফোকাস টাইমার'))}</h3>
            <span class="pl-sub" data-pl-fcount>${esc(tr(`Completed today: ${st.focus.count} session${st.focus.count === 1 ? '' : 's'}`, `আজ সম্পন্ন: ${bn(st.focus.count)}টি সেশন`))}</span>
          </div>
          <div class="rt-seg" role="group" aria-label="${esc(tr('Focus presets', 'ফোকাস প্রিসেট'))}">
            <button type="button" data-timer-preset="25" aria-pressed="${timer.mode === 25}">${esc(tr('25m', '২৫ মি.'))}</button>
            <button type="button" data-timer-preset="50" aria-pressed="${timer.mode === 50}">${esc(tr('50m', '৫০ মি.'))}</button>
            <button type="button" data-timer-preset="5" aria-pressed="${timer.mode === 5}">${esc(tr('5m', '৫ মি.'))}</button>
            <button type="button" data-timer-preset="15" aria-pressed="${timer.mode === 15}">${esc(tr('15m', '১৫ মি.'))}</button>
          </div>
        </div>
        <div class="pl-timer-box">
          <div class="pl-timer-meta"><span data-pl-tmode>${esc(presetLabel(timer.mode))}</span><span>${esc(tr(`${timer.mode} min`, `${bn(timer.mode)} মিনিট`))}</span></div>
          <div class="pl-timer-disp" data-pl-timer>${fmtClock(timer.rem)}</div>
          <div class="pl-timer-track"><div class="pl-timer-bar" data-pl-tbar style="width:${Math.min(100, Math.max(0, tPct))}%"></div></div>
          <div class="frow" style="justify-content:center;margin-top:14px">
            <button type="button" class="btn pri sm" data-pl-tbtn>${esc(timer.running ? tr('Pause', 'বিরতি') : (timer.rem < timer.total && timer.rem > 0 ? tr('Resume', 'চালিয়ে যান') : tr('Start', 'শুরু করুন')))}</button>
            <button type="button" class="btn ghost sm" data-pl-treset>${esc(tr('Reset', 'রিসেট'))}</button>
          </div>
        </div>
      </section>`;

      // 2. Tasks / Assignment Checklist Card
      const allTasks = st.tasks || [];
      const doneCount = allTasks.filter(t => t.done).length;
      const visibleTasks = allTasks.filter(t => taskFilter === 'all' ? true : (taskFilter === 'todo' ? !t.done : t.done));
      const taskRows = visibleTasks.length
        ? `<ul class="pl-task-list">${visibleTasks.map(t => {
            const meta = [t.course || '', t.due ? tr('Due: ', 'শেষ তারিখ: ') + t.due : '', t.prio === 'high' ? tr('Urgent', 'জরুরি') : ''].filter(Boolean).join(' · ');
            return `<li class="pl-task-item${t.done ? ' done' : ''}${t.prio === 'high' && !t.done ? ' high' : ''}">
              <label class="pl-task-chk">
                <input type="checkbox" data-task-chk="${esc(t.id)}" ${t.done ? 'checked' : ''}>
                <span class="pl-task-txt"><b>${esc(t.title)}</b>${meta ? `<small>${esc(meta)}</small>` : ''}</span>
              </label>
              <button type="button" class="btn ghost sm" data-task-del="${esc(t.id)}" aria-label="${esc(tr('Delete task', 'টাস্ক মুছুন'))}">×</button>
            </li>`;
          }).join('')}</ul>`
        : `<p class="count" style="margin:12px 0 0">${esc(allTasks.length ? tr('No tasks in this filter.', 'এই ফিল্টারে কোনো টাস্ক নেই।') : tr('Add assignments, lab reports, or study checklist items.', 'অ্যাসাইনমেন্ট, ল্যাব রিপোর্ট বা পড়ার তালিকা যোগ করুন।'))}</p>`;

      const tasksHtml = `<section class="pl-card">
        <div class="pl-hd">
          <div>
            <h3>${esc(tr('Assignments & Study Tasks', 'অ্যাসাইনমেন্ট ও স্টাডি টাস্ক'))}</h3>
            <span class="pl-sub">${esc(tr(`${doneCount} / ${allTasks.length} done`, `${bn(doneCount)} / ${bn(allTasks.length)} সম্পন্ন`))}</span>
          </div>
          <div class="rt-seg" role="group" aria-label="${esc(tr('Task filter', 'টাস্ক ফিল্টার'))}">
            <button type="button" data-task-filt="all" aria-pressed="${taskFilter === 'all'}">${esc(tr('All', 'সব'))}</button>
            <button type="button" data-task-filt="todo" aria-pressed="${taskFilter === 'todo'}">${esc(tr('Todo', 'বাকি'))}</button>
            <button type="button" data-task-filt="done" aria-pressed="${taskFilter === 'done'}">${esc(tr('Done', 'সম্পন্ন'))}</button>
          </div>
        </div>
        <form id="plTaskForm" class="pl-task-form">
          <input class="fld" id="plTaskTitle" type="text" placeholder="${esc(tr('e.g., Submit Lab Report 03', 'যেমন: ল্যাব রিপোর্ট-০৩ জমা'))}" required>
          <select class="fld" id="plTaskCourse" aria-label="${esc(tr('Course', 'কোর্স'))}">${courseOpts}</select>
          <input class="fld" id="plTaskDue" type="date" aria-label="${esc(tr('Due date', 'শেষ তারিখ'))}">
          <select class="fld" id="plTaskPrio" aria-label="${esc(tr('Priority', 'গুরুত্ব'))}">
            <option value="normal">${esc(tr('Normal', 'সাধারণ'))}</option>
            <option value="high">${esc(tr('Urgent', 'জরুরি'))}</option>
          </select>
          <button type="submit" class="btn ink sm">${esc(tr('Add', 'যোগ করুন'))}</button>
        </form>
        ${taskRows}
      </section>`;

      // 3. Exam Countdown Card
      const exams = [...st.exams].sort((a, b) => a.date.localeCompare(b.date));
      const examRows = exams.length
        ? `<ul class="pl-list">${exams.map((ex, i) => {
            const diff = Math.round((new Date(ex.date + 'T00:00:00') - new Date(todayIso + 'T00:00:00')) / 86400000);
            const badge = diff < 0 ? tr('Ended', 'শেষ') : diff === 0 ? tr('Today!', 'আজ!') : tr(`${diff}d left`, `${bn(diff)} দিন বাকি`);
            return `<li class="pl-item"><div><b>${esc(ex.title)}</b><small>${esc(ex.course || tr('General', 'সাধারণ'))} · ${esc(ex.date)}</small></div>
              <div class="frow"><span class="pl-ex-rem${diff <= 3 && diff >= 0 ? ' sig' : ''}">${esc(badge)}</span>
              <button type="button" class="btn ghost sm" data-ex-del="${i}" aria-label="${esc(tr('Delete exam', 'পরীক্ষা মুছুন'))}">×</button></div></li>`;
          }).join('')}</ul>`
        : `<p class="count" style="margin:12px 0 0">${esc(tr('No exam dates added yet.', 'এখনো কোনো পরীক্ষার তারিখ যোগ করা হয়নি।'))}</p>`;

      const examsHtml = `<section class="pl-card">
        <div class="pl-hd"><h3>${esc(tr('Exam Countdown', 'পরীক্ষার কাউন্টডাউন'))}</h3><span class="pl-sub">${esc(tr(`${exams.filter(e => e.date >= todayIso).length} upcoming`, `${bn(exams.filter(e => e.date >= todayIso).length)}টি আসন্ন`))}</span></div>
        <form id="plExForm" class="pl-ex-form">
          <input class="fld" id="plExTitle" type="text" placeholder="${esc(tr('e.g., CT-1 (Biochemistry)', 'যেমন: CT-1 (Biochemistry)'))}" required>
          <select class="fld" id="plExCourse" aria-label="${esc(tr('Course', 'কোর্স'))}">${courseOpts}</select>
          <input class="fld" id="plExDate" type="date" required aria-label="${esc(tr('Exam date', 'পরীক্ষার তারিখ'))}">
          <button type="submit" class="btn ink sm">${esc(tr('Add', 'যোগ করুন'))}</button>
        </form>
        ${examRows}
      </section>`;

      // 4. Attendance Tracker with 75% Rule Advisor & Progress Rings
      const RING_R = 18;
      const RING_C = 2 * Math.PI * RING_R;
      const attRows = courses.map(c => {
        const rec = st.att[c.code] || { p: 0, t: 0 };
        const pct = rec.t ? Math.round((rec.p / rec.t) * 100) : 100;
        const isWarn = rec.t > 0 && pct < 75;
        const dashOff = (RING_C * (1 - (rec.t ? pct : 0) / 100)).toFixed(2);
        let advice = tr('No classes tracked yet', 'এখনো ক্লাস হিসাব শুরু হয়নি');
        let tone = '';
        if (rec.t > 0) {
          if (pct < 75) {
            const need = Math.max(1, Math.ceil(3 * rec.t - 4 * rec.p));
            advice = tr(
              `Attend ${need} more consecutive class${need > 1 ? 'es' : ''} to reach 75%`,
              `৭৫% পূর্ণ করতে পরপর আরও ${bn(need)}টি ক্লাস করতে হবে`
            );
            tone = 'warn';
          } else {
            const bunk = Math.floor((4 * rec.p - 3 * rec.t) / 3);
            advice = bunk > 0
              ? tr(`Safe at 75%+ · Can miss ${bunk} class${bunk > 1 ? 'es' : ''}`, `৭৫%+ নিরাপদ · আরও ${bn(bunk)}টি ক্লাস মিস করার সুযোগ আছে`)
              : tr('Right at 75% threshold — attend next class', 'ঠিক ৭৫% সীমায় আছেন — পরের ক্লাস মিস করবেন না');
            tone = 'good';
          }
        }
        return `<div class="pl-att-row">
          <div class="pl-att-wrap">
            <div class="pl-att-ring${isWarn ? ' warn' : ' good'}" aria-hidden="true">
              <svg viewBox="0 0 44 44" width="44" height="44">
                <circle class="ring-bg" cx="22" cy="22" r="${RING_R}" />
                <circle class="ring-fg" cx="22" cy="22" r="${RING_R}" stroke-dasharray="${RING_C.toFixed(2)}" stroke-dashoffset="${dashOff}" />
              </svg>
              <span>${rec.t ? fmtN(pct) + '%' : '—'}</span>
            </div>
            <div class="pl-att-main">
              <div class="pl-att-top">
                <div><b>${esc(c.title)}</b><small>${esc(c.code)} · ${esc(tr(`Present ${rec.p} / ${rec.t} (${pct}%)`, `উপস্থিত ${bn(rec.p)} / ${bn(rec.t)} (${bn(pct)}%)`))}</small></div>
                <div class="pl-att-btns">
                  <button type="button" class="btn ghost sm" data-att-p="${esc(c.code)}">${esc(tr('+Present', '+উপস্থিত'))}</button>
                  <button type="button" class="btn ghost sm" data-att-a="${esc(c.code)}">${esc(tr('+Absent', '+অনুপস্থিত'))}</button>
                  <button type="button" class="btn ghost sm" data-att-r="${esc(c.code)}" aria-label="${esc(tr('Reset', 'রিসেট'))}">↺</button>
                </div>
              </div>
              <div class="pl-att-track"><div class="pl-att-bar ${isWarn ? 'warn' : 'good'}" style="width:${rec.t ? pct : 0}%"></div></div>
              <div class="pl-att-adv ${tone}">${esc(advice)}</div>
            </div>
          </div>
        </div>`;
      }).join('');

      const attHtml = `<section class="pl-card">
        <div class="pl-hd"><h3>${esc(tr('Class Attendance Tracker', 'ক্লাস উপস্থিতি ট্র্যাকার'))}</h3><span class="pl-sub">${esc(tr('75% Rule Advisor', '৭৫% নিয়ম উপদেষ্টা'))}</span></div>
        <div>${attRows || `<p class="count">${esc(tr('No course list found.', 'কোর্স তালিকা পাওয়া যায়নি।'))}</p>`}</div>
      </section>`;

      mount.innerHTML = `<div class="pl-grid">${focusHtml}${tasksHtml}${examsHtml}${attHtml}</div>`;
    }

    if (mount && !mount.dataset.bound) {
      mount.dataset.bound = '1';
      mount.addEventListener('submit', e => {
        if (e.target.id === 'plExForm') {
          e.preventDefault();
          const title = (document.getElementById('plExTitle').value || '').trim();
          const course = (document.getElementById('plExCourse') && document.getElementById('plExCourse').value) || '';
          const date = document.getElementById('plExDate').value;
          if (!title || !date) return;
          st.exams.push({ title, course, date });
          saveState(st);
          renderPlanner();
          todaySummary();
          notifyExternal();
          return;
        }
        if (e.target.id === 'plTaskForm') {
          e.preventDefault();
          const title = (document.getElementById('plTaskTitle').value || '').trim();
          const course = (document.getElementById('plTaskCourse') && document.getElementById('plTaskCourse').value) || '';
          const due = (document.getElementById('plTaskDue') && document.getElementById('plTaskDue').value) || '';
          const prio = (document.getElementById('plTaskPrio') && document.getElementById('plTaskPrio').value) || 'normal';
          if (!title) return;
          st.tasks.unshift({ id: 't' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), title, course, due, prio, done: false });
          saveState(st);
          renderPlanner();
          todaySummary();
          notifyExternal();
        }
      });

      mount.addEventListener('change', e => {
        const chk = e.target.closest('[data-task-chk]');
        if (chk) {
          const item = st.tasks.find(t => String(t.id) === chk.dataset.taskChk);
          if (item) {
            item.done = chk.checked;
            saveState(st);
            renderPlanner();
            todaySummary();
            notifyExternal();
          }
        }
      });

      mount.addEventListener('click', e => {
        const pr = e.target.closest('[data-timer-preset]');
        if (pr) {
          setPreset(Number(pr.dataset.timerPreset) || 25);
          return;
        }
        if (e.target.closest('[data-pl-tbtn]')) {
          startOrPauseTimer();
          return;
        }
        if (e.target.closest('[data-pl-treset]')) {
          stopTimer();
          timer.rem = timer.total;
          syncTimerDom();
          return;
        }
        const tf = e.target.closest('[data-task-filt]');
        if (tf) {
          taskFilter = tf.dataset.taskFilt;
          renderPlanner();
          return;
        }
        const td = e.target.closest('[data-task-del]');
        if (td) {
          st.tasks = st.tasks.filter(t => String(t.id) !== td.dataset.taskDel);
          saveState(st);
          renderPlanner();
          todaySummary();
          notifyExternal();
          return;
        }
        const del = e.target.closest('[data-ex-del]');
        if (del) {
          st.exams.splice(+del.dataset.exDel, 1);
          saveState(st);
          renderPlanner();
          todaySummary();
          notifyExternal();
          return;
        }
        const p = e.target.closest('[data-att-p]');
        if (p) {
          const c = p.dataset.attP;
          const r = st.att[c] || { p: 0, t: 0 };
          r.p++; r.t++; st.att[c] = r;
          saveState(st); renderPlanner(); notifyExternal(); return;
        }
        const a = e.target.closest('[data-att-a]');
        if (a) {
          const c = a.dataset.attA;
          const r = st.att[c] || { p: 0, t: 0 };
          r.t++; st.att[c] = r;
          saveState(st); renderPlanner(); notifyExternal(); return;
        }
        const r = e.target.closest('[data-att-r]');
        if (r) {
          delete st.att[r.dataset.attR];
          saveState(st); renderPlanner(); notifyExternal();
        }
      });
    }

    window.__gebPlannerLangRefresh = function () {
      todaySummary();
      renderPlanner();
    };

    if (!window.__gebPlannerListener) {
      window.__gebPlannerListener = true;
      window.addEventListener('geb:planner-updated', function (ev) {
        if (ev && ev.detail && ev.detail.source === 'planner') return;
        st = loadState();
        todaySummary();
        renderPlanner();
      });
      window.addEventListener('geb:lang-change', function () {
        if (typeof window.__gebPlannerLangRefresh === 'function') window.__gebPlannerLangRefresh();
      });
    }

    todaySummary();
    renderPlanner();
  }

  window.GEBReady = window.GEBReady || [];
  window.GEBReady.push(startPlanner);
})();
