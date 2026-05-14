/* ENGINE LOGBOOK SYSTEM v3.0 — app.js */

const VESSEL_NAME = 'M.V. CSC/NSA';
const IMO_NUMBER  = '0000000';

const DEFAULT_USERS = [
  { id:'u1', username:'admin',  password:'admin123', name:'Admin Officer',  role:'Administrator',  initials:'AO' },
  { id:'u2', username:'chief',  password:'engine01', name:'4TH YEAR', role:'Chief Engineer', initials:'CE' },
  { id:'u3', username:'eng1',   password:'engine02', name:'3RD YEAR',   role:'1st Engineer',   initials:'1E' },
  { id:'u4', username:'eng2',   password:'engine03', name:'2ND YEAR',   role:'2nd Engineer',   initials:'2E' },
  { id:'u5', username:'engcdt',  password:'engine04', name:'1ST YEAR',   role:'Engine Cadet',   initials:'EC' },
];

const Auth = {
  init()    { if(!localStorage.getItem('elb_users')) localStorage.setItem('elb_users', JSON.stringify(DEFAULT_USERS)); },
  getUsers(){ return JSON.parse(localStorage.getItem('elb_users')||'[]'); },
  login(u,p){ const user=this.getUsers().find(x=>x.username===u&&x.password===p); if(user){localStorage.setItem('elb_session',JSON.stringify({...user,loginTime:Date.now()}));return user;} return null; },
  logout()  { localStorage.removeItem('elb_session'); window.location.href='login.html'; },
  getSession(){ const s=localStorage.getItem('elb_session'); return s?JSON.parse(s):null; },
  require() { const s=this.getSession(); if(!s){window.location.href='login.html';return null;} return s; }
};

const Store = {
  get(k)       { try{return JSON.parse(localStorage.getItem('elb_'+k)||'[]');}catch{return[];} },
  set(k,d)     { localStorage.setItem('elb_'+k,JSON.stringify(d)); },
  add(k,r)     { const d=this.get(k); d.unshift(r); this.set(k,d); return r; },
  update(k,id,u){ const d=this.get(k),i=d.findIndex(r=>r.id===id); if(i!==-1){d[i]={...d[i],...u};this.set(k,d);} },
  remove(k,id) { this.set(k,this.get(k).filter(r=>r.id!==id)); },
  clear(k)     { localStorage.removeItem('elb_'+k); }
};

function genId(p='R'){ return p+Date.now().toString(36).toUpperCase()+Math.random().toString(36).slice(2,5).toUpperCase(); }
function fmtDate(d)  { return (d?new Date(d):new Date()).toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'numeric'}); }
function fmtDT(d)    { const dt=d?new Date(d):new Date(); return fmtDate(dt)+' '+dt.toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'}); }
function todayISO()  { return new Date().toISOString().slice(0,10); }
function val(v)      { return (v===null||v===undefined||v==='') ? '—' : v; }

function showToast(msg,type='info',dur=3200){
  let c=document.getElementById('toast-container');
  if(!c){c=document.createElement('div');c.id='toast-container';document.body.appendChild(c);}
  const icons={success:`<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="var(--green)" stroke-width="2.5" stroke-linecap="round"><polyline points="20 6 9 17 4 12"/></svg>`,error:`<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="var(--red)" stroke-width="2.5" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`,info:`<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="var(--amber)" stroke-width="2.5" stroke-linecap="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>`};
  const t=document.createElement('div'); t.className=`toast ${type}`; t.innerHTML=`${icons[type]||''}<span>${msg}</span>`;
  c.appendChild(t); setTimeout(()=>{t.style.opacity='0';t.style.transform='translateX(16px)';t.style.transition='.3s';setTimeout(()=>t.remove(),300);},dur);
}

function confirmDialog(msg,onYes){
  const o=document.createElement('div'); o.className='modal-overlay'; o.style.zIndex='2000';
  o.innerHTML=`<div class="modal" style="max-width:420px;"><div class="modal-head"><span class="modal-title" style="font-size:15px;">Confirm</span></div><div class="modal-body"><p style="font-family:var(--f-body);font-size:14px;color:var(--text);line-height:1.6;">${msg}</p></div><div class="modal-foot"><button class="btn btn-ghost btn-sm" id="cNo">Cancel</button><button class="btn btn-danger btn-sm" id="cYes">Confirm Delete</button></div></div>`;
  document.body.appendChild(o);
  document.getElementById('cNo').onclick=()=>o.remove();
  document.getElementById('cYes').onclick=()=>{o.remove();onYes();};
}

function renderSidebar(active){
  const user=Auth.require(); if(!user) return;
  const nav=[
    {href:'dashboard.html',  page:'dashboard',   label:'Dashboard',       icon:`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>`},
    {href:'daily-log.html',  page:'daily-log',   label:'Engine Room Log', icon:`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>`},
    {href:'fuel-oil.html',   page:'fuel-oil',    label:'Fuel & Oil',      icon:`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M3 22V8l9-6 9 6v14"/><path d="M9 22V12h6v10"/></svg>`},
    {href:'maintenance.html',page:'maintenance', label:'Maintenance',     icon:`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>`},
    {href:'checklist.html',  page:'checklist',   label:'Watch Checklist', icon:`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>`},
    {href:'noon-report.html', page:'noon-report',  label:'Noon Report',     icon:`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><line x1="11" y1="9" x2="8" y2="9"/></svg>`},
    {href:'arrival.html',     page:'arrival',      label:'Arrival Checklist', icon:`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12a19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 3.6 1.18h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.71a16 16 0 0 0 6 6l.9-.9a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 21.73 16.92z"/></svg>`},
    {href:'departure.html',   page:'departure',    label:'Departure Checklist',icon:`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>`},
    {href:'sosp-eosp.html',   page:'sosp-eosp',    label:'SOSP / EOSP Log',    icon:`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/></svg>`},
    {href:'daily-summary.html',page:'daily-summary',label:'Daily Logbook',     icon:`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>`},
    {href:'reports.html',    page:'reports',     label:'Reports & Export',icon:`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>`},
  ];
  const sb=document.getElementById('sidebar'); if(!sb) return;
  sb.innerHTML=`
    <div class="sb-stripe"></div>
    <div class="sb-logo">
      <div class="sb-logo-row">
        <div class="sb-logo-icon"><img src="data:image/png;base64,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" style="width:44px;height:30px;object-fit:contain;filter:drop-shadow(0 0 8px rgba(0,170,255,0.55));" alt="NSA Logo"/></div>
        <div class="sb-logo-text"><div class="sb-logo-title">NSA-CSC ERS</div><div class="sb-logo-sub" style="color:rgba(180,220,255,0.70);">Engine Logbook · v3.0</div></div>
      </div>
    </div>
    <div class="sb-user">
      <div class="sb-avatar">${user.initials}</div>
      <div><div class="sb-uname">${user.name}</div><div class="sb-urole">${user.role}</div></div>
    </div>
    <nav class="sb-nav">
      <div class="sb-nav-label">Navigation</div>
      ${nav.map(n=>`<a href="${n.href}" class="nav-item ${active===n.page?'active':''}">${n.icon}${n.label}</a>`).join('')}
    </nav>
    <div class="sb-bottom">
      <button class="logout-btn" onclick="Auth.logout()">
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
        Sign Out
      </button>
    </div>`;
}

function startClock(id){
  function tick(){
    const el=document.getElementById(id); if(!el) return;
    const n=new Date();
    el.textContent=n.toLocaleDateString('en-GB',{weekday:'short',day:'2-digit',month:'short',year:'numeric'})+' · '+n.toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit',second:'2-digit'})+' PHT';
  }
  tick(); setInterval(tick,1000);
}

Auth.init();

/* ─────────────────────────────────────────────────────────────────
   ENTER-KEY NAVIGATION  —  v1.0
   Pressing Enter inside any input / select / textarea moves focus
   to the next focusable form field instead of submitting the form.
   Shift+Enter moves backwards. Works across all modal forms.
   ───────────────────────────────────────────────────────────────── */
(function(){
  const FOCUSABLE = 'input:not([type="hidden"]):not([disabled]), select:not([disabled]), textarea:not([disabled]), button:not([disabled])';

  document.addEventListener('keydown', function(e){
    if(e.key !== 'Enter') return;

    const tag = e.target.tagName;

    // Allow Enter to work normally on buttons (click) and textareas (newline)
    if(tag === 'BUTTON') return;
    if(tag === 'TEXTAREA') return;

    e.preventDefault();

    // Collect all visible, focusable elements in document order
    const all = Array.from(document.querySelectorAll(FOCUSABLE)).filter(el => {
      if(el.offsetParent === null) return false; // hidden
      if(el.closest('.hidden')) return false;    // inside hidden overlay
      return true;
    });

    const idx = all.indexOf(e.target);
    if(idx === -1) return;

    let next;
    if(e.shiftKey){
      next = all[idx - 1];
    } else {
      next = all[idx + 1];
    }

    if(next){
      next.focus();
      // Select text in inputs for quick overwrite
      if(next.tagName === 'INPUT' && next.type !== 'date' && next.type !== 'checkbox' && next.type !== 'radio'){
        next.select();
      }
    }
  });
})();

/* ─────────────────────────────────────────────────────────────────
   AUTO-DRAFT  —  v1.0
   Saves all form field values to localStorage every 15 s,
   on tab-hide / browser-close, and on every input change.
   On page reload a recovery banner appears so no work is lost.
   ───────────────────────────────────────────────────────────────── */
const AutoDraft = {

  _timer: null,
  _extras: {},          // { pageKey: { save: fn, restore: fn } }

  /* Register a function that returns extra JS state (e.g. currentWatch)
     and a function that applies it back.  Call BEFORE init(). */
  registerExtra(pageKey, saveFn, restoreFn) {
    this._extras[pageKey] = { save: saveFn, restore: restoreFn };
  },

  /* Snapshot every input / select / textarea on the page */
  save(pageKey) {
    const fields = {};
    document.querySelectorAll('input, select, textarea').forEach(el => {
      if (!el.id) return;
      if (el.type === 'radio' || el.type === 'checkbox') {
        fields[el.id] = el.checked;
      } else {
        fields[el.id] = el.value;
      }
    });
    const extra = this._extras[pageKey] ? this._extras[pageKey].save() : {};
    try {
      localStorage.setItem('elb_draft_' + pageKey,
        JSON.stringify({ fields, extra, ts: Date.now() }));
    } catch(e) { /* storage full – silently ignore */ }
    this._tickIndicator();
  },

  /* Remove draft (call after a successful save) */
  clear(pageKey) {
    localStorage.removeItem('elb_draft_' + pageKey);
    const bar = document.getElementById('autodraft-bar');
    if (bar) { bar.style.opacity = '0'; setTimeout(() => bar.remove(), 400); }
    const ind = document.getElementById('autodraft-ind');
    if (ind) ind.textContent = '';
  },

  /* Apply a saved draft back into the form */
  _apply(pageKey, draft) {
    const { fields = {}, extra = {} } = draft;
    Object.entries(fields).forEach(([id, val]) => {
      const el = document.getElementById(id);
      if (!el) return;
      if (el.type === 'radio' || el.type === 'checkbox') {
        el.checked = !!val;
      } else {
        el.value = val ?? '';
      }
    });
    if (this._extras[pageKey]) {
      try { this._extras[pageKey].restore(extra); } catch(e) {}
    }
  },

  /* Wiring: auto-save timers + event listeners */
  init(pageKey) {
    const self = this;

    // ── Only show the recovery banner ONCE per session, globally ────
    // 'elb_session_live' is absent when the browser/tab was just closed
    // and reopened (or after a blackout). It survives tab-switches and
    // normal navigation within the same session.
    // 'elb_recovery_shown' tracks whether ANY page has already shown
    // the banner this session — so only the very first page with a draft
    // shows it; all other pages silently restore without the popup.
    const isNewSession   = !sessionStorage.getItem('elb_session_live');
    const bannerShown    = !!sessionStorage.getItem('elb_recovery_shown');
    sessionStorage.setItem('elb_session_live', '1');

    // ── try to restore a previous draft ──────────────────────────
    let draft = null;
    try { draft = JSON.parse(localStorage.getItem('elb_draft_' + pageKey)); } catch(e) {}

    if (draft && draft.ts) {
      // Wait one tick so the page's own init() can finish setting defaults first
      setTimeout(() => {
        self._apply(pageKey, draft);
        // Show banner only: (1) on a genuine close+reopen, AND
        //                   (2) no other page has shown it yet this session
        if (isNewSession && !bannerShown) {
          sessionStorage.setItem('elb_recovery_shown', '1');
          self._showRecoveryBar(pageKey, draft.ts);
        }
      }, 120);
    }

    // ── periodic save every 15 s ──────────────────────────────────
    this._timer = setInterval(() => self.save(pageKey), 15000);

    // ── save immediately when user leaves / hides the tab ─────────
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') self.save(pageKey);
    });
    window.addEventListener('beforeunload', () => self.save(pageKey));

    // ── save on every keystroke / selection change ─────────────────
    document.addEventListener('input',  () => self.save(pageKey));
    document.addEventListener('change', () => self.save(pageKey));

    // ── inject the tiny status indicator into the page ────────────
    this._injectIndicator();
  },

  /* Tiny "Auto-saved" badge injected near the save bar */
  _injectIndicator() {
    if (document.getElementById('autodraft-ind')) return;
    const el = document.createElement('span');
    el.id = 'autodraft-ind';
    el.style.cssText =
      'font-family:var(--f-mono,monospace);font-size:9px;letter-spacing:.08em;' +
      'color:var(--text-dim,#888);padding:0 10px;display:none;';
    // try to attach near the first save bar we can find
    const bar = document.querySelector('.save-bar, .action-bar');
    if (bar) bar.prepend(el);
    else document.body.appendChild(el);
  },

  _tickIndicator() {
    const el = document.getElementById('autodraft-ind');
    if (!el) return;
    const t = new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    el.textContent = '💾 draft saved ' + t;
  },

  /* Banner shown when a draft is recovered after page reload */
  _showRecoveryBar(pageKey, ts) {
    if (document.getElementById('autodraft-bar')) return;
    const age = Math.round((Date.now() - ts) / 1000);
    const ageStr = age < 60 ? age + 's ago'
                 : age < 3600 ? Math.round(age / 60) + ' min ago'
                 : Math.round(age / 3600) + ' hr ago';
    const bar = document.createElement('div');
    bar.id = 'autodraft-bar';
    bar.style.cssText =
      'position:fixed;top:0;left:0;right:0;z-index:9999;' +
      'background:linear-gradient(90deg,#1a2e1a,#1e3a1e);' +
      'border-bottom:1px solid #3a7a3a;padding:10px 20px;' +
      'display:flex;align-items:center;gap:12px;' +
      'font-family:var(--f-body,sans-serif);font-size:13px;' +
      'color:#a8d5a8;box-shadow:0 2px 12px rgba(0,0,0,.6);' +
      'transition:opacity .4s;';
    bar.innerHTML =
      '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#6dbf6d" stroke-width="2" stroke-linecap="round">' +
        '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>' +
      '</svg>' +
      '<span>📋 <strong style="color:#c8f5c8;">Unsaved draft recovered</strong>' +
        ' &mdash; last saved <span style="color:#ffd080;">' + ageStr + '</span>.' +
        ' Your data has been restored into the form.</span>' +
      '<span style="margin-left:auto;display:flex;gap:8px;">' +
        '<button id="adClear" style="background:rgba(255,80,80,.15);border:1px solid rgba(255,80,80,.4);' +
          'color:#ff9a9a;padding:4px 12px;border-radius:2px;cursor:pointer;font-size:12px;">' +
          'Discard draft</button>' +
        '<button id="adDismiss" style="background:rgba(100,200,100,.15);border:1px solid rgba(100,200,100,.4);' +
          'color:#a8d5a8;padding:4px 12px;border-radius:2px;cursor:pointer;font-size:12px;">' +
          'Keep &amp; continue ✓</button>' +
      '</span>';
    document.body.appendChild(bar);

    document.getElementById('adDismiss').onclick = () => {
      bar.style.opacity = '0';
      setTimeout(() => bar.remove(), 400);
    };
    document.getElementById('adClear').onclick = () => {
      this.clear(pageKey);
      // also reset form to defaults by reloading the page
      location.reload();
    };
  }
};
