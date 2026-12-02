/* 承辦積木——公務人員工作規劃小幫手 */
(function () {
  'use strict';

  // ================= 常數 =================
  const LS_KEY = 'dutyblocks.v1';
  const SNAP_KEY = 'dutyblocks.snapshots';
  const SNAP_MAX = 10;
  // 心智圖排版：節點大小與間距
  const MARGIN = 32; // 畫布四周留白（與 CSS #stage margin 相同）
  const NODE_W = 200, NODE_H = 100, GAP_R = { depth: 64, breadth: 14 }, GAP_D = { depth: 56, breadth: 18 };
  const CAT_COLORS = [
    ['藍', '#4e79a7'], ['綠', '#59a14f'], ['橘', '#f28e2b'], ['紫', '#8f6bb3'], ['粉', '#d37295'],
    ['青', '#4fa3a5'], ['黃', '#d4a72c'], ['紅', '#e15759'], ['灰', '#8c96a3'], ['棕', '#9c755f'],
  ];
  // 介面圖示（線條風格 SVG）
  const ICP = {
    home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M10 21v-6h4v6"/>',
    undo: '<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>',
    redo: '<path d="m15 14 5-5-5-5"/><path d="M20 9H9.5a5.5 5.5 0 0 0 0 11H13"/>',
    chart: '<path d="M3 3v18h18"/><path d="M8 16v-5M13 16V7M18 16v-8"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    child: '<path d="M6 3v10a4 4 0 0 0 4 4h9"/><path d="m15 13 4 4-4 4"/>',
    edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>',
    fold: '<path d="m7 9 5 5 5-5"/>',
    trash: '<path d="M4 7h16M10 11v6M14 11v6"/><path d="M6 7l1 13h10l1-13M9 7V4h6v3"/>',
    fit: '<path d="M8 3H5a2 2 0 0 0-2 2v3M16 3h3a2 2 0 0 1 2 2v3M8 21H5a2 2 0 0 1-2-2v-3M16 21h3a2 2 0 0 0 2-2v-3"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M21.5 20a6.5 6.5 0 0 0-3.5-5.8"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    file: '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6"/>',
    book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/>',
    upload: '<path d="M12 15V3M7 8l5-5 5 5"/><path d="M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/>',
    download: '<path d="M12 3v12M7 10l5 5 5-5"/><path d="M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/>',
    save: '<path d="M5 3h11l5 5v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"/><path d="M7 3v5h8M7 21v-7h10v7"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 1-1 1.7M12 17h.01"/>',
    lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5-9 9"/>',
    pdf: '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M8 13h8M8 17h5"/>',
    table: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M3 15h18M9 4v16"/>',
    share: '<path d="M15 3h6v6M21 3l-9 9"/><path d="M19 14v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h5"/>',
    history: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 7v5l3 2"/>',
    layout: '<path d="M3 12a9 9 0 1 1 3 6.7"/><path d="M3 21v-5h5"/>',
    coins: '<circle cx="12" cy="12" r="9"/><path d="M14.8 9.3c-.5-.8-1.5-1.3-2.8-1.3-1.7 0-3 .8-3 2s1.3 1.7 3 2 3 .8 3 2-1.3 2-3 2c-1.3 0-2.4-.5-2.9-1.4M12 6v2M12 16v2"/>',
    copy: '<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/>',
    alert: '<path d="M12 3 2 21h20z"/><path d="M12 10v4M12 18h.01"/>',
  };
  const icon = (k) => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${ICP[k] || ''}</svg>`;
  const LOGO = '<svg class="logo" viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="7" fill="#1d3557"/><rect x="6" y="13" width="8" height="6" rx="1.5" fill="#fff"/><rect x="19" y="6" width="8" height="5" rx="1.5" fill="#9fc0ea"/><rect x="19" y="13.5" width="8" height="5" rx="1.5" fill="#9fc0ea"/><rect x="19" y="21" width="8" height="5" rx="1.5" fill="#f2b56b"/><path d="M14 16h2.5M16.5 8.5V23.5M16.5 8.5H19M16.5 16H19M16.5 23.5H19" stroke="#fff" stroke-width="1.4" fill="none"/></svg>';
  const KIND_LABEL = { chief: '主管角度', staff: '承辦人角度' };
  const CHIEF_TITLE = /科長|主管|課長|處長|主任|組長|股長|隊長|局長|經理|主秘|秘書長/;
  const PERSON_COLORS = ['#1f77b4', '#d62728', '#2ca02c', '#ff7f0e', '#9467bd', '#8c564b', '#e377c2', '#17becf', '#bcbd22', '#7f7f7f', '#3949ab', '#00897b'];
  const STATUS = {
    eval: { icon: '💭', label: '評估中' },
    todo: { icon: '⏳', label: '未開始' },
    doing: { icon: '🔄', label: '進行中' },
    done: { icon: '✅', label: '完成' },
  };
  const CAT_ICON_RULES = [
    [/活動/, '🎪'], [/出版|宣傳/, '📚'], [/解說設施|牌誌|設施/, '🪧'], [/滿意度|調查/, '📊'], [/培訓|志工|訓練/, '🎓'],
    [/綜合/, '🗂️'], [/填報|報表/, '📝'], [/未來|新增業務/, '💡'], [/協辦/, '🤝'], [/交辦|臨時/, '⚡'],
  ];
  const EMOJIS = ['🎪', '📚', '🪧', '📊', '🎓', '🗂️', '📝', '💡', '🤝', '⚡', '📌', '📁', '📅', '🏕️', '🌲', '🚶', '🗺️', '🎨', '🖨️', '💻', '📣', '🧾', '💵', '🏗️', '🔧', '🧹', '📷', '🎤', '🚌', '🛡️', '📦', '⭐', '🏞️', '🐦', '🌊', '⛰️', '🧭', '📞', '✉️', '🔍'];
  const PERSON_STATUS = ['正式', '約僱', '臨時'];

  // ================= 小工具 =================
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const num = (v) => { const n = Number(String(v).replace(/[,\s元]/g, '')); return isFinite(n) && n > 0 ? Math.round(n) : 0; };
  const money = (n) => (Math.round(n || 0)).toLocaleString('zh-TW');
  const pad = (n) => String(n).padStart(2, '0');
  const ymd = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const todayStr = () => ymd(new Date());
  const parseD = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const daysUntil = (s) => Math.round((parseD(s) - parseD(todayStr())) / 86400000);
  const hm = (d) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;
  const clone = (o) => JSON.parse(JSON.stringify(o));
  function fmtDate(s) {
    if (!s) return '';
    const d = parseD(s);
    return d.getFullYear() === new Date().getFullYear() ? `${d.getMonth() + 1}/${d.getDate()}` : `${d.getFullYear()}/${d.getMonth() + 1}/${d.getDate()}`;
  }
  function mix(hex, t) { // 與白色混合，t=0 原色，1 白色
    const n = parseInt(hex.slice(1), 16);
    const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    const f = (c) => Math.round(c + (255 - c) * t);
    return `rgb(${f(r)},${f(g)},${f(b)})`;
  }
  function catIconFor(name) { for (const [re, ic] of CAT_ICON_RULES) if (re.test(name)) return ic; return ''; }
  function toast(msg, ms = 2400) {
    const t = $('#toast'); t.textContent = msg; t.hidden = false;
    clearTimeout(toast._t); toast._t = setTimeout(() => (t.hidden = true), ms);
  }
  function download(name, blob) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }
  const safeName = (s) => String(s).replace(/[\\/:*?"<>|]/g, '_').trim() || '專案';

  // ================= 資料模型 =================
  function blankNode(parent, data) {
    return Object.assign({
      id: uid(), parent, children: [], name: '', icon: '', people: [], cost: 0, budget: 0, spent: 0,
      deadline: '', status: '', source: '', note: '', desc: '', key: false, color: '', collapsed: false, off: null,
    }, data || {});
  }
  function newProject(name, kind) {
    const root = blankNode(null, { name });
    return {
      id: uid(), name, kind: kind || 'chief', created: Date.now(), people: [], volunteers: 0,
      sources: [], nodes: { [root.id]: root }, rootId: root.id,
      settings: { dir: 'right', simple: false, view: 'biz' },
    };
  }
  function addPerson(p, data) {
    const person = Object.assign({ id: uid(), name: '新承辦人', color: PERSON_COLORS[p.people.length % PERSON_COLORS.length], title: '', status: '正式' }, data);
    p.people.push(person); return person;
  }
  function fromTemplate(kind, name) {
    const T = window.DB_TEMPLATES;
    const p = newProject(name, kind);
    const code = {};
    T.PEOPLE.forEach((x) => { const per = addPerson(p, x); code[x.name.replace('承辦人', '')] = per.id; });
    T.SOURCES.forEach((s) => p.sources.push({ id: uid(), name: s }));
    const root = p.nodes[p.rootId];
    const build = (items, parentId, depth) => {
      items.forEach((it) => {
        const n = blankNode(parentId, {
          name: it.name, icon: it.icon, desc: it.desc, key: it.flags.includes('key'),
          status: it.flags.includes('eval') ? 'eval' : '',
          people: it.people.map((c) => code[c]).filter(Boolean),
        });
        p.nodes[n.id] = n; p.nodes[parentId].children.push(n.id);
        build(it.children, n.id, depth + 1);
      });
    };
    build(T.chief, p.rootId, 1);
    p.settings.dir = 'both';
    return p;
  }

  // ================= 狀態與儲存 =================
  let store = null;           // { projects: [], currentId, lastBackup, created, lastSnapDay }
  let P = null;               // 目前專案
  const ui = { sel: null, hl: null, scale: 1, undo: [], redo: [], lastCo: null, statsOpen: window.innerWidth > 900, editingId: null };

  function loadStore() {
    try { store = JSON.parse(localStorage.getItem(LS_KEY) || 'null'); } catch (e) { store = null; }
    if (!store || !Array.isArray(store.projects)) store = { projects: [], currentId: null, lastBackup: 0, created: Date.now(), lastSnapDay: '' };
    store.projects.forEach(migrate);
    P = store.projects.find((x) => x.id === store.currentId) || store.projects[0] || null;
  }
  function migrate(p) {
    p.settings = Object.assign({ dir: 'right', simple: false, view: 'biz' }, p.settings || {});
    if (!['right', 'down', 'both'].includes(p.settings.dir)) p.settings.dir = 'right';
    if (!p.updated) p.updated = p.created || Date.now();
    p.people = p.people || []; p.sources = p.sources || []; p.volunteers = p.volunteers || 0;
    Object.values(p.nodes).forEach((n) => { const b = blankNode(n.parent); for (const k in b) if (n[k] === undefined) n[k] = b[k]; });
  }
  function save() {
    if (P) { store.currentId = P.id; P.updated = Date.now(); }
    try {
      localStorage.setItem(LS_KEY, JSON.stringify(store));
      $('#saved').textContent = '已儲存 ' + hm(new Date());
    } catch (e) {
      $('#saved').textContent = '⚠️ 儲存失敗';
      toast('瀏覽器空間不足，請先匯出備份並刪除舊的歷史版本');
    }
  }
  function getSnaps() { try { return JSON.parse(localStorage.getItem(SNAP_KEY) || '[]'); } catch (e) { return []; } }
  function snapshot(reason) {
    if (!store.projects.length) return;
    let snaps = getSnaps();
    snaps.unshift({ ts: Date.now(), reason, data: JSON.stringify({ projects: store.projects, currentId: store.currentId }) });
    snaps = snaps.slice(0, SNAP_MAX);
    while (snaps.length) {
      try { localStorage.setItem(SNAP_KEY, JSON.stringify(snaps)); break; } catch (e) { snaps.pop(); }
    }
  }

  // 修改：先存復原點，再改，再存檔與重畫
  function commit(fn, co) {
    if (!P) return;
    if (!co || co !== ui.lastCo) {
      ui.undo.push(JSON.stringify(P)); if (ui.undo.length > 200) ui.undo.shift();
      ui.redo = [];
    }
    ui.lastCo = co || null;
    fn();
    save(); render();
  }
  function undo() {
    if (!ui.undo.length) return toast('沒有可復原的步驟');
    ui.redo.push(JSON.stringify(P)); replaceP(JSON.parse(ui.undo.pop())); ui.lastCo = null; save(); render();
  }
  function redo() {
    if (!ui.redo.length) return toast('沒有可重做的步驟');
    ui.undo.push(JSON.stringify(P)); replaceP(JSON.parse(ui.redo.pop())); ui.lastCo = null; save(); render();
  }
  function replaceP(np) {
    const i = store.projects.findIndex((x) => x.id === P.id);
    store.projects[i] = np; P = np;
    if (ui.sel && !P.nodes[ui.sel]) ui.sel = null;
  }
  function switchProject(id) {
    hideHome();
    P = store.projects.find((x) => x.id === id); ui.sel = null; ui.hl = null; ui.undo = []; ui.redo = []; ui.lastCo = null;
    save(); render(); fitIfLarge();
  }

  // ================= 計算 =================
  const person = (pid) => P.people.find((x) => x.id === pid);
  const sourceName = (sid) => { const s = P.sources.find((x) => x.id === sid); return s ? s.name : ''; };
  function catColor(p, catId) {
    const n = p.nodes[catId];
    if (n.color) return n.color;
    const idx = p.nodes[p.rootId].children.indexOf(catId);
    return CAT_COLORS[(idx < 0 ? 0 : idx) % CAT_COLORS.length][1];
  }
  function compute(p) {
    const info = {}; const today = todayStr();
    const walk = (id, depth, pi) => {
      const n = p.nodes[id];
      const i = {
        depth,
        isEval: n.status === 'eval' || !!(pi && pi.isEval),
        people: n.people.length ? n.people : (pi ? pi.people : []),
        explicit: n.people.length > 0,
        source: n.source || (pi ? pi.source : ''),
        icon: n.icon || (depth === 1 ? catIconFor(n.name) : '') || (pi ? pi.icon : ''),
        cat: depth === 1 ? id : (pi ? pi.cat : null),
      };
      info[id] = i;
      let sum = 0, spentSum = 0;
      const agg = { overdue: false, over: false, soon: false, key: n.key, doing: false, todo: false };
      let allDone = true, anyKid = false, anyStarted = false;
      n.children.forEach((c) => {
        walk(c, depth + 1, i);
        const ci = info[c];
        if (ci.isEval && !i.isEval) return;
        anyKid = true;
        sum += ci.cost; spentSum += ci.spent;
        for (const k in agg) agg[k] = agg[k] || ci.agg[k];
        if (!ci.allDone) allDone = false;
        if (ci.status === 'doing' || ci.status === 'done') anyStarted = true;
      });
      i.cost = n.children.length ? sum : num(n.cost);
      i.spent = num(n.spent) || spentSum;
      // 進度：空白＝自動
      if (n.status) i.status = n.status;
      else if (!anyKid) i.status = 'todo';
      else i.status = allDone ? 'done' : (anyStarted ? 'doing' : 'todo');
      i.allDone = anyKid ? allDone && (n.status === '' || n.status === 'done') : i.status === 'done';
      const b = num(n.budget);
      i.over = b > 0 && i.cost > b ? i.cost - b : 0;
      i.unalloc = b > 0 && n.children.length && i.cost < b ? b - i.cost : 0;
      i.overdue = !!(n.deadline && i.status !== 'done' && !i.isEval && n.deadline < today);
      i.soon = !!(n.deadline && !i.overdue && i.status !== 'done' && !i.isEval && daysUntil(n.deadline) <= 7);
      agg.overdue = agg.overdue || i.overdue; agg.over = agg.over || i.over > 0; agg.soon = agg.soon || i.soon;
      if (!anyKid) { agg.doing = i.status === 'doing'; agg.todo = i.status === 'todo'; }
      i.agg = agg;
    };
    walk(p.rootId, 0, null);
    return info;
  }
  function stats(p, info) {
    const rows = {}; p.people.forEach((x) => (rows[x.id] = { count: 0, co: 0, money: 0, overdue: 0 }));
    let unassigned = 0;
    Object.values(p.nodes).forEach((n) => {
      const i = info[n.id];
      if (!i || i.isEval || n.id === p.rootId) return;
      if (n.people.length) {
        n.people.forEach((pid, k) => { if (rows[pid]) { if (k === 0) rows[pid].count++; else rows[pid].co++; } });
        if (rows[n.people[0]] && i.agg.overdue) rows[n.people[0]].overdue++;
      }
      if (!n.children.length) {
        const pid = i.people[0];
        if (pid && rows[pid]) rows[pid].money += i.cost; else unassigned += i.cost;
      }
    });
    const rootInfo = info[p.rootId];
    if (!p.nodes[p.rootId].children.length) { // 只有一塊時
      const pid = rootInfo.people[0];
      if (pid && rows[pid]) { rows[pid].money = rootInfo.cost; unassigned = 0; } else unassigned = rootInfo.cost;
    }
    return { rows, unassigned, total: rootInfo.cost };
  }
  function pathOf(id) {
    const out = []; let n = P.nodes[id];
    while (n && n.parent) { out.unshift(n.name || '（未命名）'); n = P.nodes[n.parent]; }
    return out;
  }
  function isAncestor(a, b) { // a 是否為 b 的祖先或本身
    let n = P.nodes[b];
    while (n) { if (n.id === a) return true; n = P.nodes[n.parent]; }
    return false;
  }
  function countDesc(id) { const n = P.nodes[id]; return n.children.reduce((s, c) => s + 1 + countDesc(c), 0); }

  // ================= 顯示模型 =================
  function statusIcon(st, simple) { return simple ? `<span class="muted">[${STATUS[st].label}]</span>` : STATUS[st].icon; }
  function bizModels(p, info) {
    const models = {}; const kids = {};
    const simple = p.settings.simple;
    const walk = (id) => {
      const n = p.nodes[id], i = info[id];
      const isRoot = id === p.rootId;
      let bg = '#eef1f5';
      if (!isRoot && i.cat) bg = mix(catColor(p, i.cat), Math.min(0.94, 0.74 + 0.07 * (i.depth - 1)));
      const ppl = i.people.map((pid) => person(pid)).filter(Boolean);
      const alerts = [];
      if (n.collapsed && n.children.length) {
        const a = i.agg;
        const s = a.overdue ? '⚠️' : a.over ? '🚨' : a.soon ? '⏰' : a.key ? '🔥' : a.doing ? '🔄' : a.todo ? '⏳' : i.allDone ? '✅' : '';
        if (s) alerts.push(s);
      } else {
        if (i.overdue) alerts.push('⚠️');
        if (i.over) alerts.push('🚨');
        if (i.soon) alerts.push('⏰');
        if (n.key) alerts.push('🔥');
      }
      models[id] = {
        id, real: id, name: n.name, icon: i.icon, status: i.status, alerts, cost: i.cost, line: i.cat ? catColor(p, i.cat) : null,
        desc: n.desc, over: i.over, people: ppl, pplShow: n.people.length || isRoot ? ppl : [], deadline: n.deadline, overdue: i.overdue, soon: i.soon,
        bg, key: n.key, done: i.status === 'done' && !n.children.length || (n.children.length && i.allDone && i.status === 'done'),
        eval: n.status === 'eval', root: isRoot, collapsible: n.children.length > 0, collapsed: n.collapsed,
        childCount: countDesc(id), simple,
      };
      kids[id] = [];
      if (!n.collapsed) {
        n.children.forEach((c) => { kids[id].push(c); walk(c); });
        if (i.unalloc) {
          const ua = 'ua:' + id;
          models[ua] = { id: ua, phantom: true, name: `未分配 ${money(i.unalloc)} 元`, cost: i.unalloc };
          kids[id].push(ua); kids[ua] = [];
        }
      }
    };
    walk(p.rootId);
    const key = p.settings.dir;
    return { root: p.rootId, models, kids, off: (id) => (p.nodes[id] && p.nodes[id].off ? p.nodes[id].off[key] : null) };
  }
  function vNode(t, id, parent, m) {
    t.models[id] = Object.assign({ id, status: null, alerts: [], people: [], bg: '#eef1f5', simple: P.settings.simple }, m);
    t.kids[id] = [];
    if (parent) t.kids[parent].push(id);
  }
  function peopleModels(p, info) {
    const st = stats(p, info);
    const t = { root: 'v:root', models: {}, kids: {} };
    const groups = [
      ['主管', p.people.filter((x) => CHIEF_TITLE.test(x.title))],
      ['承辦人員', p.people.filter((x) => !CHIEF_TITLE.test(x.title) && x.status === '正式')],
      ['約僱／臨時人員', p.people.filter((x) => !CHIEF_TITLE.test(x.title) && x.status !== '正式')],
    ];
    const total = p.people.length + num(p.volunteers);
    vNode(t, 'v:root', null, { name: `人力面　共 ${total} 人`, icon: '👥', cost: st.total, root: true, desc: num(p.volunteers) ? `含解說志工 ${p.volunteers} 人` : '' });
    groups.forEach(([g, list], gi) => {
      if (!list.length) return;
      const gid = 'v:g' + gi;
      const gm = list.reduce((s, x) => s + st.rows[x.id].money, 0);
      vNode(t, gid, 'v:root', { name: `${g}（${list.length} 人）`, cost: gm, bg: mix(CAT_COLORS[gi][1], 0.7) });
      list.forEach((x) => {
        const r = st.rows[x.id];
        vNode(t, 'v:p:' + x.id, gid, {
          name: x.name, icon: '👤', cost: r.money, people: [x], bar: x.color, personId: x.id, bg: mix(CAT_COLORS[gi][1], 0.85),
          desc: `${x.title ? x.title + '・' : ''}主辦 ${r.count} 件・協辦 ${r.co} 件${r.overdue ? `・逾期 ${r.overdue}` : ''}`,
          alerts: r.overdue ? ['⚠️'] : [],
        });
      });
    });
    if (num(p.volunteers)) vNode(t, 'v:vol', 'v:root', { name: `解說志工 ${p.volunteers} 人`, icon: '🙋', desc: '不承辦案件，只計人數', bg: mix(CAT_COLORS[3][1], 0.75) });
    if (st.unassigned) vNode(t, 'v:un', 'v:root', { name: '尚未指派承辦人', icon: '❔', cost: st.unassigned, bg: '#f3f4f6' });
    return t;
  }
  function budgetModels(p, info) {
    const t = { root: 'v:root', models: {}, kids: {} };
    const bySrc = {};
    Object.values(p.nodes).forEach((n) => {
      const i = info[n.id];
      if (n.children.length || i.isEval || n.id === p.rootId) return;
      const s = i.source || '';
      bySrc[s] = bySrc[s] || { cost: 0, spent: 0, cats: {} };
      bySrc[s].cost += i.cost; bySrc[s].spent += i.spent;
      const c = i.cat || '';
      bySrc[s].cats[c] = bySrc[s].cats[c] || { cost: 0, spent: 0 };
      bySrc[s].cats[c].cost += i.cost; bySrc[s].cats[c].spent += i.spent;
    });
    vNode(t, 'v:root', null, { name: '預算面　' + p.name, icon: '💰', cost: info[p.rootId].cost, root: true, desc: info[p.rootId].spent ? `已支用 ${money(info[p.rootId].spent)} 元` : '' });
    const known = p.sources.map((s) => s.id);
    const order = known.concat(Object.keys(bySrc).filter((s) => s && !known.includes(s)), ['']).filter((s) => bySrc[s]);
    order.forEach((s, si) => {
      const sid = 'v:s:' + (s || 'none');
      const d = bySrc[s];
      vNode(t, sid, 'v:root', { name: s ? sourceName(s) : '未指定經費來源', icon: '🏦', cost: d.cost, spent: d.spent, desc: d.spent ? `已支用 ${money(d.spent)} 元` : '', bg: mix(CAT_COLORS[(si + 5) % 10][1], 0.7) });
      Object.keys(d.cats).forEach((c) => {
        const cn = c ? p.nodes[c] : null;
        vNode(t, sid + ':' + (c || 'none'), sid, {
          name: cn ? cn.name : '（未分類）', icon: c ? info[c].icon : '', cost: d.cats[c].cost, spent: d.cats[c].spent, real: c || null,
          desc: d.cats[c].spent ? `已支用 ${money(d.cats[c].spent)} 元` : '', bg: c ? mix(catColor(p, c), 0.75) : '#f3f4f6',
        });
      });
    });
    return t;
  }
  function personModels(p, info) {
    const st = stats(p, info);
    const t = { root: 'v:root', models: {}, kids: {} };
    vNode(t, 'v:root', null, { name: p.name + '　依承辦人', icon: '👥', cost: st.total, root: true, desc: st.unassigned ? `未指派 ${money(st.unassigned)} 元` : '' });
    p.people.forEach((x) => {
      const r = st.rows[x.id];
      const pid = 'v:p:' + x.id;
      vNode(t, pid, 'v:root', { name: x.name, icon: '👤', cost: r.money, people: [x], bar: x.color, personId: x.id, desc: `主辦 ${r.count} 件・協辦 ${r.co} 件`, bg: mix(x.color, 0.8) });
      Object.values(p.nodes).forEach((n) => {
        const i = info[n.id];
        if (!n.people.length || i.isEval || n.id === p.rootId) return;
        const k = n.people.indexOf(x.id);
        if (k < 0) return;
        if (k === 0) { // 上層已由同一人主辦者不重複列
          let a = p.nodes[n.parent], dup = false;
          while (a) { if (a.people[0] === x.id) { dup = true; break; } a = p.nodes[a.parent]; }
          if (dup) return;
        }
        vNode(t, 'v:n:' + x.id + ':' + n.id, pid, {
          name: n.name, icon: k === 0 ? i.icon : '👥', cost: i.cost, real: n.id, deadline: n.deadline, overdue: i.overdue, soon: i.soon,
          status: i.status, key: n.key, desc: k === 0 ? n.desc : '協辦（經費不計入）', bg: i.cat ? mix(catColor(p, i.cat), 0.78) : '#f3f4f6',
          alerts: [i.agg.overdue && '⚠️', i.over && '🚨', i.soon && '⏰', n.key && '🔥'].filter(Boolean), eval: false, done: i.status === 'done',
        });
      });
    });
    return t;
  }

  // ================= 排版 =================
  // 心智圖排版：向右展開（總目標在左）、往下展開（總目標在上）、左右展開（總目標在中間，分支平均分到左右兩側）
  function layout(t, dir) {
    const G = dir === 'down' ? GAP_D : GAP_R;
    const slot = (dir === 'down' ? NODE_W : NODE_H) + G.breadth;
    const step = (dir === 'down' ? NODE_H : NODE_W) + G.depth;
    const pos = {}, edges = [];
    let n = 0;
    const place = (id, d, sign) => {
      const ks = t.kids[id];
      let c;
      if (!ks.length) c = (n++) * slot;
      else { const cs = ks.map((k) => { edges.push([id, k]); return place(k, d + 1, sign); }); c = (cs[0] + cs[cs.length - 1]) / 2; }
      pos[id] = dir === 'down' ? { x: c, y: d * step } : { x: sign * d * step, y: c };
      Object.assign(pos[id], { w: NODE_W, h: NODE_H, d });
      return c;
    };
    const rootKids = t.kids[t.root];
    if (dir === 'both' && rootKids.length > 1) {
      // 依葉節點數把第一層分支平均分到右、左兩側（右側在前，順時針閱讀）
      const leaves = (id) => (t.kids[id].length ? t.kids[id].reduce((a, k) => a + leaves(k), 0) : 1);
      const cnt = rootKids.map(leaves), total = cnt.reduce((a, b) => a + b, 0);
      const right = [], left = [];
      let acc = 0;
      rootKids.forEach((k, i) => { if (right.length && acc + cnt[i] / 2 > total / 2) left.push(k); else { right.push(k); acc += cnt[i]; } });
      if (!left.length) left.push(right.pop());
      const side = (list, sign) => {
        n = 0;
        const cs = list.map((k) => { edges.push([t.root, k]); return place(k, 1, sign); });
        const mid = (cs[0] + cs[cs.length - 1]) / 2;
        const shiftY = -mid; // 讓這一側的中心對齊總目標
        const mark = (id) => { pos[id].y += shiftY; t.kids[id].forEach(mark); };
        list.forEach(mark);
      };
      side(right, 1); side(left, -1);
      pos[t.root] = { x: 0, y: 0, w: NODE_W, h: NODE_H, d: 0 };
    } else {
      place(t.root, 0, 1);
    }
    // 使用者拖移過的位置：位移會帶著整個子樹
    if (t.off) {
      const shift = (id, dx, dy) => {
        const o = t.off(id); dx += o ? o.x : 0; dy += o ? o.y : 0;
        pos[id].x += dx; pos[id].y += dy;
        t.kids[id].forEach((k) => shift(k, dx, dy));
      };
      shift(t.root, 0, 0);
    }
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    Object.values(pos).forEach((r) => { minX = Math.min(minX, r.x); minY = Math.min(minY, r.y); maxX = Math.max(maxX, r.x + r.w); maxY = Math.max(maxY, r.y + r.h); });
    Object.values(pos).forEach((r) => { r.x -= minX; r.y -= minY; });
    return { pos, edges, w: maxX - minX, h: maxY - minY, ox: minX, oy: minY };
  }
  // 連線：母節點 → 子節點的貝茲曲線控制點（子節點在左邊時從左側連出）
  function edgePts(a, b, dir) {
    if (dir === 'down') { const x1 = a.x + a.w / 2, y1 = a.y + a.h, x2 = b.x + b.w / 2, y2 = b.y, m = (y1 + y2) / 2; return [x1, y1, x1, m, x2, m, x2, y2]; }
    const toLeft = b.x + b.w / 2 < a.x + a.w / 2;
    const x1 = toLeft ? a.x : a.x + a.w, y1 = a.y + a.h / 2, x2 = toLeft ? b.x + b.w : b.x, y2 = b.y + b.h / 2, m = (x1 + x2) / 2;
    return [x1, y1, m, y1, m, y2, x2, y2];
  }
  const edgeColor = (m) => (P.settings.simple ? '#9aa3ad' : m.line || m.bar || '#b6bec8');
  const isDim = (m) => !!ui.hl && !m.root && !(m.personId ? m.personId === ui.hl : (m.people || []).some((x) => x.id === ui.hl));

  // ================= 繪製（DOM） =================
  let cur = null; // 目前畫面的 { t, L }
  function currentTree() {
    const info = compute(P);
    const v = P.settings.view;
    let t;
    if (v === 'people') t = peopleModels(P, info);
    else if (v === 'budget') t = budgetModels(P, info);
    else if (v === 'person') t = personModels(P, info);
    else t = bizModels(P, info);
    return { t, info };
  }
  function blockHTML(m, r) {
    const s = m.simple;
    const cls = ['blk'];
    if (m.phantom) {
      return `<div class="blk phantom" data-id="${m.id}" style="left:${r.x}px;top:${r.y}px;width:${r.w}px;height:${r.h}px">${esc(m.name)}</div>`;
    }
    if (m.root) cls.push('root');
    if (r.w > 360) cls.push('wide');
    if (m.key) cls.push('key');
    if (m.over) cls.push('over');
    if (m.done) cls.push('done');
    if (m.eval) cls.push('eval');
    if (ui.sel && (m.real === ui.sel) && P.settings.view === 'biz') cls.push('sel');
    if (isDim(m)) cls.push('dim');
    const bar = m.bar || (m.people[0] ? m.people[0].color : 'transparent');
    const tog = m.collapsible ? `<span class="b-tog" data-tog="1" title="${m.collapsed ? '展開' : '摺疊'}">${m.collapsed ? '▶' : '▼'}</span>` : '';
    const st = m.status ? statusIcon(m.status, s) : '';
    const coll = m.collapsed ? `<span class="muted" style="font-size:11px">＋${m.childCount}</span>` : '';
    const alerts = s ? m.alerts.map((a) => ({ '⚠️': '逾期', '🚨': '超支', '⏰': '快到期', '🔥': '重點', '✅': '完成', '🔄': '進行中', '⏳': '未開始' }[a] || '')).filter(Boolean).map((x) => `<span class="muted">[${x}]</span>`).join('') : m.alerts.join('');
    const cost = m.cost ? `<b class="b-cost">${s ? '' : '💰'}${money(m.cost)}</b>` : '';
    const icon = !s && m.icon ? m.icon + ' ' : '';
    const ov = m.over ? `<span class="ov">${s ? '' : '🚨 '}超支 ${money(m.over)} 元</span> ` : '';
    const ppl = (m.pplShow || m.people).map((x, k) => `${k === 1 ? (s ? ' 協:' : ' 👥') : ''}<i class="dot" style="background:${s ? '#52606d' : x.color}"></i>${esc(x.name)}`).join(' ');
    const dl = m.deadline ? `<span class="b-dl ${m.overdue ? 'late' : m.soon ? 'soon' : ''}">${s ? '' : '📅'}${fmtDate(m.deadline)}</span>` : '';
    return `<div class="${cls.join(' ')}" data-id="${m.id}" style="left:${r.x}px;top:${r.y}px;width:${r.w}px;height:${r.h}px;background:${m.bg};--bar:${bar}">
<div class="b-top"><span class="b-tl">${tog}${st}${coll}</span><span class="b-tr">${alerts}${cost}</span></div>
<div class="b-name">${icon}${esc(m.name || '（未命名）')}</div>
<div class="b-desc">${ov}${esc(m.desc)}</div>
<div class="b-bot"><span class="b-ppl">${ppl ? (s ? '' : '👤') + ppl : ''}</span>${dl}</div></div>`;
  }
  function render() {
    if (!P) return;
    document.body.classList.toggle('simple', !!P.settings.simple);
    $('#projName').textContent = P.name;
    $$('#viewSeg button').forEach((b) => b.classList.toggle('on', b.dataset.view === P.settings.view));
    $$('#dirSeg button').forEach((b) => b.classList.toggle('on', b.dataset.dir === P.settings.dir));
    document.body.classList.toggle('dir-down', P.settings.dir === 'down');
    $('#simpleChk').checked = !!P.settings.simple;
    $('#undoBtn').disabled = !ui.undo.length; $('#redoBtn').disabled = !ui.redo.length;
    const v = P.settings.view;
    const isTime = v === 'time';
    $('#board').hidden = isTime; $('#timeView').hidden = !isTime;
    $('#dirSeg').style.display = isTime ? 'none' : '';
    $('#zoom').style.display = isTime ? 'none' : '';
    const { t, info } = currentTree();
    if (isTime) renderTime(info);
    else {
      const L = layout(t, P.settings.dir);
      const key = P.id + ':' + v + ':' + P.settings.dir;
      const prev = cur && cur.key === key ? cur.L : null;
      cur = { t, L, key };
      const paths = L.edges.map(([a, b]) => {
        const q = edgePts(L.pos[a], L.pos[b], P.settings.dir);
        const m = t.models[b];
        return `<path d="M${q[0]} ${q[1]}C${q[2]} ${q[3]} ${q[4]} ${q[5]} ${q[6]} ${q[7]}" stroke="${edgeColor(m)}"${m.phantom ? ' stroke-dasharray="6 5"' : ''}${!m.phantom && isDim(m) ? ' opacity=".2"' : ''}/>`;
      });
      const html = [`<svg class="edges" width="${L.w}" height="${L.h}">${paths.join('')}</svg>`];
      Object.keys(L.pos).forEach((id) => html.push(blockHTML(t.models[id], L.pos[id])));
      const tree = $('#tree');
      tree.innerHTML = html.join('');
      tree.style.width = L.w + 'px'; tree.style.height = L.h + 'px';
      applyScale();
      // 圖的左上角原點改變時（例如拖到最左邊、左右展開新增節點），捲動補償讓畫面不跳動
      if (prev && (prev.ox !== L.ox || prev.oy !== L.oy)) {
        const b = $('#board');
        b.scrollLeft += (prev.ox - L.ox) * ui.scale; b.scrollTop += (prev.oy - L.oy) * ui.scale;
      }
    }
    renderStats(info);
    $('#actbar').hidden = !(ui.sel && v === 'biz' && P.nodes[ui.sel]);
    if (!$('#actbar').hidden) {
      const n = P.nodes[ui.sel];
      $('#actbar [data-act=fold] .lbl').textContent = n.collapsed ? '展開' : '摺疊';
      $('#actbar [data-act=fold]').disabled = !n.children.length;
      $('#actbar [data-act=del]').disabled = n.id === P.rootId;
    }
    document.body.classList.toggle('stats-open', ui.statsOpen);
    $('#statsBtn').classList.toggle('on', ui.statsOpen);
    checkBanner();
  }
  // 畫布像白板一樣四周留有大片空白（約半個畫面），節點拖到任何邊緣外都放得下
  function applyScale() {
    if (!cur) return;
    const s = ui.scale, b = $('#board');
    ui.padX = Math.max(MARGIN, Math.round(b.clientWidth * 0.45));
    ui.padY = Math.max(MARGIN, Math.round(b.clientHeight * 0.45));
    const tree = $('#tree');
    tree.style.transform = `scale(${s})`;
    tree.style.left = ui.padX + 'px'; tree.style.top = ui.padY + 'px';
    $('#stage').style.width = cur.L.w * s + ui.padX * 2 + 'px';
    $('#stage').style.height = cur.L.h * s + ui.padY * 2 + 'px';
    $('#zoomPct').textContent = Math.round(s * 100) + '%';
  }
  function setScale(s, cx, cy) {
    const b = $('#board');
    const old = ui.scale;
    s = Math.max(0.25, Math.min(2.5, s));
    const rect = b.getBoundingClientRect();
    if (cx == null) { cx = rect.width / 2; cy = rect.height / 2; }
    const ox = (b.scrollLeft + cx - ui.padX) / old, oy = (b.scrollTop + cy - ui.padY) / old;
    ui.scale = s; applyScale();
    b.scrollLeft = ox * s + ui.padX - cx; b.scrollTop = oy * s + ui.padY - cy;
  }
  // 把圖上某一點（圖座標）放到畫面中央
  function centerOn(x, y) {
    const b = $('#board'), s = ui.scale;
    b.scrollLeft = x * s + ui.padX - b.clientWidth / 2;
    b.scrollTop = y * s + ui.padY - b.clientHeight / 2;
  }
  const centerRoot = () => { const r = cur.L.pos[cur.t.root]; centerOn(r.x + r.w / 2, r.y + r.h / 2); };
  const centerAll = () => centerOn(cur.L.w / 2, cur.L.h / 2);
  function fit() {
    if (!cur) return;
    const b = $('#board');
    const s = Math.min((b.clientWidth - MARGIN * 2) / cur.L.w, (b.clientHeight - MARGIN * 2) / cur.L.h, 1.2);
    ui.scale = Math.max(0.25, s); applyScale(); centerAll();
  }
  // 開啟時：放得下就 100% 置中；放不下就縮到還看得清楚的大小（最小 60%），以總目標為中心
  function fitIfLarge() {
    if (!cur) return;
    const b = $('#board');
    const s = Math.min(1, (b.clientWidth - MARGIN * 2) / cur.L.w, (b.clientHeight - MARGIN * 2) / cur.L.h);
    ui.scale = Math.max(0.6, s); applyScale();
    if (s < 0.6) centerRoot(); else centerAll();
  }
  function scrollIntoView(id) {
    if (!cur || !cur.L.pos[id]) return;
    const r = cur.L.pos[id], b = $('#board'), s = ui.scale;
    const x = r.x * s + ui.padX, y = r.y * s + ui.padY, w = r.w * s, h = r.h * s;
    if (x < b.scrollLeft) b.scrollLeft = x - 20;
    else if (x + Math.min(w, b.clientWidth) > b.scrollLeft + b.clientWidth) b.scrollLeft = x + Math.min(w, b.clientWidth) - b.clientWidth + 20;
    if (y < b.scrollTop) b.scrollTop = y - 20;
    else if (y + h > b.scrollTop + b.clientHeight - 70) b.scrollTop = y + h - b.clientHeight + 90;
  }

  // ---------- 統計面板 ----------
  function renderStats(info) {
    const el = $('#stats');
    el.hidden = !ui.statsOpen;
    if (!ui.statsOpen) return;
    const close = '<button class="btn sm stats-close" id="statsClose">關閉</button>';
    if (P.settings.view === 'budget') return renderBudgetTable(info, close);
    const st = stats(P, info);
    let h = `<h3>承辦人統計 ${close}</h3><table class="stbl"><tr><th>承辦人</th><th>件數</th><th>協辦</th><th>經費合計</th><th>占比</th><th>逾期</th></tr>`;
    P.people.forEach((x) => {
      const r = st.rows[x.id];
      const pct = st.total ? (r.money / st.total) * 100 : 0;
      h += `<tr class="row ${ui.hl === x.id ? 'sel' : ''}" data-pid="${x.id}"><td><i class="dot" style="background:${x.color}"></i>${esc(x.name)}</td><td>${r.count}</td><td>${r.co}</td><td>${money(r.money)}</td><td>${pct.toFixed(1)}%<div class="pbar"><i style="width:${pct}%;background:${x.color}"></i></div></td><td style="color:${r.overdue ? 'var(--danger)' : ''}">${r.overdue}</td></tr>`;
    });
    if (st.unassigned) h += `<tr><td class="muted">未指派</td><td></td><td></td><td>${money(st.unassigned)}</td><td>${(st.total ? st.unassigned / st.total * 100 : 0).toFixed(1)}%</td><td></td></tr>`;
    h += `<tr class="tot"><td>合計</td><td></td><td></td><td>${money(st.total)}</td><td>100%</td><td></td></tr></table>`;
    h += `<p class="hint">點某位承辦人，畫布上只亮他負責的積木，其餘變淡；再點一次取消。<br>經費全部算給主辦人（第一位），評估中的工作不計入。`;
    if (!P.people.length) h += '<br><b>尚未建立承辦人名單</b>，請到「☰ 功能 → 承辦人名單」新增。';
    h += '</p>';
    if (ui.hl) h += `<button class="btn sm" id="clearHl">取消高亮</button>`;
    el.innerHTML = h;
  }
  function budgetRows(info) {
    const rows = [];
    Object.values(P.nodes).forEach((n) => {
      const i = info[n.id];
      if (!num(n.budget) || i.isEval) return;
      let a = P.nodes[n.parent], top = true;
      while (a) { if (num(a.budget)) { top = false; break; } a = P.nodes[a.parent]; }
      rows.push({ n, i, top, budget: num(n.budget), spent: i.spent, rate: num(n.budget) ? i.spent / num(n.budget) : 0 });
    });
    return rows;
  }
  function renderBudgetTable(info, close) {
    const rows = budgetRows(info);
    let h = `<h3>預算執行率 ${close}</h3>`;
    if (!rows.length) h += '<p class="hint">還沒有積木填寫「核定預算」。雙擊積木 → 填入核定預算與已支用，就會出現在這裡。</p>';
    else {
      h += '<table class="stbl"><tr><th>項目</th><th>核定預算</th><th>已支用</th><th>執行率</th></tr>';
      let tb = 0, ts = 0;
      rows.forEach((r) => {
        if (r.top) { tb += r.budget; ts += r.spent; }
        const pct = Math.min(100, r.rate * 100);
        h += `<tr class="row" data-nid="${r.n.id}"><td style="white-space:normal">${r.top ? '' : '　'}${esc(r.n.name)}<div class="muted" style="font-size:11px">${esc(sourceName(r.i.source) || '未指定來源')}</div></td><td>${money(r.budget)}</td><td>${money(r.spent)}</td><td>${(r.rate * 100).toFixed(1)}%<div class="pbar"><i style="width:${pct}%;background:${r.rate > 1 ? 'var(--danger)' : 'var(--ok)'}"></i></div></td></tr>`;
      });
      h += `<tr class="tot"><td>合計（最上層）</td><td>${money(tb)}</td><td>${money(ts)}</td><td>${tb ? (ts / tb * 100).toFixed(1) : 0}%</td></tr></table>`;
      h += '<p class="hint">執行率＝已支用 ÷ 核定預算。母積木沒填已支用時，自動加總子積木的已支用。</p>';
    }
    $('#stats').innerHTML = h;
  }

  // ---------- 時程面 ----------
  function renderTime(info) {
    const today = todayStr();
    const d = parseD(today);
    const endWeek = new Date(d); endWeek.setDate(d.getDate() + (7 - (d.getDay() || 7)));
    const endMonth = new Date(d.getFullYear(), d.getMonth() + 1, 0);
    const G = { late: [], week: [], month: [], later: [], none: [] };
    let done = 0;
    Object.values(P.nodes).forEach((n) => {
      const i = info[n.id];
      if (n.id === P.rootId || i.isEval) return;
      if (ui.hl && !i.people.includes(ui.hl)) return;
      if (i.status === 'done') { if (n.deadline) done++; return; }
      if (!n.deadline) { if (!n.children.length) G.none.push(n); return; }
      if (n.deadline < today) G.late.push(n);
      else if (n.deadline <= ymd(endWeek)) G.week.push(n);
      else if (n.deadline <= ymd(endMonth)) G.month.push(n);
      else G.later.push(n);
    });
    const sec = (key, title) => {
      const list = G[key].sort((a, b) => (a.deadline || '9').localeCompare(b.deadline || '9'));
      if (!list.length && key === 'none') return '';
      let h = `<div class="tgroup ${key}"><h4><span>${title}</span><span>${list.length} 項</span></h4>`;
      if (!list.length) h += '<div class="titem muted" style="cursor:default">沒有項目</div>';
      list.forEach((n) => {
        const i = info[n.id];
        const ppl = i.people.map((pid) => person(pid)).filter(Boolean).map((x) => `<i class="dot" style="background:${x.color}"></i>${esc(x.name)}`).join(' ');
        const du = n.deadline ? daysUntil(n.deadline) : null;
        const dtxt = du == null ? '' : du < 0 ? `逾期 ${-du} 天` : du === 0 ? '今天到期' : `剩 ${du} 天`;
        h += `<div class="titem" data-nid="${n.id}"><div>${P.settings.simple ? '' : STATUS[i.status].icon}</div><div class="tmain"><div class="tpath">${esc(pathOf(n.id).slice(0, -1).join(' › '))}</div><div class="tname ${n.key ? 'key' : ''}">${P.settings.simple ? '' : i.icon + ' '}${esc(n.name || '（未命名）')}${n.key && !P.settings.simple ? ' 🔥' : ''}</div><div class="muted" style="font-size:12px">${ppl}</div></div><div class="tdate"><b>${fmtDate(n.deadline)}</b>${dtxt}</div></div>`;
      });
      return h + '</div>';
    };
    let h = `<div style="max-width:900px;margin:0 auto 10px" class="hint">時程面：所有未完成的工作依期限排列${ui.hl ? `（只看 ${esc(person(ui.hl).name)}）` : ''}。已完成且有期限的工作共 ${done} 項。點一列可編輯。</div>`;
    h += sec('late', '⚠️ 已逾期') + sec('week', '📅 本週到期') + sec('month', '🗓️ 本月到期') + sec('later', '⏭️ 之後') + sec('none', '❔ 末端工作未填期限');
    $('#timeView').innerHTML = h;
  }

  // ================= 編輯動作 =================
  function addNode(mode) { // mode: 'sib' | 'child'
    const base = P.nodes[ui.sel] || P.nodes[P.rootId];
    let parent, idx;
    if (mode === 'child' || base.id === P.rootId) { parent = base; idx = base.children.length; }
    else { parent = P.nodes[base.parent]; idx = parent.children.indexOf(base.id) + 1; }
    const n = blankNode(parent.id, { name: '' });
    commit(() => {
      P.nodes[n.id] = n; parent.children.splice(idx, 0, n.id); parent.collapsed = false; ui.sel = n.id;
    }, 'new:' + n.id);
    if (P.settings.view !== 'biz') { P.settings.view = 'biz'; render(); }
    startInline(n.id, true);
  }
  function deleteNode(id) {
    if (!id || id === P.rootId) return;
    const n = P.nodes[id];
    const cnt = countDesc(id);
    const go = () => {
      if (cnt) snapshot('刪除「' + (n.name || '未命名') + '」前');
      commit(() => {
        const rm = (x) => { P.nodes[x].children.forEach(rm); delete P.nodes[x]; };
        const par = P.nodes[n.parent];
        const idx = par.children.indexOf(id);
        par.children.splice(idx, 1);
        rm(id);
        ui.sel = par.children[Math.min(idx, par.children.length - 1)] || par.id;
      });
      closeModal();
    };
    if (cnt) confirmBox(`「${n.name || '未命名'}」底下還有 ${cnt} 塊積木，確定一起刪除？`, go, '刪除', true);
    else go();
  }
  function toggleFold(id) {
    const n = P.nodes[id];
    if (!n || !n.children.length) return;
    commit(() => { n.collapsed = !n.collapsed; });
  }
  function moveNode(id, targetId, mode) {
    if (id === targetId || isAncestor(id, targetId)) return toast('不能移到自己底下');
    commit(() => {
      const n = P.nodes[id];
      n.off = null;
      const old = P.nodes[n.parent];
      old.children.splice(old.children.indexOf(id), 1);
      const tg = P.nodes[targetId];
      if (mode === 'child') { tg.children.push(id); n.parent = tg.id; tg.collapsed = false; }
      else {
        const par = P.nodes[tg.parent];
        const i = par.children.indexOf(targetId) + (mode === 'after' ? 1 : 0);
        par.children.splice(i, 0, id); n.parent = par.id;
      }
      ui.sel = id;
    });
  }
  function moveOffset(id, dx, dy) {
    const key = P.settings.dir;
    commit(() => {
      const n = P.nodes[id];
      n.off = n.off || {};
      const o = n.off[key] || { x: 0, y: 0 };
      n.off[key] = { x: Math.round(o.x + dx), y: Math.round(o.y + dy) };
      ui.sel = id;
    });
  }
  function resetOffsets(id) {
    commit(() => {
      const walk = (x) => { const n = P.nodes[x]; if (n.off) n.off[P.settings.dir] = null; n.children.forEach(walk); };
      walk(id || P.rootId);
    });
    toast(id ? '已恢復自動排列' : '全部節點已恢復自動排列');
  }
  function assignPerson(k) {
    const n = P.nodes[ui.sel], x = P.people[k];
    if (!n || !x) return;
    commit(() => {
      if (n.people[0] === x.id) n.people = n.people.slice(1);
      else n.people = [x.id].concat(n.people.filter((q) => q !== x.id));
    });
    toast(n.people[0] === x.id ? `主辦：${x.name}` : `已取消 ${x.name}`);
  }

  // 直接在積木上打字
  function startInline(id, isNew) {
    if (!cur || !cur.L.pos[id]) return;
    const r = cur.L.pos[id];
    const n = P.nodes[id];
    const inp = document.createElement('input');
    inp.className = 'inline-ed'; inp.value = n.name; inp.placeholder = '輸入名稱';
    inp.style.left = (r.x + 8) + 'px'; inp.style.top = (r.y + 30) + 'px'; inp.style.width = Math.max(120, r.w - 16) + 'px';
    $('#tree').appendChild(inp);
    ui.editingId = id;
    scrollIntoView(id);
    inp.focus({ preventScroll: true }); inp.select();
    let done = false;
    const finish = (val, then) => {
      if (done) return; done = true; ui.editingId = null;
      const v = val.trim();
      if (v !== n.name) commit(() => { P.nodes[id].name = v || (isNew ? '新積木' : n.name); }, isNew ? 'new:' + id : null);
      else if (isNew && !v) commit(() => { P.nodes[id].name = '新積木'; }, 'new:' + id);
      else render();
      if (then) then();
    };
    inp.addEventListener('keydown', (e) => {
      if (e.isComposing || e.keyCode === 229) return;
      if (e.key === 'Enter') { e.preventDefault(); finish(inp.value); }
      else if (e.key === 'Tab') { e.preventDefault(); finish(inp.value, () => addNode(e.shiftKey ? 'sib' : 'child')); }
      else if (e.key === 'Escape') { e.preventDefault(); finish(isNew ? inp.value : n.name); }
      e.stopPropagation();
    });
    inp.addEventListener('blur', () => finish(inp.value));
    inp.addEventListener('pointerdown', (e) => e.stopPropagation());
  }

  // ================= 對話框 =================
  function openModal(title, body, foot, wide) {
    const w = $('#modalWrap');
    w.innerHTML = `<div class="modal ${wide ? 'wide' : ''}" role="dialog" aria-modal="true"><div class="mhead"><h2>${title}</h2><button class="mx" aria-label="關閉">×</button></div><div class="mbody"></div><div class="mfoot"></div></div>`;
    const mb = $('.mbody', w);
    if (typeof body === 'string') mb.innerHTML = body; else mb.appendChild(body);
    const mf = $('.mfoot', w);
    if (foot) { if (typeof foot === 'string') mf.innerHTML = foot; else mf.appendChild(foot); } else mf.remove();
    w.hidden = false;
    $('.mx', w).onclick = closeModal;
    w.onclick = (e) => { if (e.target === w) closeModal(); };
    return w;
  }
  function closeModal() { const w = $('#modalWrap'); if (w.hidden) return; w.hidden = true; w.innerHTML = ''; ui.lastCo = null; if (closeModal.after) { const f = closeModal.after; closeModal.after = null; f(); } }
  function confirmBox(msg, ok, okText, danger) {
    openModal('請確認', `<p style="font-size:15px;line-height:1.6;margin:4px 0">${esc(msg)}</p>`,
      `<button class="btn" data-c="no">取消</button><button class="btn ${danger ? 'dng' : 'pri'}" data-c="ok">${okText || '確定'}</button>`);
    $('#modalWrap [data-c=no]').onclick = closeModal;
    $('#modalWrap [data-c=ok]').onclick = () => ok();
  }
  function promptBox(title, label, val, ok) {
    openModal(title, `<div class="frm"><label class="full">${label}<input id="pbv" value="${esc(val)}"></label></div>`,
      `<button class="btn" data-c="no">取消</button><button class="btn pri" data-c="ok">確定</button>`);
    const i = $('#pbv'); i.focus(); i.select();
    const go = () => { const v = i.value.trim(); if (v) { closeModal(); ok(v); } };
    i.onkeydown = (e) => { if (e.key === 'Enter' && !e.isComposing) go(); };
    $('#modalWrap [data-c=no]').onclick = closeModal;
    $('#modalWrap [data-c=ok]').onclick = go;
  }

  // ---------- 積木編輯面板 ----------
  function openEditor(id) {
    const n = P.nodes[id];
    if (!n) return;
    ui.sel = id; render();
    const info = compute(P);
    const i = info[id];
    const isLeaf = !n.children.length;
    const isRoot = id === P.rootId;
    const depth = i.depth;
    const inhP = !n.people.length && i.people.length ? `（目前沿用上層：${i.people.map((q) => person(q)?.name).filter(Boolean).join('、')}）` : '';
    const inhS = !n.source && i.source ? `沿用上層（${esc(sourceName(i.source))}）` : '沿用上層';
    const statusOpts = [['', isLeaf ? '自動（未開始）' : `自動（依子項：${STATUS[i.status].label}）`]].concat(Object.keys(STATUS).map((k) => [k, STATUS[k].icon + ' ' + STATUS[k].label]));
    const nodeOpts = [];
    const walk = (x, d) => { if (x === id) return; nodeOpts.push(`<option value="${x}">${'　'.repeat(d)}${esc(P.nodes[x].name || '（未命名）')}</option>`); P.nodes[x].children.forEach((c) => walk(c, d + 1)); };
    walk(P.rootId, 0);
    const body = document.createElement('div');
    body.innerHTML = `<div class="frm">
      <label class="full">工作名稱（建議 20 字內）<input data-f="name" value="${esc(n.name)}" maxlength="60"></label>
      <div class="full"><div style="font-size:12px;color:var(--ink2);font-weight:600;margin-bottom:4px">圖示 <span class="muted" style="font-weight:400">目前：${esc(n.icon || ('沿用' + (i.icon ? ' ' + i.icon : '上層')))}</span></div>
        <div class="chips" id="emoBox">${EMOJIS.map((e) => `<button class="emo ${n.icon === e ? 'on' : ''}" data-emo="${e}">${e}</button>`).join('')}
        <input class="inp" data-f="icon" value="${esc(n.icon)}" placeholder="其他" style="width:70px;min-height:36px;padding:4px 6px"><button class="btn sm" data-emo="">清除</button></div></div>
      <div class="full"><div style="font-size:12px;color:var(--ink2);font-weight:600;margin-bottom:4px">承辦人（依點選順序，第一位為主辦）<span class="muted" style="font-weight:400">${esc(inhP)}</span></div>
        <div class="chips" id="pplBox"></div><div class="hint" id="pplNow" style="margin-top:4px"></div></div>
      <label>經費（元）${isLeaf ? '' : '— 自動加總'}<input data-f="cost" inputmode="numeric" value="${isLeaf ? (n.cost || '') : money(i.cost)}" ${isLeaf ? '' : 'disabled'} placeholder="0"></label>
      <label>核定預算（元）<input data-f="budget" inputmode="numeric" value="${n.budget || ''}" placeholder="選填"></label>
      <label>已支用（元）<input data-f="spent" inputmode="numeric" value="${n.spent || ''}" placeholder="${!num(n.spent) && i.spent ? '子項合計 ' + money(i.spent) : '選填'}"></label>
      <label>經費來源<select data-f="source"><option value="">${inhS}</option>${P.sources.map((s) => `<option value="${s.id}" ${n.source === s.id ? 'selected' : ''}>${esc(s.name)}</option>`).join('')}</select></label>
      <label>期限<input type="date" data-f="deadline" value="${esc(n.deadline)}"></label>
      <label>進度<select data-f="status">${statusOpts.map(([k, l]) => `<option value="${k}" ${n.status === k ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
      <label class="full" style="flex-direction:row;align-items:center;gap:8px;font-size:14px"><input type="checkbox" data-f="key" ${n.key ? 'checked' : ''} style="width:20px;height:20px"> 🔥 重點工作（急件或長官交辦，名稱變紅字）</label>
      <label class="full">內容說明（積木下方小字，建議 30 字內）<input data-f="desc" value="${esc(n.desc)}" maxlength="80"></label>
      <label class="full">備註（會議紀錄、廠商、文號）<textarea data-f="note">${esc(n.note)}</textarea></label>
      ${depth === 1 ? `<label class="full">類別顏色<select data-f="color"><option value="">自動（依順序）</option>${CAT_COLORS.map(([nm, c]) => `<option value="${c}" ${n.color === c ? 'selected' : ''}>${nm}</option>`).join('')}</select></label>` : ''}
      ${isRoot ? '' : `<div class="full"><div style="font-size:12px;color:var(--ink2);font-weight:600;margin-bottom:4px">位置</div><div class="chips">
        <button class="btn sm" data-mv="up">← 往前</button><button class="btn sm" data-mv="down">往後 →</button><button class="btn sm" data-mv="out">升一層</button>
        <select class="inp" data-mv="to" style="width:auto;flex:1;min-width:160px;min-height:32px;padding:4px"><option value="">移到…底下</option>${nodeOpts.join('')}</select></div>
        <button class="btn sm" data-mv="reset" style="margin-top:6px">↺ 恢復自動位置</button>
        <div class="hint">拖到另一個節點上＝改層級；拖到空白處＝自由移動位置（底下的節點一起移）。手機長按再拖。</div></div>`}
    </div>`;
    const foot = document.createElement('div');
    foot.style.cssText = 'display:flex;gap:8px;flex-wrap:wrap;width:100%';
    foot.innerHTML = `${isRoot ? '' : '<button class="btn dng" data-a="del">🗑 刪除</button>'}<button class="btn" data-a="child">＋下層</button>${isRoot ? '' : '<button class="btn" data-a="sib">＋同層</button>'}<span class="spacer"></span><button class="btn pri" data-a="ok">完成</button>`;
    openModal(isRoot ? '編輯最上層（總目標）' : '編輯積木', body, foot, true);
    const set = (f, v) => commit(() => { P.nodes[id][f] = v; }, 'ed:' + id + ':' + f);
    $$('[data-f]', body).forEach((el) => {
      const f = el.dataset.f;
      const ev = el.type === 'checkbox' || el.tagName === 'SELECT' || el.type === 'date' ? 'change' : 'input';
      el.addEventListener(ev, () => {
        let v = el.type === 'checkbox' ? el.checked : el.value;
        if (['cost', 'budget', 'spent'].includes(f)) v = num(v);
        if (f === 'icon') { v = v.trim(); $$('.emo', body).forEach((b) => b.classList.toggle('on', b.dataset.emo === v)); }
        set(f, v);
      });
    });
    $$('[data-emo]', body).forEach((b) => (b.onclick = () => {
      set('icon', b.dataset.emo); $('[data-f=icon]', body).value = b.dataset.emo;
      $$('.emo', body).forEach((x) => x.classList.toggle('on', x === b));
    }));
    const drawPpl = () => {
      const cur = P.nodes[id].people;
      $('#pplBox', body).innerHTML = P.people.map((x) => {
        const k = cur.indexOf(x.id);
        return `<button class="chip ${k >= 0 ? 'on' : ''}" data-pid="${x.id}"><i class="dot" style="background:${x.color}"></i>${esc(x.name)}${k >= 0 ? `<span class="ord">${k === 0 ? '主' : '協'}</span>` : ''}</button>`;
      }).join('') + (P.people.length ? '' : '<span class="hint">尚未建立承辦人名單（☰ 功能 → 承辦人名單）</span>');
      $('#pplNow', body).innerHTML = cur.length ? '主辦：' + esc(person(cur[0])?.name || '') + (cur.length > 1 ? '；協辦：' + cur.slice(1).map((q) => `${esc(person(q)?.name || '')} <a href="#" data-pri="${q}">設為主辦</a>`).join('、') : '') : '';
      $$('[data-pid]', body).forEach((b) => (b.onclick = () => {
        const pid = b.dataset.pid; const arr = P.nodes[id].people.slice();
        const k = arr.indexOf(pid); if (k >= 0) arr.splice(k, 1); else arr.push(pid);
        set('people', arr); ui.lastCo = null; drawPpl();
      }));
      $$('[data-pri]', body).forEach((a) => (a.onclick = (e) => {
        e.preventDefault(); const q = a.dataset.pri;
        set('people', [q].concat(P.nodes[id].people.filter((z) => z !== q))); ui.lastCo = null; drawPpl();
      }));
    };
    drawPpl();
    $$('[data-mv]', body).forEach((b) => {
      const go = () => {
        const n2 = P.nodes[id], par = P.nodes[n2.parent];
        const k = par.children.indexOf(id);
        const mv = b.dataset.mv;
        if (mv === 'up' && k > 0) moveNode(id, par.children[k - 1], 'before');
        else if (mv === 'down' && k < par.children.length - 1) moveNode(id, par.children[k + 1], 'after');
        else if (mv === 'out' && par.parent) moveNode(id, par.id, 'after');
        else if (mv === 'to' && b.value) { moveNode(id, b.value, 'child'); closeModal(); }
        else if (mv === 'reset') resetOffsets(id);
      };
      if (b.tagName === 'SELECT') b.onchange = go; else b.onclick = go;
    });
    $$('[data-a]', foot).forEach((b) => (b.onclick = () => {
      const a = b.dataset.a;
      if (a === 'ok') closeModal();
      else if (a === 'del') { closeModal(); deleteNode(id); }
      else { closeModal(); addNode(a); }
    }));
    const nameInp = $('[data-f=name]', body);
    nameInp.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.isComposing) closeModal(); });
    if (window.innerWidth > 700) { nameInp.focus(); nameInp.select(); }
  }

  // ---------- 首頁 ----------
  function showHome() {
    ui.home = true;
    document.body.classList.add('at-home');
    $('#home').hidden = false;
    renderHome();
  }
  function hideHome() {
    ui.home = false;
    document.body.classList.remove('at-home');
    $('#home').hidden = true;
    layoutTop();
  }
  function fmtTime(ts) {
    if (!ts) return '';
    const d = new Date(ts), now = new Date();
    if (ymd(d) === ymd(now)) return '今天 ' + hm(d);
    return `${d.getFullYear() === now.getFullYear() ? '' : d.getFullYear() + '/'}${d.getMonth() + 1}/${d.getDate()} ${hm(d)}`;
  }
  function renderHome() {
    const list = store.projects.slice().sort((a, b) => (b.updated || 0) - (a.updated || 0));
    $('#homeCount').textContent = list.length ? `${list.length} 個` : '';
    $('#homeList').innerHTML = list.length ? list.map((p) => {
      const info = compute(p);
      const nodes = Object.keys(p.nodes).length - 1;
      let late = 0;
      Object.values(p.nodes).forEach((n) => { if (info[n.id].overdue) late++; });
      return `<div class="pcard ${P && p.id === P.id ? 'cur' : ''}">
        <button class="pmain" data-open="${p.id}"><span class="ptag ${p.kind === 'staff' ? 'staff' : ''}">${KIND_LABEL[p.kind] || '主管角度'}</span>
          <span class="pname">${esc(p.name)}</span>
          <span class="pstats"><div><b>${nodes}</b>工作項目</div><div><b>${p.people.length}</b>人員</div><div><b>${money(info[p.rootId].cost)}</b>經費（元）</div></span>
          ${late ? `<span class="hint" style="color:var(--danger);display:block;margin-top:8px">⚠ ${late} 項已逾期</span>` : ''}</button>
        <div class="pfoot"><span>最後編輯 ${fmtTime(p.updated)}</span><span class="spacer"></span>
          <button data-ren="${p.id}" title="改名">${icon('edit')}</button><button data-dup="${p.id}" title="複製">${icon('copy')}</button>
          <button data-bk="${p.id}" title="下載備份">${icon('download')}</button><button class="dng" data-del="${p.id}" title="刪除">${icon('trash')}</button></div></div>`;
    }).join('') : '<div class="empty" style="grid-column:1/-1;background:#fff;border:1px dashed var(--line);border-radius:12px">還沒有專案。從下方選一種方式開始吧。</div>';
    const days = Math.floor((Date.now() - (store.lastBackup || store.created || Date.now())) / 86400000);
    $('#homeNotice').innerHTML = list.length && days >= 7
      ? `<div class="home-note warn" style="margin-top:20px">${icon('alert')}<div>已經 ${days} 天沒有匯出備份。資料只存在這個瀏覽器，建議現在備份一份。　<button class="btn sm pri" id="homeBk2">立即備份全部專案</button></div></div>` : '';
    if ($('#homeBk2')) $('#homeBk2').onclick = () => { backup(true); renderHome(); };
    const byId = (id) => store.projects.find((x) => x.id === id);
    $$('#homeList [data-open]').forEach((b) => (b.onclick = () => switchProject(b.dataset.open)));
    $$('#homeList [data-ren]').forEach((b) => (b.onclick = () => {
      const p = byId(b.dataset.ren);
      promptBox('專案改名', '專案名稱', p.name, (v) => { renameProject(p, v); renderHome(); });
    }));
    $$('#homeList [data-dup]').forEach((b) => (b.onclick = () => {
      const p = clone(byId(b.dataset.dup)); p.id = uid(); p.name += '（複本）'; p.updated = Date.now();
      store.projects.push(p); save(); renderHome(); toast('已複製');
    }));
    $$('#homeList [data-bk]').forEach((b) => (b.onclick = () => backupProject(byId(b.dataset.bk))));
    $$('#homeList [data-del]').forEach((b) => (b.onclick = () => {
      const p = byId(b.dataset.del);
      confirmBox(`確定刪除專案「${p.name}」？刪除前會自動保留一份快照，可從「歷史版本」還原。`, () => {
        snapshot('刪除專案「' + p.name + '」前');
        store.projects = store.projects.filter((x) => x !== p);
        if (P === p) { P = store.projects[0] || null; ui.undo = []; ui.redo = []; ui.sel = null; }
        save(); closeModal(); renderHome();
      }, '刪除', true);
    }));
  }
  function renameProject(p, v) {
    const r = p.nodes[p.rootId]; if (!r.name || r.name === p.name) r.name = v;
    p.name = v; save(); if (p === P && !ui.home) render();
  }
  function startNew(kind) {
    if (kind === 'chief') return chiefWizard();
    if (kind === 'staff') return staffWizard();
    newProjectFlow(kind);
  }
  function newProjectFlow(kind) {
    const def = kind === 'sample' ? '遊憩科（範例）' : '新專案';
    promptBox('新增專案', '專案名稱（例如：遊憩科、王小明的工作）', def, (name) => {
      const p = kind === 'blank' ? newProject(name, 'chief') : fromTemplate('chief', name);
      if (kind === 'blank') addPerson(p, { name: '我' });
      store.projects.push(p); switchProject(p.id);
      if (kind !== 'blank') toast('已開啟範例。範例裡的承辦人A～F 是代號，可到「功能 → 承辦人名單」換成真實姓名。', 5000);
    });
  }


  // ---------- 承辦人引導建立 ----------
  // 三步驟：基本資料 → 負責哪些業務類別 → 每類有哪些案件；只建立填了的內容，不放範例
  function staffWizard() {
    const PRESETS = window.DB_TEMPLATES.chief.filter((c) => !/未來/.test(c.name)).map((c) => ({ name: c.name, icon: c.icon }));
    const st = { step: 1, name: '', title: '', unit: '', cats: [], co: true, tmp: true, cases: {} };
    const body = document.createElement('div');
    const foot = document.createElement('div');
    foot.style.cssText = 'display:flex;gap:8px;width:100%;align-items:center';
    const field = (label, key, ph, extra) => `<label class="full">${label}<input data-w="${key}" value="${esc(st[key])}" placeholder="${ph}" ${extra || ''}></label>`;
    const steps = ['基本資料', '負責的業務', '手上的案件'];
    const draw = () => {
      const head = `<div class="wiz-steps">${steps.map((t, k) => `<span class="${k + 1 === st.step ? 'on' : k + 1 < st.step ? 'done' : ''}">${k + 1 < st.step ? '✓' : k + 1} ${t}</span>`).join('')}</div>`;
      if (st.step === 1) {
        body.innerHTML = head + `<p class="hint" style="margin-top:0">先告訴我你是誰。這張圖的最上層就是你自己，底下的工作都會自動算在你名下。</p>
          <div class="frm">${field('你的姓名 *', 'name', '例如：王小明', 'maxlength="20"')}${field('職稱（選填）', 'title', '例如：技士')}${field('單位（選填）', 'unit', '例如：遊憩科')}</div>`;
      } else if (st.step === 2) {
        const all = PRESETS.concat(st.cats.filter((c) => !PRESETS.some((x) => x.name === c.name)));
        body.innerHTML = head + `<p class="hint" style="margin-top:0">你負責哪幾類業務？點選即可，可以多選，之後也能再加。</p>
          <div class="chips">${all.map((c) => `<button class="chip ${st.cats.some((x) => x.name === c.name) ? 'on' : ''}" data-cat="${esc(c.name)}">${esc(c.icon || '')} ${esc(c.name)}</button>`).join('')}</div>
          <div style="display:flex;gap:6px;margin-top:10px"><input class="inp" id="wizCustom" placeholder="其他類別，輸入後按「加入」"><button class="btn" id="wizAdd">加入</button></div>
          <div class="menu-sec">另外幫你準備（建議保留）</div>
          <label class="chk" style="display:flex;margin-bottom:6px"><input type="checkbox" data-wc="co" ${st.co ? 'checked' : ''}> 🤝 協辦事項 — 別人主辦、你協辦的工作，也有期限可追</label>
          <label class="chk" style="display:flex"><input type="checkbox" data-wc="tmp" ${st.tmp ? 'checked' : ''}> ⚡ 臨時交辦 — 長官交辦的事先記在這裡，避免只記在腦袋裡</label>`;
      } else {
        body.innerHTML = head + (st.cats.length ? `<p class="hint" style="margin-top:0">每一類現在手上有哪些案件？<b>一行一個</b>，不確定可以先空著。作業步驟、期限、經費之後在圖上補。</p>
          ${st.cats.map((c, k) => `<label class="full" style="display:block;margin-bottom:12px"><div style="font-weight:600;margin-bottom:4px">${esc(c.icon || '')} ${esc(c.name)}</div>
          <textarea class="inp" data-case="${k}" rows="3" placeholder="例如：\n年度活動計畫\n委外活動案">${esc(st.cases[c.name] || '')}</textarea></label>`).join('')}`
          : '<p class="hint" style="margin-top:0">你沒有選業務類別，會先建立一張只有你自己的圖，之後在圖上按 Tab（手機按「＋下層」）新增。</p>');
      }
      foot.innerHTML = `${st.step > 1 ? '<button class="btn" data-nav="-1">← 上一步</button>' : ''}<span class="spacer"></span>
        ${st.step < 3 ? '<button class="btn pri" data-nav="1">下一步 →</button>' : '<button class="btn pri" data-nav="done">完成，開始使用</button>'}`;
      $$('[data-w]', body).forEach((el) => (el.oninput = () => { st[el.dataset.w] = el.value; }));
      const nameInp = $('[data-w=name]', body);
      if (nameInp) { nameInp.focus(); nameInp.onkeydown = (e) => { if (e.key === 'Enter' && !e.isComposing) go(1); }; }
      $$('[data-cat]', body).forEach((b) => (b.onclick = () => {
        const nm = b.dataset.cat, k = st.cats.findIndex((x) => x.name === nm);
        if (k >= 0) st.cats.splice(k, 1); else st.cats.push(PRESETS.find((x) => x.name === nm) || { name: nm, icon: catIconFor(nm) });
        draw();
      }));
      const addC = () => {
        const v = $('#wizCustom', body).value.trim();
        if (v && !st.cats.some((x) => x.name === v)) st.cats.push({ name: v, icon: catIconFor(v) });
        draw();
      };
      if ($('#wizAdd', body)) { $('#wizAdd', body).onclick = addC; $('#wizCustom', body).onkeydown = (e) => { if (e.key === 'Enter' && !e.isComposing) addC(); }; }
      $$('[data-wc]', body).forEach((el) => (el.onchange = () => { st[el.dataset.wc] = el.checked; }));
      $$('[data-case]', body).forEach((el) => (el.oninput = () => { st.cases[st.cats[+el.dataset.case].name] = el.value; }));
      $$('[data-nav]', foot).forEach((b) => (b.onclick = () => go(b.dataset.nav)));
    };
    const go = (d) => {
      if (d === 'done') return finish();
      d = +d;
      if (d > 0 && st.step === 1 && !st.name.trim()) { toast('請先填你的姓名'); return; }
      st.step = Math.max(1, Math.min(3, st.step + d)); draw();
    };
    const finish = () => {
      const name = st.name.trim();
      const p = newProject(`${name} 的工作清單`, 'staff');
      const me = addPerson(p, { name, title: st.title.trim(), status: '正式' });
      window.DB_TEMPLATES.SOURCES.forEach((x) => p.sources.push({ id: uid(), name: x }));
      const root = p.nodes[p.rootId];
      root.people = [me.id];
      if (st.unit.trim()) root.desc = st.unit.trim() + (st.title.trim() ? '・' + st.title.trim() : '');
      const add = (parentId, data) => { const n = blankNode(parentId, data); p.nodes[n.id] = n; p.nodes[parentId].children.push(n.id); return n; };
      let first = null;
      st.cats.forEach((c) => {
        const cat = add(p.rootId, { name: c.name, icon: c.icon || '' });
        (st.cases[c.name] || '').split('\n').map((x) => x.trim()).filter(Boolean).forEach((nm) => { const n = add(cat.id, { name: nm }); first = first || n.id; });
        first = first || null;
      });
      if (st.co) add(p.rootId, { name: '協辦事項', icon: '🤝', desc: '別人主辦、我協辦的工作' });
      if (st.tmp) add(p.rootId, { name: '臨時交辦', icon: '⚡', desc: '長官交辦事項，完成後收合' });
      store.projects.push(p);
      closeModal.after = null;
      closeModal();
      switchProject(p.id);
      ui.sel = first || root.children[0] || root.id; render();
      openModal('完成！接下來這樣用', `<ol style="line-height:1.9;padding-left:20px;margin:0">
        <li>點一下案件選取，按 <span class="kbd">Tab</span>（手機按「＋下層」）把案件拆成作業步驟</li>
        <li>點兩下積木可以填<b>期限、經費、核定預算、已支用</b></li>
        <li>上方切到<b>時程面</b>看哪些快到期、哪些已逾期；<b>預算面</b>看執行率</li>
        <li>資料存在這個瀏覽器，記得偶爾「☰ 功能 → 備份」</li></ol>`, '<button class="btn pri" onclick="document.querySelector(\'#modalWrap .mx\').click()">開始</button>');
    };
    draw();
    openModal('承辦人角度：建立我的工作清單', body, foot, true);
  }


  // ---------- 主管引導建立 ----------
  // 四步驟：單位 → 人員 → 業務類別 → 工作項目與主辦人；只建立填了的內容
  function chiefWizard() {
    const PRESETS = window.DB_TEMPLATES.chief.filter((c) => !/未來/.test(c.name)).map((c) => ({ name: c.name, icon: c.icon }));
    const blankP = () => ({ name: '', status: '正式' });
    const st = { step: 1, unit: '', chief: '', chiefTitle: '', people: [blankP(), blankP(), blankP()], vol: '', cats: [], items: {}, future: true };
    const body = document.createElement('div');
    const foot = document.createElement('div');
    foot.style.cssText = 'display:flex;gap:8px;width:100%;align-items:center';
    const steps = ['單位', '人員', '業務類別', '工作項目'];
    const staff = () => st.people.map((x, k) => ({ ...x, k })).filter((x) => x.name.trim());
    const draw = () => {
      const head = `<div class="wiz-steps">${steps.map((t, k) => `<span class="${k + 1 === st.step ? 'on' : k + 1 < st.step ? 'done' : ''}">${k + 1 < st.step ? '✓' : k + 1} ${t}</span>`).join('')}</div>`;
      if (st.step === 1) {
        body.innerHTML = head + `<p class="hint" style="margin-top:0">這張圖的最上層是你的單位，用來看全體的分工與預算。</p>
          <div class="frm"><label class="full">單位名稱 *<input data-w="unit" value="${esc(st.unit)}" placeholder="例如：遊憩科、企劃組" maxlength="30"></label>
          <label class="full">主管姓名（選填）<input data-w="chief" value="${esc(st.chief)}" placeholder="例如：陳大文"></label>
          <label class="full">主管職稱（選填）<input data-w="chiefTitle" value="${esc(st.chiefTitle)}" placeholder="例如：科長、組長、主任"></label></div>`;
      } else if (st.step === 2) {
        body.innerHTML = head + `<p class="hint" style="margin-top:0">單位裡有哪些承辦人？先填姓名就好，職稱、顏色之後可在「承辦人名單」補。名單順序就是快捷鍵 1～9。</p>
          ${st.people.map((x, k) => `<div class="list-row"><span class="kbd">${k + 1}</span><input class="inp" data-pn="${k}" value="${esc(x.name)}" placeholder="姓名">
            <select class="inp" data-ps="${k}" style="max-width:90px">${PERSON_STATUS.map((v) => `<option ${x.status === v ? 'selected' : ''}>${v}</option>`).join('')}</select>
            <button class="btn sm dng" data-px="${k}" title="移除">✕</button></div>`).join('')}
          <button class="btn" id="wizAddP" style="margin-top:8px">＋ 再加一位</button>
          <div class="frm" style="margin-top:12px"><label class="full">解說志工等不承辦案件的人力（人數，選填）<input data-w="vol" inputmode="numeric" value="${esc(st.vol)}" placeholder="0"></label></div>`;
      } else if (st.step === 3) {
        const all = PRESETS.concat(st.cats.filter((c) => !PRESETS.some((x) => x.name === c.name)));
        body.innerHTML = head + `<p class="hint" style="margin-top:0">單位裡有哪幾類業務？點選即可，可以多選，之後也能再加。</p>
          <div class="chips">${all.map((c) => `<button class="chip ${st.cats.some((x) => x.name === c.name) ? 'on' : ''}" data-cat="${esc(c.name)}">${esc(c.icon || '')} ${esc(c.name)}</button>`).join('')}</div>
          <div style="display:flex;gap:6px;margin-top:10px"><input class="inp" id="wizCustom" placeholder="其他類別，輸入後按「加入」"><button class="btn" id="wizAdd">加入</button></div>
          <div class="menu-sec">另外幫你準備</div>
          <label class="chk" style="display:flex"><input type="checkbox" data-wc="future" ${st.future ? 'checked' : ''}> 💡 未來可能新增業務 — 評估中的業務放這裡，不計入統計</label>`;
      } else {
        const ppl = staff();
        st.cats.forEach((c) => { if (!st.items[c.name] || !st.items[c.name].length) st.items[c.name] = [{ name: '', pi: '' }]; });
        body.innerHTML = head + (st.cats.length ? `<p class="hint" style="margin-top:0">每一類有哪些工作項目、由誰主辦？名稱空著的列會略過。經費、期限之後在圖上點兩下補。</p>
          ${st.cats.map((c) => `<div class="tgroup" style="margin-bottom:10px"><h4><span>${esc(c.icon || '')} ${esc(c.name)}</span></h4><div style="padding:6px 10px">
            ${st.items[c.name].map((it, k) => `<div class="list-row"><input class="inp" data-in="${esc(c.name)}|${k}" value="${esc(it.name)}" placeholder="工作項目，例如：年度活動計畫">
              <select class="inp" data-ip="${esc(c.name)}|${k}" style="max-width:130px"><option value="">主辦：未指派</option>${ppl.map((x) => `<option value="${x.k}" ${String(it.pi) === String(x.k) ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select>
              <button class="btn sm dng" data-ix="${esc(c.name)}|${k}">✕</button></div>`).join('')}
            <button class="btn sm" data-ia="${esc(c.name)}" style="margin-top:6px">＋ 新增項目</button></div></div>`).join('')}`
          : '<p class="hint" style="margin-top:0">你沒有選業務類別，會先建立只有單位名稱的圖，之後在圖上按 Tab（手機按「＋下層」）新增。</p>');
      }
      foot.innerHTML = `${st.step > 1 ? '<button class="btn" data-nav="-1">← 上一步</button>' : ''}<span class="spacer"></span>
        ${st.step < 4 ? '<button class="btn pri" data-nav="1">下一步 →</button>' : '<button class="btn pri" data-nav="done">完成，開始使用</button>'}`;
      $$('[data-w]', body).forEach((el) => (el.oninput = () => { st[el.dataset.w] = el.value; }));
      const first = $('[data-w=unit]', body) || $('[data-pn="0"]', body);
      if (first && window.innerWidth > 700) first.focus();
      const unitInp = $('[data-w=unit]', body);
      if (unitInp) unitInp.onkeydown = (e) => { if (e.key === 'Enter' && !e.isComposing) go(1); };
      $$('[data-pn]', body).forEach((el) => {
        el.oninput = () => { st.people[+el.dataset.pn].name = el.value; };
        el.onkeydown = (e) => { // 在最後一列按 Enter 自動多一列
          if (e.key !== 'Enter' || e.isComposing) return;
          const k = +el.dataset.pn;
          if (k === st.people.length - 1) { st.people.push(blankP()); draw(); }
          const nx = $(`[data-pn="${k + 1}"]`, body); if (nx) nx.focus();
        };
      });
      $$('[data-ps]', body).forEach((el) => (el.onchange = () => { st.people[+el.dataset.ps].status = el.value; }));
      $$('[data-px]', body).forEach((b) => (b.onclick = () => { st.people.splice(+b.dataset.px, 1); if (!st.people.length) st.people.push(blankP()); draw(); }));
      if ($('#wizAddP', body)) $('#wizAddP', body).onclick = () => { st.people.push(blankP()); draw(); $(`[data-pn="${st.people.length - 1}"]`, body).focus(); };
      $$('[data-cat]', body).forEach((b) => (b.onclick = () => {
        const nm = b.dataset.cat, k = st.cats.findIndex((x) => x.name === nm);
        if (k >= 0) st.cats.splice(k, 1); else st.cats.push(PRESETS.find((x) => x.name === nm) || { name: nm, icon: catIconFor(nm) });
        draw();
      }));
      const addC = () => { const v = $('#wizCustom', body).value.trim(); if (v && !st.cats.some((x) => x.name === v)) st.cats.push({ name: v, icon: catIconFor(v) }); draw(); };
      if ($('#wizAdd', body)) { $('#wizAdd', body).onclick = addC; $('#wizCustom', body).onkeydown = (e) => { if (e.key === 'Enter' && !e.isComposing) addC(); }; }
      $$('[data-wc]', body).forEach((el) => (el.onchange = () => { st[el.dataset.wc] = el.checked; }));
      const ref = (v) => { const i = v.lastIndexOf('|'); return [st.items[v.slice(0, i)], +v.slice(i + 1)]; };
      $$('[data-in]', body).forEach((el) => {
        el.oninput = () => { const [a, k] = ref(el.dataset.in); a[k].name = el.value; };
        el.onkeydown = (e) => {
          if (e.key !== 'Enter' || e.isComposing) return;
          const [a, k] = ref(el.dataset.in);
          if (k === a.length - 1) { a.push({ name: '', pi: a[k].pi }); draw(); }
          const nm = el.dataset.in.slice(0, el.dataset.in.lastIndexOf('|'));
          const nx = body.querySelector(`[data-in="${CSS.escape(nm + '|' + (k + 1))}"]`); if (nx) nx.focus();
        };
      });
      $$('[data-ip]', body).forEach((el) => (el.onchange = () => { const [a, k] = ref(el.dataset.ip); a[k].pi = el.value; }));
      $$('[data-ix]', body).forEach((b) => (b.onclick = () => { const [a, k] = ref(b.dataset.ix); a.splice(k, 1); draw(); }));
      $$('[data-ia]', body).forEach((b) => (b.onclick = () => { const a = st.items[b.dataset.ia]; a.push({ name: '', pi: a.length ? a[a.length - 1].pi : '' }); draw(); }));
      $$('[data-nav]', foot).forEach((b) => (b.onclick = () => go(b.dataset.nav)));
    };
    const go = (d) => {
      if (d === 'done') return finish();
      d = +d;
      if (d > 0 && st.step === 1 && !st.unit.trim()) { toast('請先填單位名稱'); return; }
      st.step = Math.max(1, Math.min(4, st.step + d)); draw();
    };
    const finish = () => {
      const unit = st.unit.trim();
      const p = newProject(unit, 'chief');
      p.settings.dir = 'both';
      if (st.chief.trim()) addPerson(p, { name: st.chief.trim(), title: st.chiefTitle.trim() || '主管', status: '正式' });
      const idOf = {};
      staff().forEach((x) => { idOf[x.k] = addPerson(p, { name: x.name.trim(), status: x.status }).id; });
      p.volunteers = num(st.vol);
      window.DB_TEMPLATES.SOURCES.forEach((x) => p.sources.push({ id: uid(), name: x }));
      const add = (parentId, data) => { const n = blankNode(parentId, data); p.nodes[n.id] = n; p.nodes[parentId].children.push(n.id); return n; };
      st.cats.forEach((c) => {
        const cat = add(p.rootId, { name: c.name, icon: c.icon || '' });
        (st.items[c.name] || []).filter((it) => it.name.trim()).forEach((it) => add(cat.id, { name: it.name.trim(), people: idOf[it.pi] ? [idOf[it.pi]] : [] }));
      });
      if (st.future) add(p.rootId, { name: '未來可能新增業務', icon: '💡', status: 'eval', desc: '評估中的業務，不計入統計' });
      store.projects.push(p);
      closeModal.after = null;
      closeModal();
      switchProject(p.id);
      ui.statsOpen = window.innerWidth > 900; render();
      openModal('完成！接下來這樣用', `<ol style="line-height:1.9;padding-left:20px;margin:0">
        <li>點兩下工作項目，填<b>經費、核定預算、期限</b>，經費會自動往上加總</li>
        <li>選取節點後按數字鍵 <span class="kbd">1</span>～<span class="kbd">9</span> 快速指派承辦人；右側<b>統計面板</b>看分工是否公平</li>
        <li>上方切到<b>人力面、預算面、時程面</b>看全科狀況</li>
        <li>「☰ 功能 → 匯出個人專案」可以把某人的工作轉給他當起始圖</li></ol>`, '<button class="btn pri" onclick="document.querySelector(\'#modalWrap .mx\').click()">開始</button>');
    };
    draw();
    openModal('主管角度：建立單位業務總覽', body, foot, true);
  }

  // ---------- 承辦人名單 ----------
  function openPeople() {
    const body = document.createElement('div');
    const draw = () => {
      body.innerHTML = `<p class="hint" style="margin-top:0">所有積木共用這份名單，改一次全部更新。名單順序就是快捷鍵 1～9 的順序。職稱含「科長、主管、組長、主任」等者在人力面歸入主管。</p>
      ${P.people.map((x, k) => `<div class="list-row" data-k="${k}">
        <span class="kbd">${k < 9 ? k + 1 : ''}</span>
        <input type="color" data-pf="color" value="${x.color}">
        <input class="inp" data-pf="name" value="${esc(x.name)}" placeholder="姓名">
        <input class="inp" data-pf="title" value="${esc(x.title)}" placeholder="職稱" style="max-width:110px">
        <select class="inp" data-pf="status" style="max-width:90px">${PERSON_STATUS.map((s) => `<option ${x.status === s ? 'selected' : ''}>${s}</option>`).join('')}</select>
        <button class="btn sm" data-pu="${k}" title="上移">↑</button><button class="btn sm dng" data-pd="${k}" title="刪除">🗑</button></div>`).join('')}
      <div style="margin-top:10px;display:flex;gap:8px;align-items:center;flex-wrap:wrap"><button class="btn" id="addP">＋ 新增承辦人</button>
      <span class="spacer"></span><label class="hint">解說志工等不承辦案件的人力（人數）<input class="inp" id="volN" inputmode="numeric" value="${P.volunteers || ''}" style="width:90px;display:inline-block;margin-left:6px"></label></div>`;
      $$('[data-pf]', body).forEach((el) => {
        const k = +el.closest('[data-k]').dataset.k, f = el.dataset.pf;
        el.addEventListener(el.tagName === 'SELECT' || el.type === 'color' ? 'change' : 'input', () => commit(() => { P.people[k][f] = el.value; }, 'pp:' + k + f));
      });
      $$('[data-pu]', body).forEach((b) => (b.onclick = () => { const k = +b.dataset.pu; if (!k) return; commit(() => { const a = P.people; [a[k - 1], a[k]] = [a[k], a[k - 1]]; }); draw(); }));
      $$('[data-pd]', body).forEach((b) => (b.onclick = () => {
        const k = +b.dataset.pd, x = P.people[k];
        const used = Object.values(P.nodes).filter((n) => n.people.includes(x.id)).length;
        const go = () => {
          commit(() => { P.people.splice(k, 1); Object.values(P.nodes).forEach((n) => (n.people = n.people.filter((q) => q !== x.id))); if (ui.hl === x.id) ui.hl = null; });
          openPeople();
        };
        if (used) confirmBox(`${x.name} 目前承辦 ${used} 塊積木，刪除後這些積木會變成未指派。確定刪除？`, go, '刪除', true); else go();
      }));
      $('#addP', body).onclick = () => { commit(() => addPerson(P, {})); draw(); const ins = $$('[data-pf=name]', body); const last = ins[ins.length - 1]; last.focus(); last.select(); };
      $('#volN', body).oninput = (e) => commit(() => { P.volunteers = num(e.target.value); }, 'vol');
    };
    draw();
    openModal('承辦人名單', body, '<button class="btn pri" onclick="document.querySelector(\'#modalWrap .mx\').click()">完成</button>', true);
  }
  function openSources() {
    const body = document.createElement('div');
    const draw = () => {
      body.innerHTML = `<p class="hint" style="margin-top:0">例如：施政預算、補助款、其他基金。預算面依此分組；末端積木沒填時沿用上層的來源。</p>
      ${P.sources.map((s, k) => `<div class="list-row"><input class="inp" data-sk="${k}" value="${esc(s.name)}"><button class="btn sm" data-su="${k}">↑</button><button class="btn sm dng" data-sd="${k}">🗑</button></div>`).join('')}
      <button class="btn" id="addS" style="margin-top:10px">＋ 新增經費來源</button>`;
      $$('[data-sk]', body).forEach((el) => el.addEventListener('input', () => commit(() => { P.sources[+el.dataset.sk].name = el.value; }, 'src' + el.dataset.sk)));
      $$('[data-su]', body).forEach((b) => (b.onclick = () => { const k = +b.dataset.su; if (!k) return; commit(() => { const a = P.sources; [a[k - 1], a[k]] = [a[k], a[k - 1]]; }); draw(); }));
      $$('[data-sd]', body).forEach((b) => (b.onclick = () => {
        const s = P.sources[+b.dataset.sd];
        commit(() => { P.sources.splice(+b.dataset.sd, 1); Object.values(P.nodes).forEach((n) => { if (n.source === s.id) n.source = ''; }); }); draw();
      }));
      $('#addS', body).onclick = () => { commit(() => P.sources.push({ id: uid(), name: '新經費來源' })); draw(); const ins = $$('[data-sk]', body); ins[ins.length - 1].select(); };
    };
    draw();
    openModal('經費來源名單', body, '<button class="btn pri" onclick="document.querySelector(\'#modalWrap .mx\').click()">完成</button>');
  }

  // ---------- 功能選單 ----------
  function openMenu() {
    const it = (m, ic, t, d) => `<button data-m="${m}">${icon(ic)}<span><b>${t}</b><span>${d}</span></span></button>`;
    const body = `
      <div class="menu-sec">名單</div><div class="menu-grid">
        ${it('people', 'users', '承辦人名單', '姓名、顏色、職稱、身分')}${it('sources', 'coins', '經費來源名單', '施政預算、補助款等')}</div>
      <div class="menu-sec">匯出</div><div class="menu-grid">
        ${it('png', 'image', '圖片（PNG）', '放進簡報或 LINE')}${it('pdf', 'pdf', 'PDF', 'A4／A3 橫式，自動分頁')}
        ${it('xlsx', 'table', 'Excel 分工表', '含承辦人統計、預算面')}${it('personal', 'share', '匯出個人專案', '轉給承辦人當起始圖')}</div>
      <div class="menu-sec">備份與還原</div><div class="menu-grid">
        ${it('bk1', 'save', '備份本專案', '下載 JSON 檔')}${it('bkall', 'save', '備份全部專案', '換電腦或手機時使用')}
        ${it('import', 'upload', '匯入備份', '覆蓋或另存新專案')}${it('history', 'history', '歷史版本', '自動快照，可預覽還原')}</div>
      <div class="menu-sec">版面</div><div class="menu-grid">
        ${it('relayout', 'layout', '全部恢復自動排列', '清除手動拖移的位置')}${it('help', 'help', '使用說明', '快捷鍵與操作方式')}
        ${it('home', 'home', '回首頁', '切換或新增專案')}</div>
      <p class="hint" style="margin-top:16px">資料只存在這台裝置的瀏覽器裡，不會上傳。備份檔請勿上傳到公開的 GitHub，避免承辦人與經費資料外流。</p>`;
    openModal('功能', body, null, true);
    $$('#modalWrap [data-m]').forEach((b) => (b.onclick = () => {
      const m = b.dataset.m; closeModal();
      ({ people: openPeople, sources: openSources, png: exportPNG, pdf: openPdf, xlsx: exportXLSX, personal: openPersonal,
        relayout: () => resetOffsets(null), bk1: () => backup(false), bkall: () => backup(true), import: pickImport, history: openHistory, help: openHelp, home: showHome })[m]();
    }));
  }
  function openHelp() {
    openModal('使用說明', `
      <p><b>電腦</b></p>
      <ul style="line-height:1.9;padding-left:20px;margin-top:0">
        <li>單擊選取節點，雙擊開啟編輯面板（全部欄位）；左上角標誌或「首頁」隨時回到首頁</li>
        <li><span class="kbd">Enter</span> 新增同層積木；<span class="kbd">Tab</span> 新增下一層積木（打字中按 Tab 會存檔並再往下一層）</li>
        <li><span class="kbd">F2</span> 直接改名；<span class="kbd">空白鍵</span> 摺疊／展開；<span class="kbd">Delete</span> 刪除（有子項時先詢問）</li>
        <li><span class="kbd">Ctrl+Z</span>／<span class="kbd">Ctrl+Y</span> 復原／重做；方向鍵移動選取</li>
        <li><span class="kbd">1</span>～<span class="kbd">9</span> 把選取的積木指派給承辦人名單第 N 位（再按一次取消）</li>
        <li>拖拉節點：放到另一塊中間＝變成它的子項；放到前後兩側＝同層調整順序；<b>放到空白處＝自由移動位置</b>（左右上下都可以，底下的節點一起移）。「功能 → 全部恢復自動排列」可復原</li>
        <li><b>滑鼠滾輪</b>放大縮小（以游標位置為中心）；按住<b>滾輪</b>或左鍵拖曳空白處可移動畫面；方向鍵在節點間移動</li>
      </ul>
      <p><b>手機</b></p>
      <ul style="line-height:1.9;padding-left:20px;margin-top:0">
        <li>點一下選取，下方會出現「同層／下層／編輯／摺疊／刪除」按鈕；點兩下直接編輯</li>
        <li>雙指縮放畫面；長按積木約半秒後可拖拉移動</li>
        <li>可用瀏覽器「加入主畫面」，像 App 一樣開啟，離線也能用</li>
      </ul>
      <p><b>展開方向</b>：上方可切換「左右展開」（總目標在中間，分支分到兩側，適合看全貌）、「向右展開」、「往下展開」。</p>
      <p><b>經費規則</b>：末端積木自己填經費，母積木自動加總。母積木填「核定預算」後，子項加總超過會變紅並顯示超支；不足時最右邊出現虛線「未分配」積木。評估中的工作不計入統計。</p>
      <p><b>備份</b>：每次修改自動存到瀏覽器；每天第一次開啟、匯入及大量刪除前自動保留快照（最近 10 份）。超過 7 天沒匯出備份會提醒。</p>`, null, true);
  }

  // ================= 匯出：畫成 canvas =================
  function drawTreeCanvas(maxPx) {
    if (P.settings.view === 'time') { P.settings.view = 'biz'; render(); }
    const { t, L } = cur;
    const pad = 24, head = 44;
    const W = L.w + pad * 2, H = L.h + pad * 2 + head;
    let s = 2;
    if (W * H * s * s > maxPx) s = Math.sqrt(maxPx / (W * H));
    const cv = document.createElement('canvas');
    cv.width = Math.ceil(W * s); cv.height = Math.ceil(H * s);
    const c = cv.getContext('2d');
    c.scale(s, s);
    c.fillStyle = '#ffffff'; c.fillRect(0, 0, W, H);
    const F = '-apple-system, "Segoe UI", "PingFang TC", "Noto Sans TC", "Microsoft JhengHei", sans-serif';
    c.fillStyle = '#1f2933'; c.font = `bold 18px ${F}`; c.textBaseline = 'middle';
    const vname = { biz: '業務面', people: '人力面', budget: '預算面', person: '依承辦人' }[P.settings.view];
    c.fillText(`${P.name}　${vname}`, pad, pad + 10);
    c.font = `12px ${F}`; c.fillStyle = '#8a96a3';
    c.fillText(`承辦積木・${todayStr()}`, pad, pad + 30);
    c.translate(pad, pad + head);
    const simple = P.settings.simple;
    const fitTxt = (txt, w) => {
      if (c.measureText(txt).width <= w) return txt;
      let lo = 0, hi = txt.length;
      while (lo < hi) { const m = (lo + hi + 1) >> 1; if (c.measureText(txt.slice(0, m) + '…').width <= w) lo = m; else hi = m - 1; }
      return txt.slice(0, lo) + '…';
    };
    const wrap = (txt, w, lines) => {
      const out = []; let line = '';
      for (const ch of Array.from(txt)) {
        if (c.measureText(line + ch).width > w && line) { out.push(line); line = ch; if (out.length === lines) break; } else line += ch;
      }
      if (out.length < lines && line) out.push(line);
      if (out.length === lines && out.join('').length < Array.from(txt).length) out[lines - 1] = fitTxt(out[lines - 1] + '……', w);
      return out;
    };
    const rr = (x, y, w, h, r) => { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); };
    c.lineWidth = 2;
    L.edges.forEach(([a, b]) => {
      const q = edgePts(L.pos[a], L.pos[b], P.settings.dir);
      const m = t.models[b];
      c.globalAlpha = !m.phantom && isDim(m) ? 0.2 : 1;
      c.beginPath(); c.moveTo(q[0], q[1]); c.bezierCurveTo(q[2], q[3], q[4], q[5], q[6], q[7]);
      c.strokeStyle = edgeColor(m); c.setLineDash(m.phantom ? [6, 5] : []); c.stroke();
    });
    c.setLineDash([]); c.globalAlpha = 1;
    Object.keys(L.pos).forEach((id) => {
      const m = t.models[id], r = L.pos[id];
      c.save();
      if (m.phantom) {
        rr(r.x + 1, r.y + 1, r.w - 2, r.h - 2, 8); c.setLineDash([6, 4]); c.strokeStyle = '#9aa3ad'; c.lineWidth = 2; c.stroke();
        c.setLineDash([]); c.fillStyle = '#52606d'; c.font = `bold 13px ${F}`; c.textAlign = 'center';
        c.fillText(fitTxt(m.name, r.w - 12), r.x + r.w / 2, r.y + r.h / 2); c.restore(); return;
      }
      if (m.done) c.globalAlpha = 0.55;
      if (m.eval) c.globalAlpha = 0.75;
      if (ui.hl) { const has = m.personId ? m.personId === ui.hl : m.people.some((x) => x.id === ui.hl); if (!has && !m.root) c.globalAlpha = 0.2; }
      rr(r.x, r.y, r.w, r.h, 8);
      c.fillStyle = simple ? '#ffffff' : m.bg; c.fill();
      c.save(); c.clip();
      const bar = m.bar || (m.people[0] ? m.people[0].color : null);
      if (bar) { c.fillStyle = simple ? '#9aa3ad' : bar; c.fillRect(r.x, r.y, 6, r.h); }
      c.restore();
      rr(r.x, r.y, r.w, r.h, 8);
      if (m.eval) c.setLineDash([5, 3]);
      c.strokeStyle = m.over ? '#d64545' : simple ? '#9aa3ad' : 'rgba(0,0,0,.15)'; c.lineWidth = m.over ? 2 : 1; c.stroke(); c.setLineDash([]);
      const x0 = r.x + 12, x1 = r.x + r.w - 7, cw = x1 - x0;
      c.textBaseline = 'middle';
      // 上列
      c.font = `12px ${F}`; c.fillStyle = '#1f2933'; c.textAlign = 'left';
      let tl = m.status ? (simple ? `[${STATUS[m.status].label}]` : STATUS[m.status].icon) : '';
      if (m.collapsed) tl += ` ＋${m.childCount}`;
      c.fillText(tl, x0, r.y + 14);
      const al = simple ? m.alerts.map((a) => ({ '⚠️': '[逾期]', '🚨': '[超支]', '⏰': '[快到期]', '🔥': '[重點]' }[a] || '')).join('') : m.alerts.join('');
      c.textAlign = 'right'; c.font = `bold 12px ${F}`;
      const costT = m.cost ? (simple ? '' : '💰') + money(m.cost) : '';
      c.fillText(fitTxt(al + costT, cw * 0.7), x1, r.y + 14);
      // 名稱
      const wide = r.w > 360, tx = wide ? x0 + 4 : x0 + cw / 2;
      c.textAlign = wide ? 'left' : 'center'; c.font = `bold 14px ${F}`; c.fillStyle = m.key && !simple ? '#d32f2f' : '#1f2933';
      const nm = (!simple && m.icon ? m.icon + ' ' : '') + (m.name || '（未命名）');
      const nl = wrap(nm, cw, 2);
      nl.forEach((ln, k) => c.fillText(ln, tx, r.y + 38 + k * 17));
      // 說明
      c.font = `11px ${F}`;
      let dy = r.y + 38 + nl.length * 17 + 2;
      if (m.over) { c.fillStyle = '#d64545'; c.fillText(fitTxt(`超支 ${money(m.over)} 元`, cw), tx, dy); dy += 14; }
      if (m.desc) { c.fillStyle = '#52606d'; wrap(m.desc, cw, m.over || nl.length > 1 ? 1 : 2).forEach((ln) => { if (dy < r.y + r.h - 22) { c.fillText(ln, tx, dy); dy += 14; } }); }
      // 下列
      c.font = `11px ${F}`; c.textAlign = 'left'; c.fillStyle = '#3e4c59';
      let dlW = 0;
      if (m.deadline) {
        const dt = (simple ? '' : '📅') + fmtDate(m.deadline);
        c.textAlign = 'right'; c.font = `${m.overdue || m.soon ? 'bold ' : ''}11px ${F}`;
        c.fillStyle = m.overdue ? '#d64545' : m.soon ? '#e08a00' : '#3e4c59';
        c.fillText(dt, x1, r.y + r.h - 11); dlW = c.measureText(dt).width + 6;
        c.textAlign = 'left'; c.font = `11px ${F}`; c.fillStyle = '#3e4c59';
      }
      const shown = m.pplShow || m.people;
      if (shown.length) {
        let x = x0; const maxX = x1 - dlW; const y = r.y + r.h - 11;
        if (!simple) { c.fillText('👤', x, y); x += c.measureText('👤').width + 2; }
        for (let k = 0; k < shown.length && x < maxX - 14; k++) {
          const p = shown[k];
          if (k === 1) { const tag = simple ? '協:' : '👥'; c.fillText(tag, x, y); x += c.measureText(tag).width + 2; }
          c.beginPath(); c.arc(x + 4, y, 4, 0, Math.PI * 2); c.fillStyle = simple ? '#52606d' : p.color; c.fill(); x += 10;
          c.fillStyle = '#3e4c59';
          const tn = fitTxt(p.name, maxX - x); c.fillText(tn, x, y); x += c.measureText(tn).width + 6;
        }
      }
      c.restore();
    });
    return { canvas: cv, w: W, h: H, s };
  }
  const fileBase = () => `${safeName(P.name)}_${todayStr()}`;
  function exportPNG() {
    const { canvas } = drawTreeCanvas(16e6);
    canvas.toBlob((b) => { download(fileBase() + '.png', b); toast('已匯出圖片'); }, 'image/png');
  }
  function openPdf() {
    openModal('匯出 PDF', `<div class="frm"><label>紙張<select id="pdfSize"><option value="a4">A4 橫式</option><option value="a3">A3 橫式</option></select></label>
      <label style="flex-direction:row;align-items:center;gap:8px;font-size:14px;margin-top:22px"><input type="checkbox" id="pdfSimple" ${P.settings.simple ? 'checked' : ''}> 簡潔模式（附簽呈用）</label></div>
      <p class="hint">匯出目前畫面（${{ biz: '業務面', people: '人力面', budget: '預算面', person: '依承辦人', time: '業務面' }[P.settings.view]}）。圖太大時自動分頁，每頁標頁碼。</p>`,
    '<button class="btn" data-c="no">取消</button><button class="btn pri" data-c="ok">匯出</button>');
    $('#modalWrap [data-c=no]').onclick = closeModal;
    $('#modalWrap [data-c=ok]').onclick = () => {
      const size = $('#pdfSize').value, simple = $('#pdfSimple').checked;
      closeModal();
      const old = P.settings.simple;
      P.settings.simple = simple; render();
      try { exportPDF(size); } finally { P.settings.simple = old; render(); }
    };
  }
  function exportPDF(size) {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: size });
    const pw = doc.internal.pageSize.getWidth(), ph = doc.internal.pageSize.getHeight();
    const mg = 10, aw = pw - mg * 2, ah = ph - mg * 2 - 6;
    const { canvas, w, h, s } = drawTreeCanvas(40e6);
    const fitK = Math.min(aw / w, ah / h);
    const k = fitK >= 0.17 ? Math.min(fitK, 0.4) : 0.2; // mm / px
    const cols = Math.ceil((w * k) / aw - 0.001), rows = Math.ceil((h * k) / ah - 0.001);
    const tw = aw / k, th = ah / k; // 每頁可放的 px
    let page = 0;
    for (let r = 0; r < rows; r++) for (let cI = 0; cI < cols; cI++) {
      if (page) doc.addPage();
      page++;
      const sx = cI * tw, sy = r * th;
      const cwid = Math.min(tw, w - sx), chei = Math.min(th, h - sy);
      const tc = document.createElement('canvas');
      tc.width = Math.ceil(cwid * s); tc.height = Math.ceil(chei * s);
      const tx = tc.getContext('2d'); tx.fillStyle = '#fff'; tx.fillRect(0, 0, tc.width, tc.height);
      tx.drawImage(canvas, sx * s, sy * s, cwid * s, chei * s, 0, 0, tc.width, tc.height);
      doc.addImage(tc.toDataURL('image/jpeg', 0.92), 'JPEG', mg, mg, cwid * k, chei * k);
      doc.setFontSize(9); doc.setTextColor(140);
      doc.text(`${page} / ${rows * cols}`, pw - mg, ph - 5, { align: 'right' });
    }
    doc.save(fileBase() + '.pdf');
    toast(`已匯出 PDF（${rows * cols} 頁）`);
  }
  function exportXLSX() {
    const X = window.XLSX;
    const info = compute(P);
    const pn = (pid) => person(pid)?.name || '';
    const rows = [['業務類別', '工作項目', '承辦人（含協辦）', '經費（元）', '經費來源', '期限', '進度', '內容說明', '核定預算', '已支用', '重點', '備註']];
    const walk = (id) => {
      const n = P.nodes[id], i = info[id];
      if (i.depth >= 2) {
        const ppl = i.people.map((q, k) => pn(q) + (k ? '（協辦）' : '')).filter(Boolean).join('、');
        rows.push([P.nodes[i.cat].name, '　'.repeat(i.depth - 2) + (i.depth > 2 ? '└ ' : '') + n.name, ppl, i.cost, sourceName(i.source), n.deadline, STATUS[i.status].label, n.desc, num(n.budget) || '', i.spent || '', n.key ? '重點' : '', n.note]);
      } else if (i.depth === 1 && !n.children.length) {
        rows.push([n.name, '', i.people.map(pn).join('、'), i.cost, sourceName(i.source), n.deadline, STATUS[i.status].label, n.desc, num(n.budget) || '', i.spent || '', n.key ? '重點' : '', n.note]);
      }
      n.children.forEach(walk);
    };
    walk(P.rootId);
    const ws1 = X.utils.aoa_to_sheet(rows);
    ws1['!cols'] = [14, 34, 22, 12, 12, 11, 8, 36, 12, 12, 6, 30].map((w) => ({ wch: w }));
    const st = stats(P, info);
    const r2 = [['承辦人', '職稱', '身分', '件數（主辦）', '協辦件數', '經費合計（元）', '經費占比', '逾期件數']];
    P.people.forEach((x) => { const r = st.rows[x.id]; r2.push([x.name, x.title, x.status, r.count, r.co, r.money, st.total ? +(r.money / st.total * 100).toFixed(1) + '%' : '0%', r.overdue]); });
    if (st.unassigned) r2.push(['未指派', '', '', '', '', st.unassigned, st.total ? +(st.unassigned / st.total * 100).toFixed(1) + '%' : '', '']);
    r2.push(['合計', '', '', '', '', st.total, '100%', '']);
    if (num(P.volunteers)) r2.push([], ['解說志工（人數）', P.volunteers]);
    const ws2 = X.utils.aoa_to_sheet(r2); ws2['!cols'] = [14, 10, 8, 12, 10, 16, 10, 10].map((w) => ({ wch: w }));
    // 預算面
    const r3 = [['經費來源', '業務類別', '經費小計（元）', '已支用（元）']];
    const bt = budgetModels(P, info);
    bt.kids['v:root'].forEach((sid) => {
      const sm = bt.models[sid];
      bt.kids[sid].forEach((cid) => { const cm = bt.models[cid]; r3.push([sm.name, cm.name, cm.cost, cm.spent || '']); });
      r3.push([sm.name + ' 小計', '', sm.cost, sm.spent || '']);
    });
    r3.push(['總計', '', info[P.rootId].cost, info[P.rootId].spent || '']);
    r3.push([], ['核定預算項目', '經費來源', '核定預算（元）', '已支用（元）', '執行率']);
    budgetRows(info).forEach((r) => r3.push([(r.top ? '' : '　') + r.n.name, sourceName(r.i.source), r.budget, r.spent, +(r.rate * 100).toFixed(1) + '%']));
    const ws3 = X.utils.aoa_to_sheet(r3); ws3['!cols'] = [26, 20, 16, 14, 10].map((w) => ({ wch: w }));
    const wb = X.utils.book_new();
    X.utils.book_append_sheet(wb, ws1, '分工表');
    X.utils.book_append_sheet(wb, ws2, '承辦人統計');
    X.utils.book_append_sheet(wb, ws3, '預算面');
    const out = X.write(wb, { bookType: 'xlsx', type: 'array' });
    download(fileBase() + '.xlsx', new Blob([out], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }));
    toast('已匯出 Excel 分工表');
  }

  // ================= 備份與匯入 =================
  function backupProject(p) {
    const data = { app: 'dutyblocks', version: 1, type: 'project', exported: new Date().toISOString(), projects: [p] };
    download(`${safeName(p.name)}_${todayStr()}.json`, new Blob([JSON.stringify(data, null, 1)], { type: 'application/json' }));
    toast('已下載備份檔');
  }
  function backup(all) {
    const projects = all ? store.projects : [P];
    const data = { app: 'dutyblocks', version: 1, type: all ? 'all' : 'project', exported: new Date().toISOString(), projects };
    const name = all ? `承辦積木_全部專案_${todayStr()}.json` : `${fileBase()}.json`;
    download(name, new Blob([JSON.stringify(data, null, 1)], { type: 'application/json' }));
    store.lastBackup = Date.now(); save(); checkBanner();
    toast('已匯出備份檔，建議存到 OneDrive 或 Google 雲端硬碟的同步資料夾');
  }
  function pickImport() {
    const inp = document.createElement('input');
    inp.type = 'file'; inp.accept = '.json,application/json';
    inp.onchange = () => {
      const f = inp.files[0]; if (!f) return;
      const rd = new FileReader();
      rd.onload = () => {
        let d;
        try { d = JSON.parse(rd.result); } catch (e) { return toast('讀不懂這個檔案，請確認是承辦積木匯出的 JSON'); }
        let projects = [];
        if (d && Array.isArray(d.projects)) projects = d.projects;
        else if (d && d.nodes && d.rootId) projects = [d];
        projects = projects.filter((p) => p && p.nodes && p.rootId && p.nodes[p.rootId]);
        if (!projects.length) return toast('檔案裡沒有可匯入的專案');
        projects.forEach(migrate);
        confirmImport(projects);
      };
      rd.readAsText(f);
    };
    inp.click();
  }
  function confirmImport(projects) {
    const summary = projects.map((p) => {
      const info = compute(p);
      return `<div class="pitem"><div class="pn"><b>${esc(p.name)}</b><span class="muted" style="font-size:12px">${Object.keys(p.nodes).length} 塊積木・經費總額 ${money(info[p.rootId].cost)} 元・承辦人 ${p.people.length} 人</span></div></div>`;
    }).join('');
    const single = projects.length === 1;
    openModal('確認匯入', `<div class="plist">${summary}</div>
      <p class="hint">「另存成新專案」不會動到現有資料。「覆蓋」會${single ? '用檔案內容取代目前開啟的專案「' + esc(P ? P.name : '') + '」' : '用檔案取代全部專案'}，覆蓋前自動保留快照。</p>`,
    `<button class="btn" data-c="no">取消</button>${P && (!single || !ui.home) ? '<button class="btn dng" data-c="over">覆蓋</button>' : ''}<button class="btn pri" data-c="new">另存成新專案</button>`);
    $('#modalWrap [data-c=no]').onclick = closeModal;
    $('#modalWrap [data-c=new]').onclick = () => {
      snapshot('匯入前');
      projects.forEach((p) => { p = clone(p); if (store.projects.some((x) => x.id === p.id)) { p.id = uid(); p.name += '（匯入）'; } store.projects.push(p); });
      closeModal(); switchProject(store.projects[store.projects.length - 1].id); toast('匯入完成');
    };
    const ov = $('#modalWrap [data-c=over]');
    if (ov) ov.onclick = () => {
      snapshot('匯入覆蓋前');
      if (single) { const np = clone(projects[0]); np.id = P.id; replaceP(np); ui.undo = []; ui.redo = []; save(); render(); fitIfLarge(); }
      else { store.projects = clone(projects); switchProject(store.projects[0].id); }
      closeModal(); toast('已覆蓋，原本的資料可從「歷史版本」還原');
    };
  }
  function openHistory() {
    const snaps = getSnaps();
    const body = document.createElement('div');
    if (!snaps.length) body.innerHTML = '<p class="empty">還沒有快照。每天第一次開啟、匯入或大量刪除前會自動保留。</p>';
    else body.innerHTML = `<p class="hint" style="margin-top:0">保留最近 ${SNAP_MAX} 份。還原前會先把目前狀態也存成一份快照。</p><div class="plist">${snaps.map((s, k) => {
      let d; try { d = JSON.parse(s.data); } catch (e) { d = { projects: [] }; }
      const desc = d.projects.map((p) => `${esc(p.name)}（${Object.keys(p.nodes).length} 塊）`).join('、');
      const dt = new Date(s.ts);
      return `<div class="pitem"><div class="pn"><b>${ymd(dt)} ${hm(dt)}・${esc(s.reason)}</b><span class="muted" style="font-size:12px;white-space:normal">${desc}</span></div><button class="btn sm" data-pv="${k}">預覽</button><button class="btn sm pri" data-rs="${k}">還原</button></div>`;
    }).join('')}</div><div id="pvBox"></div>`;
    openModal('歷史版本', body, null, true);
    $$('[data-pv]', body).forEach((b) => (b.onclick = () => {
      const d = JSON.parse(snaps[+b.dataset.pv].data);
      $('#pvBox', body).innerHTML = d.projects.map((p) => {
        const info = compute(p);
        const lines = [];
        const walk = (id, dep) => { if (dep > 2) return; const n = p.nodes[id]; lines.push(`${'　'.repeat(dep)}${esc(n.name || '（未命名）')}　<span class="muted">${money(info[id].cost)} 元</span>`); n.children.forEach((c) => walk(c, dep + 1)); };
        walk(p.rootId, 0);
        return `<div class="tgroup" style="margin-top:10px"><h4>${esc(p.name)}</h4><div style="padding:8px 14px;font-size:13px;line-height:1.7">${lines.join('<br>')}</div></div>`;
      }).join('');
    }));
    $$('[data-rs]', body).forEach((b) => (b.onclick = () => {
      const s = snaps[+b.dataset.rs];
      confirmBox('確定還原到這個版本？目前的全部專案會被取代（會先自動保留一份快照）。', () => {
        const d = JSON.parse(s.data);
        snapshot('還原前');
        store.projects = d.projects; store.projects.forEach(migrate);
        closeModal(); switchProject((store.projects.find((p) => p.id === d.currentId) || store.projects[0]).id);
        toast('已還原');
      }, '還原');
    }));
  }
  function openPersonal() {
    if (!P.people.length) return toast('目前專案沒有承辦人名單');
    openModal('匯出個人專案', `<p class="hint" style="margin-top:0">把某位承辦人在本專案主辦與協辦的工作，轉成一份「承辦人角度」的個人專案，承辦人匯入後就有自己的起始圖。</p>
      <div class="frm"><label class="full">承辦人<select id="perSel">${P.people.map((x) => `<option value="${x.id}" ${ui.hl === x.id ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select></label></div>`,
    '<button class="btn" data-c="local">加入本機專案</button><button class="btn pri" data-c="dl">下載 JSON 給承辦人</button>');
    const make = () => buildPersonal($('#perSel').value);
    $('#modalWrap [data-c=dl]').onclick = () => {
      const np = make(); closeModal();
      download(`${safeName(np.name)}_${todayStr()}.json`, new Blob([JSON.stringify({ app: 'dutyblocks', version: 1, type: 'project', exported: new Date().toISOString(), projects: [np] }, null, 1)], { type: 'application/json' }));
      toast('已下載，承辦人在自己的裝置用「匯入 JSON」開啟');
    };
    $('#modalWrap [data-c=local]').onclick = () => { const np = make(); store.projects.push(np); closeModal(); switchProject(np.id); toast('已建立個人專案'); };
  }
  function buildPersonal(pid) {
    const x = person(pid);
    const np = newProject(`${x.name} 的工作清單`, 'staff');
    const me = addPerson(np, { name: x.name, color: x.color, title: x.title, status: x.status });
    np.sources = clone(P.sources);
    const root = np.nodes[np.rootId]; root.people = [me.id];
    const copySub = (id, parentId) => {
      const o = P.nodes[id];
      const n = blankNode(parentId, Object.assign(clone(o), { id: uid(), parent: parentId, children: [], people: [], collapsed: false, off: null }));
      np.nodes[n.id] = n; np.nodes[parentId].children.push(n.id);
      o.children.forEach((c) => copySub(c, n.id));
      return n;
    };
    const cats = P.nodes[P.rootId].children;
    const coItems = [];
    cats.forEach((cid) => {
      const c = P.nodes[cid];
      let catNode = null;
      const mine = (id) => {
        const n = P.nodes[id];
        if (n.people[0] === pid) {
          if (!catNode) { catNode = blankNode(np.rootId, { name: c.name, icon: c.icon || catIconFor(c.name), color: catColor(P, cid), source: c.source }); np.nodes[catNode.id] = catNode; root.children.push(catNode.id); }
          copySub(id, catNode.id); return;
        }
        if (n.people.indexOf(pid) > 0) coItems.push(n);
        n.children.forEach(mine);
      };
      if (c.people[0] === pid) { const cn = copySub(cid, np.rootId); cn.color = catColor(P, cid); }
      else c.children.forEach(mine);
    });
    const co = blankNode(np.rootId, { name: '協辦事項', icon: '🤝', color: CAT_COLORS[3][1] });
    np.nodes[co.id] = co; root.children.push(co.id);
    coItems.forEach((n) => {
      const m = blankNode(co.id, { name: `${n.name}（主辦：${person(n.people[0])?.name || ''}）`, desc: n.desc, deadline: n.deadline });
      np.nodes[m.id] = m; co.children.push(m.id);
    });
    const tmp = blankNode(np.rootId, { name: '臨時交辦', icon: '⚡', desc: '長官交辦事項放這裡，隨時新增，完成後收合', color: CAT_COLORS[7][1] });
    np.nodes[tmp.id] = tmp; root.children.push(tmp.id);
    return np;
  }

  // ---------- 備份提醒 ----------
  function checkBanner() {
    const b = $('#banner');
    const last = store.lastBackup || store.created || Date.now();
    const days = Math.floor((Date.now() - last) / 86400000);
    if (days >= 7 && !ui.bannerClosed) {
      b.innerHTML = `💾 已經 ${days} 天沒有匯出備份了。資料只存在這個瀏覽器，建議現在備份一份。<button class="btn sm pri" id="bnBk">立即備份全部專案</button><button class="btn sm" id="bnX">稍後</button>`;
      b.hidden = false;
      $('#bnBk').onclick = () => backup(true);
      $('#bnX').onclick = () => { ui.bannerClosed = true; checkBanner(); };
    } else b.hidden = true;
    layoutTop();
  }
  function layoutTop() {
    const th = $('#top').offsetHeight;
    const b = $('#banner');
    b.style.top = th + 'px';
    const bh = b.hidden ? 0 : b.offsetHeight;
    $('#main').style.top = (th + bh) + 'px';
  }

  // ================= 互動 =================
  function onTap(id, e) {
    if (id.startsWith('ua:')) return;
    const m = cur.t.models[id];
    const real = m && m.real;
    const now = Date.now();
    const dbl = ui.lastTap && ui.lastTap.id === id && now - ui.lastTap.t < 380;
    ui.lastTap = { id, t: now };
    if (P.settings.view !== 'biz') {
      if (m.personId) { ui.hl = ui.hl === m.personId ? null : m.personId; render(); return; }
      if (real && dbl) openEditor(real);
      return;
    }
    if (e.target.closest('[data-tog]')) { ui.sel = id; toggleFold(id); return; }
    if (dbl) { openEditor(id); return; }
    if (ui.sel !== id) { ui.sel = id; render(); }
  }
  function setupBoard() {
    const board = $('#board'), tree = $('#tree');
    let pd = null, drag = null, pan = null;
    const clearDrop = () => $$('.drop-child,.drop-before,.drop-after', tree).forEach((x) => x.classList.remove('drop-child', 'drop-before', 'drop-after'));
    const startDrag = () => {
      if (!pd || P.settings.view !== 'biz' || pd.id === P.rootId || pd.id.startsWith('ua:')) return;
      const sub = [];
      const col = (id) => { sub.push(id); (cur.t.kids[id] || []).forEach(col); };
      col(pd.id);
      drag = { id: pd.id, target: null, mode: null, x0: pd.x, y0: pd.y, els: sub.map((id) => tree.querySelector(`[data-id="${CSS.escape(id)}"]`)).filter(Boolean) };
      const g = document.createElement('div'); g.className = 'drag-ghost'; g.textContent = P.nodes[pd.id].name || '（未命名）';
      document.body.appendChild(g); drag.ghost = g;
      const el = tree.querySelector(`[data-id="${CSS.escape(pd.id)}"]`); if (el) el.classList.add('ghost-src');
      moveDrag(pd.x, pd.y);
      if (navigator.vibrate) navigator.vibrate(20);
    };
    const moveDrag = (x, y) => {
      drag.ghost.style.left = x + 'px'; drag.ghost.style.top = y + 'px';
      clearDrop(); drag.target = null;
      // 預覽：整個子樹跟著游標移動
      const dx = (x - drag.x0) / ui.scale, dy = (y - drag.y0) / ui.scale;
      drag.dx = dx; drag.dy = dy;
      drag.els.forEach((e) => { e.style.transform = `translate(${dx}px,${dy}px)`; e.style.pointerEvents = 'none'; });
      drag.ghost.textContent = (P.nodes[drag.id].name || '（未命名）') + '　移動位置';
      const el = document.elementFromPoint(x, y);
      const b = el && el.closest('.blk');
      const autoScroll = () => {
        const br = board.getBoundingClientRect();
        if (x < br.left + 30) board.scrollLeft -= 12; else if (x > br.right - 30) board.scrollLeft += 12;
        if (y < br.top + 30) board.scrollTop -= 12; else if (y > br.bottom - 30) board.scrollTop += 12;
      };
      if (!b || b.classList.contains('phantom')) return autoScroll();
      const tid = b.dataset.id;
      if (isAncestor(drag.id, tid)) return autoScroll();
      drag.ghost.textContent = (P.nodes[drag.id].name || '（未命名）') + '　→ 放到「' + (P.nodes[tid].name || '未命名') + '」' + ({ child: '底下', before: '前面', after: '後面' }[drag.mode || 'child'] || '');
      const r = b.getBoundingClientRect();
      const rel = P.settings.dir === 'down' ? (x - r.left) / r.width : (y - r.top) / r.height;
      let mode = 'child';
      if (tid !== P.rootId && rel < 0.25) mode = 'before';
      else if (tid !== P.rootId && rel > 0.75) mode = 'after';
      b.classList.add('drop-' + mode);
      drag.target = tid; drag.mode = mode;
      drag.ghost.textContent = (P.nodes[drag.id].name || '（未命名）') + '　→ 放到「' + (P.nodes[tid].name || '未命名') + '」' + { child: '底下', before: '前面', after: '後面' }[mode];
      // 拖到邊緣時自動捲動
      const br = board.getBoundingClientRect();
      if (x < br.left + 30) board.scrollLeft -= 12; else if (x > br.right - 30) board.scrollLeft += 12;
      if (y < br.top + 30) board.scrollTop -= 12; else if (y > br.bottom - 30) board.scrollTop += 12;
    };
    const endDrag = () => {
      const d = drag; drag = null;
      d.ghost.remove(); clearDrop();
      if (d.target) moveNode(d.id, d.target, d.mode);
      else if (Math.abs(d.dx || 0) > 4 || Math.abs(d.dy || 0) > 4) moveOffset(d.id, d.dx, d.dy);
      else render();
    };
    tree.addEventListener('pointerdown', (e) => {
      const b = e.target.closest('.blk');
      if (!b || e.button > 0) return;
      e.stopPropagation();
      pd = { id: b.dataset.id, x: e.clientX, y: e.clientY, type: e.pointerType, moved: false };
      if (e.pointerType !== 'mouse') pd.timer = setTimeout(() => { if (pd && !pd.moved) startDrag(); }, 450);
    });
    window.addEventListener('pointermove', (e) => {
      if (pan) { board.scrollLeft = pan.sl - (e.clientX - pan.x); board.scrollTop = pan.st - (e.clientY - pan.y); return; }
      if (!pd) return;
      if (drag) { if (pd.type === 'mouse') moveDrag(e.clientX, e.clientY); return; }
      if (Math.hypot(e.clientX - pd.x, e.clientY - pd.y) > 8) {
        pd.moved = true; clearTimeout(pd.timer);
        if (pd.type === 'mouse') startDrag(); else pd = null;
      }
    });
    window.addEventListener('pointerup', (e) => {
      if (pan) { pan = null; board.style.cursor = ''; return; }
      if (!pd) return;
      clearTimeout(pd.timer);
      if (drag) { if (pd.type === 'mouse') endDrag(); else return; }
      else if (!pd.moved) onTap(pd.id, e);
      pd = null;
    });
    window.addEventListener('pointercancel', () => { if (pd) clearTimeout(pd.timer); if (!drag) pd = null; pan = null; });
    // 觸控拖拉與雙指縮放
    let pinch = null;
    board.addEventListener('touchstart', (e) => {
      if (e.touches.length === 2) {
        if (pd) { clearTimeout(pd.timer); pd = null; }
        const [a, b] = e.touches;
        const r = board.getBoundingClientRect();
        pinch = { d: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY), s: ui.scale, cx: (a.clientX + b.clientX) / 2 - r.left, cy: (a.clientY + b.clientY) / 2 - r.top };
      }
    }, { passive: true });
    board.addEventListener('touchmove', (e) => {
      if (drag) { e.preventDefault(); const t = e.touches[0]; moveDrag(t.clientX, t.clientY); return; }
      if (pinch && e.touches.length === 2) {
        e.preventDefault();
        const [a, b] = e.touches;
        setScale(pinch.s * Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY) / pinch.d, pinch.cx, pinch.cy);
      }
    }, { passive: false });
    board.addEventListener('touchend', (e) => {
      if (e.touches.length < 2) pinch = null;
      if (drag && pd && pd.type !== 'mouse') { endDrag(); pd = null; }
    });
    board.addEventListener('contextmenu', (e) => { if (e.target.closest('.blk')) e.preventDefault(); });
    // 空白處：取消選取／拖曳畫面
    board.addEventListener('mousedown', (e) => { if (e.button === 1) e.preventDefault(); }); // 關掉瀏覽器的中鍵自動捲動
    board.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse' && e.button === 1) { // 按住滾輪拖曳＝移動畫面
        e.preventDefault(); pan = { x: e.clientX, y: e.clientY, sl: board.scrollLeft, st: board.scrollTop }; board.style.cursor = 'grabbing'; return;
      }
      if (e.target.closest('.blk') || e.target.closest('.inline-ed')) return;
      if (e.pointerType === 'mouse' && e.button === 0) { pan = { x: e.clientX, y: e.clientY, sl: board.scrollLeft, st: board.scrollTop }; board.style.cursor = 'grabbing'; }
      if (ui.sel) { ui.sel = null; render(); }
    });
    // 滑鼠滾輪＝以游標為中心放大縮小（觸控板雙指縮放也適用）
    board.addEventListener('wheel', (e) => {
      e.preventDefault();
      const r = board.getBoundingClientRect();
      const d = Math.max(-120, Math.min(120, e.deltaMode === 1 ? e.deltaY * 40 : e.deltaY));
      setScale(ui.scale * Math.exp(-d * (e.ctrlKey ? 0.01 : 0.0018)), e.clientX - r.left, e.clientY - r.top);
    }, { passive: false });
  }
  function navigate(key) {
    const n = P.nodes[ui.sel]; if (!n) { ui.sel = P.rootId; return render(); }
    const right = P.settings.dir === 'right';
    const toParent = right ? 'ArrowLeft' : 'ArrowUp', toChild = right ? 'ArrowRight' : 'ArrowDown';
    const prev = right ? 'ArrowUp' : 'ArrowLeft';
    let t = null;
    if (key === toParent) t = n.parent;
    else if (key === toChild) t = !n.collapsed && n.children[0];
    else if (n.parent) {
      const sib = P.nodes[n.parent].children; const k = sib.indexOf(n.id);
      t = sib[k + (key === prev ? -1 : 1)];
    }
    if (t) { ui.sel = t; render(); scrollIntoView(t); }
  }
  function onKey(e) {
    if (!$('#modalWrap').hidden) { if (e.key === 'Escape') closeModal(); return; }
    if (ui.home || !P) return;
    const tag = (e.target.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea' || tag === 'select' || e.target.isContentEditable) return;
    const ctrl = e.ctrlKey || e.metaKey;
    if (ctrl && e.key.toLowerCase() === 'z') { e.preventDefault(); return e.shiftKey ? redo() : undo(); }
    if (ctrl && e.key.toLowerCase() === 'y') { e.preventDefault(); return redo(); }
    if (ctrl || e.altKey) return;
    if (P.settings.view !== 'biz') return;
    const sel = ui.sel && P.nodes[ui.sel];
    switch (e.key) {
      case 'Enter': e.preventDefault(); if (!sel) ui.sel = P.rootId; addNode(e.shiftKey ? 'child' : 'sib'); break;
      case 'Tab': e.preventDefault(); if (!sel) ui.sel = P.rootId; addNode('child'); break;
      case 'Delete': case 'Backspace': if (sel) { e.preventDefault(); deleteNode(ui.sel); } break;
      case 'F2': if (sel) { e.preventDefault(); startInline(ui.sel, false); } break;
      case ' ': if (sel) { e.preventDefault(); toggleFold(ui.sel); } break;
      case 'Escape': ui.sel = null; ui.hl = null; render(); break;
      case 'ArrowUp': case 'ArrowDown': case 'ArrowLeft': case 'ArrowRight': e.preventDefault(); navigate(e.key); break;
      default:
        if (/^[1-9]$/.test(e.key) && sel) { e.preventDefault(); assignPerson(+e.key - 1); }
    }
  }

  function setupUI() {
    $$('[data-ic]').forEach((el) => { if (el.classList.contains('nic')) el.innerHTML = icon(el.dataset.ic); else el.outerHTML = icon(el.dataset.ic); });
    $$('[data-logo]').forEach((el) => { el.outerHTML = LOGO; });
    $$('[data-go-home]').forEach((b) => (b.onclick = showHome));
    $$('#home [data-new]').forEach((b) => (b.onclick = () => startNew(b.dataset.new)));
    $('#homeImport').onclick = pickImport;
    $('#homeBackup').onclick = () => { if (!store.projects.length) return toast('還沒有專案可以備份'); backup(true); renderHome(); };
    $('#homeHelp').onclick = openHelp;
    $('#projBtn').onclick = () => promptBox('專案改名', '專案名稱', P.name, (v) => renameProject(P, v));
    $('#menuBtn').onclick = openMenu;
    $('#undoBtn').onclick = undo; $('#redoBtn').onclick = redo;
    $('#statsBtn').onclick = () => { ui.statsOpen = !ui.statsOpen; render(); };
    $$('#viewSeg button').forEach((b) => (b.onclick = () => { P.settings.view = b.dataset.view; save(); render(); if (b.dataset.view !== 'time') fitIfLarge(); }));
    $$('#dirSeg button').forEach((b) => (b.onclick = () => { P.settings.dir = b.dataset.dir; save(); render(); fitIfLarge(); }));
    $('#simpleChk').onchange = (e) => { P.settings.simple = e.target.checked; save(); render(); };
    $('#zIn').onclick = () => setScale(ui.scale * 1.2);
    $('#zOut').onclick = () => setScale(ui.scale / 1.2);
    $('#zoomPct').onclick = () => setScale(1);
    $('#zFit').onclick = fit;
    $('#actbar').addEventListener('click', (e) => {
      const b = e.target.closest('[data-act]'); if (!b || !ui.sel) return;
      const a = b.dataset.act;
      if (a === 'sib' || a === 'child') addNode(a);
      else if (a === 'edit') openEditor(ui.sel);
      else if (a === 'fold') toggleFold(ui.sel);
      else if (a === 'del') deleteNode(ui.sel);
    });
    $('#stats').addEventListener('click', (e) => {
      if (e.target.id === 'statsClose') { ui.statsOpen = false; return render(); }
      if (e.target.id === 'clearHl') { ui.hl = null; return render(); }
      const tr = e.target.closest('tr.row');
      if (!tr) return;
      if (tr.dataset.pid) { ui.hl = ui.hl === tr.dataset.pid ? null : tr.dataset.pid; render(); }
      else if (tr.dataset.nid) openEditor(tr.dataset.nid);
    });
    $('#timeView').addEventListener('click', (e) => { const it = e.target.closest('[data-nid]'); if (it) openEditor(it.dataset.nid); });
    document.addEventListener('keydown', onKey);
    window.addEventListener('resize', () => { layoutTop(); if (!ui.home && P && P.settings.view !== 'time') applyScale(); });
    if (window.ResizeObserver) new ResizeObserver(layoutTop).observe($('#top'));
    setupBoard();
  }
  // ================= 啟動 =================
  function init() {
    loadStore();
    setupUI();
    layoutTop();
    if (!P) { showHome(); return; }
    const day = todayStr();
    if (store.lastSnapDay !== day) { snapshot('每日自動快照'); store.lastSnapDay = day; }
    save();
    render(); fitIfLarge();
  }
  // 讓測試或除錯可以讀取
  window.DutyBlocks = { get project() { return P; }, get store() { return store; }, compute: () => compute(P), stats: () => stats(P, compute(P)), render };
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
  }
  init();
})();
