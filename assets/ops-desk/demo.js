// Ops Desk demo by KlarityOps. Sample data only, nothing is saved or sent.
// Nothing here sends, orders or pays. It drafts text for a person to copy and send.
(() => {
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad = n => String(n).padStart(2, '0');
const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const today = () => iso(new Date());
const plus = n => { const d = new Date(); d.setDate(d.getDate() + n); return iso(d); };
const parse = s => { const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(s || ''); if (!m) return null; const d = new Date(+m[1], m[2] - 1, +m[3]); return iso(d) === s ? d : null; };
const days = (a, b) => { const x = parse(a), y = parse(b); return x && y ? Math.round((y - x) / 864e5) : null; };
const nice = s => { const d = parse(s); return d ? d.toLocaleDateString('en-US', {day:'numeric', month:'short'}) : 'no date'; };
const num = v => { if (v === '' || v == null) return null; const n = Number(String(v).replace(/[$,%\s]/g, '')); return Number.isFinite(n) ? n : null; };
const money = n => '$' + Number(n || 0).toLocaleString('en-US', {maximumFractionDigits: 2});
const price = n => '$' + Number(n || 0).toLocaleString('en-US', {minimumFractionDigits: 2, maximumFractionDigits: 4});
const monday = () => { const d = new Date(); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return iso(d); };
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const LABEL = {yes: 'Yes', no: 'No', ask: 'Ask for more', delegate: 'Delegate'};
// Everything that arrives is cleaned first, so one odd record can never blank the page or bend a total.
const str = v => v == null || typeof v === 'object' ? '' : String(v);
const date = v => parse(str(v)) ? v : '';
const mask = v => str(v).replace(/\d[\d\s-]{7,}\d/g, m => m.replace(/\D/g, '').length >= 9 ? '[number removed]' : m);
const pick = (v, o, d) => o.includes(v) ? v : d;
const CLEAN = {
  cards: d => ({...d, title: str(d.title) || 'Question with no title', from: str(d.from) || 'Someone', topic: str(d.topic), amount: num(d.amount), due: date(d.due), facts: (Array.isArray(d.facts) ? d.facts : str(d.facts).split('\n')).map(str).filter(Boolean).slice(0, 6), rec: pick(d.rec, Object.keys(LABEL), 'ask'), why: str(d.why), choice: pick(d.choice, Object.keys(LABEL), '')}),
  rules: d => ({...d, topic: str(d.topic), limit: num(d.limit), choice: pick(d.choice, ['yes', 'no', 'delegate'], 'delegate'), who: str(d.who)}),
  metrics: d => ({...d, name: str(d.name) || 'Number with no name', owner: str(d.owner) || 'No owner', unit: pick(d.unit, ['%', '$'], ''), dir: pick(d.dir, ['down'], 'up'), target: num(d.target), actual: num(d.actual), prev: num(d.prev), reason: str(d.reason), action: str(d.action)}),
  promises: d => ({...d, text: str(d.text) || 'Promise with no text', owner: str(d.owner) || 'No owner', due: date(d.due), done: d.done === true}),
  pos: d => ({...d, num: str(d.num) || 'PO with no number', supplier: str(d.supplier), item: str(d.item), qty: num(d.qty), price: num(d.price), qtyNow: num(d.qtyNow), priceNow: num(d.priceNow), balance: num(d.balance), promised: date(d.promised), latest: date(d.latest), reply: date(d.reply), balanceDue: date(d.balanceDue)}),
  changes: d => ({...d, po: str(d.po), field: pick(d.field, ['latest', 'qty', 'price', 'bank'], ''), to: d.field === 'latest' ? date(d.to) : d.field === 'bank' ? 'new bank details' : num(d.to), source: mask(d.source)}),
  meta: d => ({...d}), asks: d => ({items: Array.isArray(d.items) ? d.items.filter(x => x && typeof x === 'object') : []})
};
const COLS = ['cards', 'rules', 'metrics', 'promises', 'pos', 'changes', 'meta', 'asks'];
const TABS = {decide: 'Decision Desk', monday: 'Monday Room', po: 'PO Chaser', setup: 'Setup'};
const MARK = '<svg viewBox="0 0 48 48" aria-hidden="true"><rect width="48" height="48" rx="12" fill="#2F5BFF"/><rect x="12.5" y="11" width="6.5" height="26" rx="3.25" fill="#fff"/><path d="M29.5 35 L23 27 L35.5 12.5" stroke="#FFE14D" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>';

const SAMPLE = {
  cards: {
    s1: {title: 'Approve $1,850 to reshoot the summer bundle?', from: 'Maya, creative', topic: 'Creative spend', amount: 1850, due: 1, facts: ['The old photos show the discontinued bottle', '$4,200 is left in this month’s creative budget', 'Without it, the bundle page goes live with old photos'], rec: 'yes', why: 'It fits the budget and the page can’t launch without it.'},
    s2: {title: 'Refund a wholesale customer $640 for a late delivery?', from: 'Priya, support', topic: 'Refunds', amount: 640, due: 0, facts: ['Order arrived 9 days late', 'They have ordered 6 times this year', 'The carrier claim is still open'], rec: 'yes', why: 'Good repeat customer, and the delay was ours.'},
    s3: {title: 'Which agency should run email in January?', from: 'Leo, growth', topic: 'Vendors', amount: null, due: 3, facts: ['Two quotes: $3,000 and $4,500 a month', 'No one has compared what each includes'], rec: 'ask', why: 'You can’t choose until both scopes are side by side.'},
    s4: {title: 'Move the Tuesday photo studio booking to Thursday?', from: 'Maya, creative', topic: 'Scheduling', amount: 0, due: 1, facts: ['No fee if moved today', 'Nobody outside the creative team is affected'], rec: 'delegate', why: 'Maya can own calls like this without you.'}},
  rules: {},
  metrics: {
    m1: {name: 'Orders shipped in 2 days', owner: 'Dana', target: 95, dir: 'up', unit: '%', actual: 88, prev: 94, reason: 'Warehouse lost two pickers before the holidays.', action: 'Temp staff start Wednesday. Dana checks daily.'},
    m2: {name: 'Cost to win a customer', owner: 'Leo', target: 42, dir: 'down', unit: '$', actual: 39, prev: 44, reason: '', action: ''},
    m3: {name: 'Return rate', owner: 'Priya', target: 6, dir: 'down', unit: '%', actual: 7.2, prev: 5.8, reason: '', action: ''},
    m4: {name: 'New ads launched', owner: 'Maya', target: 12, dir: 'up', unit: '', actual: null, prev: 9, reason: '', action: ''}},
  promises: {
    p1: {text: 'Send the new packaging proof to the supplier', owner: 'Dana', due: -2, done: false},
    p2: {text: 'Fix the discount code on the bundle page', owner: 'Leo', due: -1, done: true},
    p3: {text: 'List the top 3 return reasons', owner: 'Priya', due: 1, done: false}},
  pos: {
    o1: {num: 'PO 1042', supplier: 'Alder Glass', item: 'Glass bottles, 30ml', qty: 10000, price: 0.62, promised: 12, latest: 12, reply: -1, balance: 3100, balanceDue: 9, status: 'open'},
    o2: {num: 'PO 1047', supplier: 'Northfold Cartons', item: 'Printed cartons', qty: 10000, price: 0.31, promised: 6, latest: 6, reply: -2, balance: 0, balanceDue: '', status: 'open'},
    o3: {num: 'PO 1050', supplier: 'Tidewell Print', item: 'Bottle labels', qty: 12000, price: 0.08, promised: 4, latest: 4, reply: -7, balance: 480, balanceDue: 2, status: 'open'},
    o4: {num: 'PO 1051', supplier: 'Alder Glass', item: 'Pump tops', qty: 10000, price: 0.19, promised: 15, latest: 15, reply: -1, balance: 950, balanceDue: 14, status: 'open'}},
  changes: {
    c1: {po: 'PO 1042', field: 'latest', to: 26, source: '“...furnace repair, so we now expect the bottles to leave two weeks later.”', status: 'new'},
    c2: {po: 'PO 1047', field: 'qty', to: 9500, source: '“Final count from the printer is 9,500 good cartons.”', status: 'new'}}
};
const NEXT = {
  decide: {title: 'Pay $390 to rush the trade show banners?', from: 'Dana, operations', topic: 'Shipping', amount: 390, due: 1, facts: ['Standard shipping arrives one day after the show opens', 'The booth cost $6,000'], rec: 'yes', why: 'Small cost next to an empty booth.'},
  po: {po: 'PO 1051', field: 'bank', to: 'new bank details', source: '“Please note our bank has changed. Send the balance to the account below.”', status: 'new'}
};
const dated = {cards: ['due'], promises: ['due'], pos: ['promised', 'latest', 'reply', 'balanceDue'], changes: ['to']};
function sampleDoc(col, d) {
  const o = {...d, sample: true, created: Date.now()};
  for (const k of dated[col] || []) if (typeof o[k] === 'number' && (col !== 'changes' || o.field === 'latest')) o[k] = plus(o[k]);
  return o;
}



window.OpsDesk = function mount(root, opt = {}) {
  const demo = opt.mode === 'demo', host = opt.host || document.body;
  const S = {tab: 'decide', data: Object.fromEntries(COLS.map(c => [c, {}])), ready: demo, blocked: {}, last: null, modal: null, extra: 0, status: ''};
  let db = null, ask = null, dirtyWhileModal = false;
  root.className = 'od' + (demo ? '' : ' full');
  root.innerHTML = `<div class="od-top"><div class="od-brand">${MARK}<span class="od-name">Ops Desk</span></div><div class="od-tabs" role="tablist"></div></div><div class="od-ban"></div><div class="od-in" aria-live="polite"></div>`;
  const $ = s => root.querySelector(s), main = $('.od-in');
  const dlg = document.createElement('dialog'); dlg.className = 'od-d'; host.append(dlg);
  let toastEl, toastT;

  // ---------- data ----------
  // Staff can't read decisions. Each person writes only their own "asks" document, and the owner's page shows those items as cards.
  const table = c => { if (c !== 'cards') return S.data[c]; const o = {}; for (const [u, d] of Object.entries(S.data.asks)) for (const it of Array.isArray(d.items) ? d.items : []) if (it?.id) o[`${u}-${it.id}`] = CLEAN.cards({...it, status: 'open', choice: ''}); return {...o, ...S.data.cards}; };
  const all = c => Object.entries(table(c)).map(([id, d]) => ({...d, id}));
  const get = (c, id) => table(c)[id];
  async function sendAsk(d) {
    const me = await (await window.claude.use('user'))?.id(); if (!me) throw new Error('Sign in to Claude to send this.');
    const ref = db.doc(`asks/${me}`), snap = await ref.get(), items = (snap.exists ? snap.data().items || [] : []).slice(-49);
    await ref.set({items: [...items, {...d, id: uid()}]}); toast('Sent to the owner.');
  }
  async function put(c, id, d) {
    const before = S.data[c][id];
    S.data[c][id] = d; draw();
    if (db) try { await db.doc(`${c}/${id}`).set(d); } catch (e) {
      if (before) S.data[c][id] = before; else delete S.data[c][id];
      draw(); toast('Not saved. Check that you can edit this page, then try again.'); throw e;
    }
  }
  async function del(c, id) {
    const before = S.data[c][id]; delete S.data[c][id]; draw();
    if (db) try { await db.doc(`${c}/${id}`).delete(); } catch (e) { S.data[c][id] = before; draw(); toast('Not removed. Try again.'); throw e; }
  }
  const quiet = p => p.catch(() => {});
  async function loadSample() { for (const c in SAMPLE) for (const id in SAMPLE[c]) await put(c, id, sampleDoc(c, SAMPLE[c][id])); }
  const settings = () => S.data.meta.settings || {};
  const modules = () => demo ? ['decide', 'monday', 'po'] : ['decide', 'monday', 'po'].filter(m => settings()[m] !== false);

  // ---------- small ui ----------
  function toast(msg, act, fn) {
    toastEl?.remove(); clearTimeout(toastT);
    toastEl = document.createElement('div'); toastEl.className = 'toast'; toastEl.setAttribute('role', 'status');
    const s = document.createElement('span'); s.textContent = msg; toastEl.append(s);
    if (act) { const b = document.createElement('button'); b.textContent = act; b.onclick = () => { toastEl.remove(); fn(); }; toastEl.append(b); }
    (dlg.open ? dlg : host).append(toastEl); toastT = setTimeout(() => toastEl.remove(), 7000);
  }
  async function copy(text) { try { await navigator.clipboard.writeText(text); toast('Copied. Paste it where you send it from.'); } catch { modalText('Copy this text', text); } }
  function openDlg(html) { dlg.innerHTML = html; if (!dlg.open) dlg.showModal(); }
  function closeDlg() { S.modal = null; if (toastEl?.isConnected) host.append(toastEl); if (dlg.open) dlg.close(); if (dirtyWhileModal) { dirtyWhileModal = false; draw(); } }
  dlg.addEventListener('close', () => { S.modal = null; });
  function modalText(title, text) { openDlg(`<h3>${esc(title)}</h3><div class="draft">${esc(text)}</div><div class="od-acts"><button class="btn p" data-close>Done</button></div>`); }
  dlg.addEventListener('click', e => { if (e.target === dlg || e.target.closest('[data-close]')) closeDlg(); });
  const field = f => `<div class="f ${f.wide ? 'w' : ''}"><label for="od-${f.k}">${esc(f.l)}</label>${f.t === 'area' ? `<textarea id="od-${f.k}" name="${f.k}" ${f.req ? 'required' : ''} placeholder="${esc(f.p || '')}">${esc(f.v)}</textarea>` : f.t === 'sel' ? `<select id="od-${f.k}" name="${f.k}">${f.o.map(([v, l]) => `<option value="${esc(v)}" ${String(f.v) === v ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>` : `<input id="od-${f.k}" name="${f.k}" type="${f.t || 'text'}" ${f.t === 'number' ? 'step="any"' : ''} value="${esc(f.v)}" ${f.req ? 'required' : ''} placeholder="${esc(f.p || '')}">`}</div>`;

  // each form: fields(doc), save(values, doc, id)
  const F = {
    card: {title: 'Ask for a decision', fields: d => [
      {k: 'title', l: 'What needs deciding?', v: d.title, req: 1, wide: 1, p: 'Approve $1,850 for a reshoot?'}, {k: 'from', l: 'Who is asking?', v: d.from, req: 1}, {k: 'topic', l: 'Topic', v: d.topic, p: 'Refunds, creative spend'},
      {k: 'amount', l: 'Amount in $, if any', t: 'number', v: d.amount}, {k: 'due', l: 'Needed by', t: 'date', v: d.due},
      {k: 'facts', l: 'Facts, one per line', t: 'area', v: (d.facts || []).join('\n'), wide: 1},
      {k: 'rec', l: 'Suggested answer', t: 'sel', v: d.rec || 'ask', o: [['yes', 'Yes'], ['no', 'No'], ['ask', 'Ask for more'], ['delegate', 'Delegate']]}, {k: 'why', l: 'Why?', v: d.why}],
      save: (v, d, id) => { const c = {created: Date.now(), ...d, title: v.title, from: v.from, topic: v.topic, amount: num(v.amount), due: v.due, facts: v.facts.split('\n').map(x => x.trim()).filter(Boolean).slice(0, 6), rec: v.rec, why: v.why, status: 'open'}; return S.blocked.cards ? sendAsk(c) : put('cards', id || uid(), c); }},
    rule: {title: 'Save a rule', note: 'The rule shows up as the suggested answer next time. A person still taps.', fields: d => [
      {k: 'topic', l: 'Topic', v: d.topic, req: 1}, {k: 'limit', l: 'Up to this amount in $ (empty: only when no money is involved)', t: 'number', v: d.limit}, {k: 'choice', l: 'Answer', t: 'sel', v: d.choice || 'yes', o: [['yes', 'Yes'], ['no', 'No'], ['delegate', 'Delegate']]}, {k: 'who', l: 'Who can own this?', v: d.who}],
      save: (v, d, id) => put('rules', id || uid(), {topic: v.topic, limit: num(v.limit), choice: v.choice, who: v.who, created: Date.now(), sample: demo || !!d.sample})},
    metric: {title: 'Number', del: 'metrics', fields: d => [
      {k: 'name', l: 'What are we measuring?', v: d.name, req: 1, wide: 1}, {k: 'owner', l: 'Owner', v: d.owner, req: 1}, {k: 'unit', l: 'Unit', t: 'sel', v: d.unit || '', o: [['', 'Plain number'], ['%', 'Percent'], ['$', 'Dollars']]},
      {k: 'target', l: 'Target', t: 'number', v: d.target, req: 1}, {k: 'dir', l: 'Good means', t: 'sel', v: d.dir || 'up', o: [['up', 'At or above target'], ['down', 'At or below target']]},
      {k: 'actual', l: 'This week', t: 'number', v: d.actual}, {k: 'reason', l: 'Why did it miss?', v: d.reason, wide: 1}, {k: 'action', l: 'What happens now?', v: d.action, wide: 1}],
      save: (v, d, id) => put('metrics', id || uid(), {created: Date.now(), ...d, ...v, target: num(v.target), actual: num(v.actual), week: monday()})},
    promise: {title: 'Promise', del: 'promises', fields: d => [{k: 'text', l: 'What was promised?', v: d.text, req: 1, wide: 1}, {k: 'owner', l: 'Owner', v: d.owner, req: 1}, {k: 'due', l: 'Due', t: 'date', v: d.due || plus(7)}],
      save: (v, d, id) => put('promises', id || uid(), {created: Date.now(), done: false, ...d, ...v})},
    po: {title: 'Purchase order', del: 'pos', fields: d => [
      {k: 'num', l: 'PO number', v: d.num, req: 1}, {k: 'supplier', l: 'Supplier', v: d.supplier, req: 1}, {k: 'item', l: 'Item', v: d.item, req: 1, wide: 1}, {k: 'qty', l: 'Quantity ordered', t: 'number', v: d.qty}, {k: 'price', l: 'Unit price in $', t: 'number', v: d.price},
      {k: 'promised', l: 'Ship date promised', t: 'date', v: d.promised, req: 1}, {k: 'latest', l: 'Latest ship date', t: 'date', v: d.latest}, {k: 'reply', l: 'Supplier last replied', t: 'date', v: d.reply}, {k: 'balance', l: 'Balance due in $', t: 'number', v: d.balance}, {k: 'balanceDue', l: 'Balance due on', t: 'date', v: d.balanceDue},
      {k: 'status', l: 'Status', t: 'sel', v: d.status || 'open', o: [['open', 'Open'], ['received', 'Received']]}],
      save: (v, d, id) => { if (!id && all('pos').some(p => p.num.toLowerCase() === v.num.trim().toLowerCase())) throw new Error('That PO number is already on the list.'); return put('pos', id || uid(), {created: Date.now(), ...d, ...v, num: v.num.trim(), latest: v.latest || v.promised, qty: num(v.qty), price: num(v.price), balance: num(v.balance)}); }},
    change: {title: 'Supplier change', note: 'Check it against the email. It waits on the page until someone confirms it.', fields: d => [
      {k: 'po', l: 'PO number', t: 'sel', v: d.po, o: [['', 'Choose a PO'], ...all('pos').filter(p => p.status !== 'received').map(p => [p.num, `${p.num}, ${p.supplier}`])]}, {k: 'field', l: 'What changed?', t: 'sel', v: d.field || 'latest', o: [['latest', 'Ship date'], ['qty', 'Quantity'], ['price', 'Unit price'], ['bank', 'Bank details']]},
      {k: 'to', l: 'New value (dates as 2027-01-26)', v: d.to, wide: 1, p: 'Leave empty for bank details'}, {k: 'source', l: 'The line in the email', v: d.source, wide: 1, req: 1}],
      save: v => { let to = v.to.trim(); if (!v.po) throw new Error('Choose which PO this is about. If it is not listed, add the PO first.'); if (v.field === 'latest' && !parse(to)) throw new Error('Write the date as YYYY-MM-DD.'); if (v.field === 'qty' || v.field === 'price') { to = num(to); if (to == null) throw new Error('Write the new value as a number.'); } const bank = v.field === 'bank'; if (bank) to = 'new bank details'; return put('changes', uid(), {po: v.po, field: v.field, to, source: bank ? 'The email mentions new bank details.' : mask(v.source), status: 'new', created: Date.now()}); }},
    settings: {title: 'Page settings', fields: () => { const s = settings(); return [{k: 'name', l: 'Business name', v: s.name, wide: 1}, ...['decide', 'monday', 'po'].map(m => ({k: m, l: TABS[m], t: 'sel', v: s[m] === false ? 'off' : 'on', o: [['on', 'On'], ['off', 'Off']]})), {k: 'stale', l: 'Warn if a daily check is older than (hours, weekends not counted)', t: 'number', v: s.stale || 36}]; },
      save: v => put('meta', 'settings', {name: v.name, decide: v.decide === 'on', monday: v.monday === 'on', po: v.po === 'on', stale: num(v.stale) || 36})},
    importpo: {title: 'Bring in POs from a sheet', note: 'Paste rows with these columns: PO number, supplier, item, quantity, unit price, ship date (YYYY-MM-DD).', fields: () => [{k: 'rows', l: 'Rows', t: 'area', req: 1, wide: 1}],
      save: async v => { let n = 0, bad = 0; const have = new Set(all('pos').map(p => p.num.toLowerCase()));
        for (const line of v.rows.split(/\r?\n/)) { if (!line.trim()) continue; const c = line.split(line.includes('\t') ? '\t' : ',').map(x => x.trim().replace(/^"|"$/g, '')); if (!c[0] || !parse(c[5]) || have.has(c[0].toLowerCase())) { bad++; continue; } have.add(c[0].toLowerCase()); await put('pos', uid(), {num: c[0], supplier: c[1] || '', item: c[2] || '', qty: num(c[3]), price: num(c[4]), promised: c[5], latest: c[5], reply: '', balance: null, balanceDue: '', status: 'open', created: Date.now()}); n++; }
        toast(`${n} added${bad ? `, ${bad} skipped (header, duplicate or bad date)` : ''}.`); }}
  };
  function form(kind, id = '', preset, vals) {
    const def = F[kind], base = id && def.del ? get(def.del, id) || {} : id && kind === 'card' ? get('cards', id) || {} : {}, d = {...base, ...preset, sample: demo};
    S.modal = {kind, id, preset: preset || null};
    openDlg(`<form><h3>${esc(def.title)}</h3>${def.note ? `<p class="sm" style="margin-bottom:12px">${esc(def.note)}</p>` : ''}<div class="fr">${def.fields(d).map(field).join('')}</div><p class="err" role="alert" style="color:var(--red)"></p><div class="od-acts"><button class="btn p">Save</button><button type="button" class="btn" data-close>Cancel</button>${id && def.del ? '<button type="button" class="btn q" data-rm>Remove</button>' : ''}</div></form>`);
    const fm = dlg.querySelector('form'); if (vals) for (const k in vals) if (fm.elements[k]) fm.elements[k].value = vals[k];
    fm.onsubmit = async e => { e.preventDefault(); const b = fm.querySelector('.btn.p'); b.disabled = true; try { await def.save(Object.fromEntries(new FormData(fm)), d, id); closeDlg(); } catch (x) { fm.querySelector('.err').textContent = x instanceof Error ? x.message : 'Not saved. Try again.'; b.disabled = false; } };
    const rm = dlg.querySelector('[data-rm]'); if (rm) rm.onclick = () => { const old = get(def.del, id); closeDlg(); quiet(del(def.del, id).then(() => toast('Removed.', 'Undo', () => quiet(put(def.del, id, old))))); };
  }

  // ---------- Decision Desk ----------
  const ruleFor = c => all('rules').find(r => r.topic && c.topic && r.topic.trim().toLowerCase() === c.topic.trim().toLowerCase() && (r.limit == null ? !c.amount : c.amount != null && c.amount <= r.limit));
  const first = s => String(s || 'there').split(/[ ,]/)[0];
  const reply = (c, ch) => ({yes: `Hi ${first(c.from)}, yes, go ahead${c.amount ? ` with the ${money(c.amount)}` : ''}. Tell me when it is done.`, no: `Hi ${first(c.from)}, not this time. If something changes, send it back with the new facts.`, ask: `Hi ${first(c.from)}, I can’t decide this yet. Please send me what is missing, side by side, and what you would pick.`, delegate: `Hi ${first(c.from)}, this one is yours to decide. You don’t need me for calls like this${c.amount ? ` up to ${money(c.amount)}` : ''}. Just tell me what you chose.`})[ch];
  const openCards = () => all('cards').filter(c => c.status !== 'done').sort((a, b) => (a.due || '9999').localeCompare(b.due || '9999') || (a.created || 0) - (b.created || 0));
  function decide(id, ch) {
    const c = get('cards', id); if (!c) return; const old = {...c};
    S.last = {id, ch, old, text: reply(c, ch)};
    put('cards', id, {...c, status: 'done', choice: ch, decidedAt: Date.now()}).catch(() => { S.last = null; draw(); });
  }
  function vDecide() {
    if (S.blocked.cards) return `<div class="box empty"><h3>Send a question to the owner</h3><p>Only the owner can see decisions here.</p><p style="margin-top:14px"><button class="btn p" data-a="form" data-k="card">Ask for a decision</button></p></div>`;
    const q = openCards(), c = q[0], done = all('cards').filter(x => x.status === 'done').sort((a, b) => b.decidedAt - a.decidedAt), rules = all('rules'), L = S.last;
    const r = c && ruleFor(c), rec = r ? r.choice : c?.rec, dd = c?.due ? days(today(), c.due) : null;
    return `<div class="od-head"><div><h2>${q.length ? `${q.length} ${q.length === 1 ? 'thing needs' : 'things need'} your answer` : 'Nothing is waiting on you'}</h2></div><div class="od-acts">${demo ? (S.extra ? '' : '<button class="btn" data-a="next" data-k="decide">Add the next sample message</button>') : `${ask ? '<button class="btn p" data-a="paste" data-k="decide">Paste a message</button>' : ''}<button class="btn" data-a="form" data-k="card">Ask for a decision</button>`}</div></div>
    ${L ? `<div class="box" style="margin-bottom:16px"><p class="h">You said: ${esc(LABEL[L.ch])}. Here is your reply.</p><div class="draft">${esc(L.text)}</div><div class="od-acts"><button class="btn p" data-a="copylast">Copy reply</button>${L.ch !== 'ask' && L.old.topic ? '<button class="btn" data-a="rulelast">Make this a rule</button>' : ''}<button class="btn q" data-a="undolast">Undo</button></div></div>` : ''}
    <div class="two"><div>${c ? `<div class="box big"><div class="od-acts"><span class="chip">${esc(c.from)}</span>${dd != null ? `<span class="chip ${dd < 0 ? 'r' : dd < 2 ? 'a' : ''}">${dd < 0 ? 'Overdue' : dd === 0 ? 'Needed today' : 'Needed by ' + esc(nice(c.due))}</span>` : ''}</div><h3>${esc(c.title)}</h3><ul class="facts">${(c.facts || []).map(f => `<li>${esc(f)}</li>`).join('')}</ul><p class="rec"><b>Suggested: ${esc(LABEL[rec] || 'Ask for more')}.</b> ${r ? `Your rule for ${esc(r.topic)}${r.limit != null ? ` up to ${money(r.limit)}` : ''}${r.who ? `, owner ${esc(r.who)}` : ''}.` : esc(c.why)}</p><div class="od-acts">${['yes', 'no', 'ask', 'delegate'].map(x => `<button class="btn ${x === rec ? 'p' : ''}" data-a="decide" data-id="${esc(c.id)}" data-v="${x}">${LABEL[x]}</button>`).join('')}</div></div>` : `<div class="box empty"><h3>All clear</h3><p>New questions from your team will show here.</p></div>`}
    ${q.length > 1 ? `<div class="box" style="margin-top:16px"><p class="h">Next up</p><div class="list">${q.slice(1).map(x => `<div class="li"><div><strong>${esc(x.title)}</strong><small>${esc(x.from)}</small></div>${x.due ? `<span class="chip">${esc(nice(x.due))}</span>` : ''}</div>`).join('')}</div></div>` : ''}</div>
    <div class="stack"><div class="box"><p class="h">Your rules</p>${rules.length ? `<div class="list">${rules.map(x => `<div class="li"><div><strong>${esc(x.topic)}: ${esc(LABEL[x.choice])}</strong><small>${x.limit != null ? 'Up to ' + money(x.limit) : 'Only when no money is involved'}${x.who ? `, ${esc(x.who)} owns it` : ''}</small></div><button class="btn q" data-a="rmrule" data-id="${esc(x.id)}" aria-label="Remove rule for ${esc(x.topic)}">Remove</button></div>`).join('')}</div>` : '<p class="sm">Answer something, then tap “Make this a rule”. Next time it is already suggested.</p>'}</div>
    <div class="box"><p class="h">Decided</p>${done.length ? `<div class="list">${done.slice(0, 8).map(x => `<div class="li"><div><strong>${esc(x.title)}</strong><small>${esc(x.from)}</small></div><span class="chip ${x.choice === 'yes' ? 'g' : x.choice === 'no' ? 'r' : ''}">${esc(LABEL[x.choice] || '')}</span></div>`).join('')}</div>` : '<p class="sm">Your answers are kept here, so nobody has to ask twice.</p>'}</div></div></div>`;
  }

  // ---------- Monday Room ----------
  const fmt = (m, v) => v == null || v === '' ? 'no number' : m.unit === '$' ? money(v) : `${v}${m.unit || ''}`;
  const state = m => m.actual == null || m.target == null ? 'none' : (m.dir === 'down' ? m.actual <= m.target : m.actual >= m.target) ? 'hit' : m.reason ? 'miss' : 'why';
  const ORDER = {why: 0, none: 1, miss: 2, hit: 3};
  function brief() {
    const ms = all('metrics'), g = s => ms.filter(m => state(m) === s), L = [`Leadership brief, ${nice(today())}`];
    const sec = (t, a) => { if (a.length) L.push('', t, ...a.map(x => '- ' + x)); };
    sec('Missed, with a reason', g('miss').map(m => `${m.name}: ${fmt(m, m.actual)} (target ${fmt(m, m.target)}). ${m.owner}: ${m.reason}${m.action ? ' Now: ' + m.action : ''}`));
    sec('Missed, no reason yet', g('why').map(m => `${m.name}: ${fmt(m, m.actual)} (target ${fmt(m, m.target)}). ${m.owner} to explain`));
    sec('No number yet', g('none').map(m => `${m.name}, ${m.owner}`));
    sec('On target', g('hit').map(m => `${m.name}: ${fmt(m, m.actual)}`));
    sec('Promises still open', all('promises').filter(p => !p.done).map(p => `${p.owner}: ${p.text} (due ${nice(p.due)})`));
    const dn = openCards().length; if (dn && !S.staff && modules().includes('decide')) L.push('', `Decisions waiting on the owner: ${dn}`);
    return L.join('\n');
  }
  function questions() {
    const by = {}; all('metrics').forEach(m => { const s = state(m); if (s === 'why' || s === 'none') (by[m.owner] ||= []).push(s === 'none' ? `What is this week’s number for “${m.name}”?` : `“${m.name}” is ${fmt(m, m.actual)} against a target of ${fmt(m, m.target)}. Why, and what happens now?`); });
    all('promises').filter(p => !p.done && p.due && p.due <= today()).forEach(p => (by[p.owner] ||= []).push(`Is this done: “${p.text}”?`));
    return Object.entries(by).map(([o, q]) => `Hi ${o}, before Monday’s call:\n${q.map(x => '- ' + x).join('\n')}`).join('\n\n');
  }
  function vMonday() {
    const ms = all('metrics').sort((a, b) => ORDER[state(a)] - ORDER[state(b)]), ps = all('promises').sort((a, b) => (a.done ? 1 : 0) - (b.done ? 1 : 0) || (a.due || '').localeCompare(b.due || ''));
    const hit = ms.filter(m => state(m) === 'hit').length, need = ms.filter(m => ['why', 'none'].includes(state(m))).length, open = ps.filter(p => !p.done).length;
    const chip = {hit: ['g', 'On target'], miss: ['a', 'Missed, explained'], why: ['r', 'Needs a reason'], none: ['', 'No number yet']};
    return `<div class="od-head"><div><h2>${need ? `${need} ${need === 1 ? 'answer' : 'answers'} missing before the call` : 'Ready for the call'}</h2></div><div class="od-acts"><button class="btn p" data-a="brief">Open the one-page brief</button>${need || open ? '<button class="btn" data-a="qs">Copy questions for owners</button>' : ''}</div></div>
    <div class="stats"><div class="box"><b>${hit} of ${ms.length}</b>on target</div><div class="box"><b>${need}</b>${need === 1 ? 'needs' : 'need'} an owner’s answer</div><div class="box"><b>${open}</b>${open === 1 ? 'promise' : 'promises'} still open</div></div>
    <div class="two"><div class="box"><p class="h">This week’s numbers</p><div class="list">${ms.map(m => { const [c, l] = chip[state(m)]; return `<button class="li" data-a="form" data-k="metric" data-id="${esc(m.id)}"><div><strong>${esc(m.name)}: ${esc(fmt(m, m.actual))}</strong><small>Target ${esc(fmt(m, m.target))}. Owner: ${esc(m.owner)}${m.prev != null && m.prev !== '' ? `. Last week ${esc(fmt(m, m.prev))}` : ''}</small>${m.reason ? `<div>${esc(m.reason)} ${esc(m.action)}</div>` : ''}</div><span class="chip ${c}">${l}</span></button>`; }).join('') || '<p class="sm">Add 8 to 12 numbers, each with one owner.</p>'}</div><div class="od-acts" style="margin-top:12px"><button class="btn" data-a="form" data-k="metric">Add a number</button>${ms.length && !demo ? '<button class="btn q" data-a="week">Start a new week</button>' : ''}</div></div>
    <div class="box"><p class="h">Promises</p><div class="list">${ps.map(p => `<div class="li"><div><strong>${esc(p.text)}</strong><small>${esc(p.owner)}, due ${esc(nice(p.due))}</small></div><button class="btn" data-a="tick" data-id="${esc(p.id)}">${p.done ? 'Done. Reopen' : p.due && p.due < today() ? 'Late. Mark done' : 'Mark done'}</button></div>`).join('') || '<p class="sm">Write down what people say they will do.</p>'}</div><button class="btn" style="margin-top:12px" data-a="form" data-k="promise">Add a promise</button></div></div>`;
  }

  // ---------- PO Chaser ----------
  const poOf = n => all('pos').find(p => p.num === n);
  const FIELD = {latest: 'Ship date', qty: 'Quantity', price: 'Unit price', bank: 'Bank details'};
  const slip = p => { const a = days(p.promised, p.latest || p.promised) || 0, b = days(p.promised, today()) || 0, c = days(p.latest || p.promised, today()) || 0; return Math.max(a, c > 0 ? b : 0); };
  const show = (f, v) => v === '' || v == null ? 'a value Claude could not read' : f === 'latest' ? nice(v) : f === 'price' ? price(v) : f === 'qty' ? Number(v).toLocaleString('en-US') : String(v);
  function chase(p) {
    const late = days(p.promised, p.latest || p.promised), over = days(p.latest || p.promised, today()), q = p.reply ? days(p.reply, today()) : null, b = [`Hi ${p.supplier} team,`, '', `Checking on ${p.num} (${p.item}).`];
    if (over > 0) b.push(`The ship date was ${nice(p.latest || p.promised)} and we have no sign that it shipped. Has it left? If yes, please send the tracking. If not, what is the new date?`); else if (late > 0) b.push(`The ship date has moved from ${nice(p.promised)} to ${nice(p.latest)}. Can you confirm ${nice(p.latest)} is firm, and is there any way to send part of the order sooner?`); else b.push(`Is ${nice(p.latest || p.promised)} still the ship date?`);
    if (p.qtyNow != null && p.qtyNow !== p.qty) b.push(`We ordered ${show('qty', p.qty)} and you now show ${show('qty', p.qtyNow)}. When will the rest ship, and will the invoice be corrected?`);
    if (p.priceNow != null && p.priceNow !== p.price) b.push(`The unit price is now ${price(p.priceNow)}, but the PO says ${price(p.price)}. Can you explain the change?`);
    if (q >= 5) b.push('We have not heard back in a few days, so a short reply today would help.');
    return b.concat('', 'Thank you').join('\n');
  }
  function vPo() {
    const open = all('pos').filter(p => p.status !== 'received').sort((a, b) => (a.latest || '').localeCompare(b.latest || '')), ch = all('changes').filter(c => c.status === 'new').sort((a, b) => (a.created || 0) - (b.created || 0)), late = open.filter(p => slip(p) > 0), due = all('pos').filter(p => p.balance && p.balanceDue && days(today(), p.balanceDue) <= 7);
    const chips = p => { const l = slip(p), over = days(p.latest || p.promised, today()), q = p.reply ? days(p.reply, today()) : null, a = []; if (!p.promised) a.push(['a', 'No ship date']); if (l > 0) a.push(['r', `${l} ${l === 1 ? 'day' : 'days'} late`]); if (over > 0) a.push(['r', 'Should have shipped']); if (p.qtyNow != null && p.qtyNow !== p.qty) a.push(['a', 'Quantity changed']); if (p.priceNow != null && p.priceNow !== p.price) a.push(['a', 'Price changed']); if (q >= 5) a.push(['a', `No reply for ${q} days`]); return (a.length ? a : [['g', 'On track']]).map(([c, t]) => `<span class="chip ${c}">${t}</span>`).join(' '); };
    return `<div class="od-head"><div><h2>${ch.length ? `${ch.length} supplier ${ch.length === 1 ? 'change' : 'changes'} to confirm` : 'No supplier changes to confirm'}</h2></div><div class="od-acts">${demo ? (S.extraPo ? '' : '<button class="btn" data-a="next" data-k="po">Add the next sample email</button>') : `${ask ? '<button class="btn p" data-a="paste" data-k="po">Paste a supplier email</button>' : ''}<button class="btn" data-a="form" data-k="change">Add a change</button>`}</div></div>
    ${ch.length ? `<div class="stack" style="margin-bottom:16px">${ch.map(c => { const p = poOf(c.po), bank = c.field === 'bank', bad = !c.field || c.to === '' || c.to == null, from = p && !bank ? (c.field === 'latest' ? p.latest : c.field === 'qty' ? p.qtyNow ?? p.qty : p.priceNow ?? p.price) : null; return `<div class="box"><div class="od-acts" style="align-items:center"><strong style="color:var(--ink)">${esc(c.po)}${p ? ', ' + esc(p.supplier) : ''}</strong><span class="chip ${bank ? 'r' : 'a'}">${bank ? 'Possible fraud: check by phone' : esc(FIELD[c.field] || 'Change')}</span></div>${bank ? '<p style="margin:8px 0">This email asks for payment to a new account. Call the supplier on a number you already have. This page never stores bank details.</p>' : `<p style="margin:8px 0;font-size:19px;color:var(--ink)">${esc(from == null ? 'not set' : show(c.field, from))} --&gt; <b>${esc(show(c.field, c.to))}</b></p>`}<p class="sm">From the email: ${esc(c.source)}</p><div class="od-acts" style="margin-top:12px">${bank ? `<button class="btn" data-a="chg" data-v="no" data-id="${esc(c.id)}">I have checked. Dismiss</button>` : `<button class="btn p" ${p && !bad ? '' : 'disabled'} data-a="chg" data-v="ok" data-id="${esc(c.id)}">Confirm</button><button class="btn" data-a="chg" data-v="no" data-id="${esc(c.id)}">That’s wrong</button>${!p ? '<span class="sm">Add this PO first.</span>' : bad ? '<span class="sm">This value can’t be used. Dismiss it and add the change by hand.</span>' : ''}`}</div></div>`; }).join('')}</div>` : ''}
    <div class="stats"><div class="box"><b>${open.length}</b>open POs</div><div class="box"><b>${late.length}</b>running late</div><div class="box"><b>${money(late.reduce((s, p) => s + (p.qty || 0) * (p.price || 0), 0))}</b>of stock delayed</div><div class="box"><b>${money(due.reduce((s, p) => s + p.balance, 0))}</b>due to suppliers in 7 days</div></div>
    <div class="box"><p class="h">Open POs</p><div class="list">${open.map(p => `<div class="li"><div style="flex:1 1 240px"><strong>${esc(p.num)}, ${esc(p.item)}</strong><small>${esc(p.supplier)}. Promised ${esc(nice(p.promised))}, latest ${esc(nice(p.latest || p.promised))}</small></div><div class="od-acts" style="align-items:center">${chips(p)}<button class="btn" data-a="chase" data-id="${esc(p.id)}">Draft email</button>${demo ? '' : `<button class="btn q" data-a="form" data-k="po" data-id="${esc(p.id)}" aria-label="Edit ${esc(p.num)}">Edit</button>`}</div></div>`).join('') || '<p class="sm">Add a PO, or bring them in from a sheet.</p>'}</div>${demo ? '' : '<div class="od-acts" style="margin-top:12px"><button class="btn" data-a="form" data-k="po">Add a PO</button><button class="btn" data-a="form" data-k="importpo">Bring in from a sheet</button></div>'}</div>`;
  }

  // ---------- draw ----------
  function draw() {
    if (dlg.open && S.modal) { dirtyWhileModal = true; }
    const mods = modules(), tabs = demo || S.staff ? mods : [...mods, 'setup']; if (!tabs.includes(S.tab)) S.tab = tabs[0];
    const n = {decide: openCards().length, monday: all('metrics').filter(m => ['why', 'none'].includes(state(m))).length, po: all('changes').filter(c => c.status === 'new').length};
    $('.od-name').textContent = settings().name ? `${settings().name} Ops Desk` : 'Ops Desk';
    $('.od-tabs').innerHTML = tabs.map(t => `<button role="tab" aria-selected="${t === S.tab}" data-a="tab" data-k="${t}">${TABS[t]}${n[t] ? `<b>${n[t]}</b>` : ''}</button>`).join('');
    const ban = $('.od-ban');
    if (demo) ban.innerHTML = '<p class="od-note ok">Sample data for a made-up skincare brand. Tap anything. It resets when you reload.</p>';
    else if (S.status) ban.innerHTML = `<p class="od-note">${esc(S.status)}</p>`;
    
    main.innerHTML = !S.ready ? `<div class="box empty"><h3>${S.status ? 'Not connected' : 'Loading your desk...'}</h3></div>` : (S.tab === 'decide' ? vDecide : S.tab === 'monday' ? vMonday : S.tab === 'po' ? vPo : vSetup)();
  }

  root.addEventListener('click', e => {
    const b = e.target.closest('[data-a]'); if (!b) return; const {a, k, id, v} = b.dataset;
    const act = {
      tab() { S.tab = k; S.last = null; draw(); root.querySelector('[aria-selected=true]')?.focus(); },
      form: () => form(k, id || ''), paste: () => pasteBox(k), decide: () => decide(id, v), copylast: () => copy(S.last.text),
      rulelast: () => form('rule', '', {topic: S.last.old.topic, limit: S.last.old.amount || '', choice: S.last.ch, who: S.last.ch === 'delegate' ? first(S.last.old.from) : ''}),
      undolast() { const l = S.last; S.last = null; quiet(put('cards', l.id, l.old)); }, rmrule() { const o = get('rules', id); quiet(del('rules', id).then(() => toast('Rule removed.', 'Undo', () => quiet(put('rules', id, o))))); },
      next() { if (k === 'decide') { S.extra = 1; S.last = null; put('cards', uid(), {...sampleDoc('cards', NEXT.decide), due: today(), created: 0}); } else { S.extraPo = 1; put('changes', uid(), sampleDoc('changes', NEXT.po)); } },
      brief() { const t = brief(); openDlg(`<h3>The one-page brief</h3><div class="draft">${esc(t)}</div><div class="od-acts"><button class="btn p" data-copy>Copy</button><button class="btn" data-close>Close</button></div>`); dlg.querySelector('[data-copy]').onclick = () => copy(t); },
      qs: () => copy(questions()), tick() { const p = get('promises', id); quiet(put('promises', id, {...p, done: !p.done})); },
      week() { openDlg('<h3>Start a new week?</h3><p>This week’s numbers move to “last week”. Reasons and actions are cleared. Copy the brief first if you want to keep it.</p><div class="od-acts" style="margin-top:14px"><button class="btn p" data-go>Start new week</button><button class="btn" data-close>Cancel</button></div>'); dlg.querySelector('[data-go]').onclick = async () => { closeDlg(); for (const {id: i, ...m} of all('metrics')) await quiet(put('metrics', i, {...m, prev: m.actual, actual: null, reason: '', action: '', week: monday()})); }; },
      async chg() { const c = get('changes', id), p = poOf(c.po), oldC = {...c}; if (v === 'ok') { if (!p || !c.field || c.to === '' || c.to == null) return; const {id: pid, ...old} = p; try { await put('pos', pid, {...old, [{latest: 'latest', qty: 'qtyNow', price: 'priceNow'}[c.field]]: c.to}); await put('changes', id, {...c, status: 'ok', at: Date.now()}); toast('Confirmed. The PO is updated.', 'Undo', async () => { await quiet(put('pos', pid, old)); await quiet(put('changes', id, oldC)); }); } catch {} } else { await quiet(put('changes', id, {...c, status: 'no', at: Date.now()})); toast('Dismissed. The PO is unchanged.', 'Undo', () => quiet(put('changes', id, oldC))); } },
      chase() { const t = chase(get('pos', id)); openDlg(`<h3>Email to the supplier</h3><p class="sm">A draft. Read it, then send it from your own inbox.</p><div class="draft">${esc(t)}</div><div class="od-acts"><button class="btn p" data-copy>Copy</button><button class="btn" data-close>Close</button></div>`); dlg.querySelector('[data-copy]').onclick = () => copy(t); },
      task: () => copy(TASKS[k]), sample: () => quiet(loadSample()),
      async clear() { for (const c of COLS) for (const d of all(c)) if (d.sample) await quiet(del(c, d.id)); toast('Sample data removed.'); }
    }[a]; act?.();
  });

  // ---------- start ----------
  if (demo) { for (const c in SAMPLE) for (const id in SAMPLE[c]) S.data[c][id] = CLEAN[c](sampleDoc(c, SAMPLE[c][id])); draw(); return; }
  
};
})();
