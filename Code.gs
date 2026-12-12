// মক্কা কম্পিউটার — Google Sheet ডাটাবেজ
const T = {
  txns: ['id','date','type','category','details','name','amount','due','ref'],
  births: ['id','date','applicant','guardian','appno','phone','kind','certno','dob','status','fee','paid'],
  products: ['id','date','name','price','details','image'],
  cats: ['id','type','name']
};
const props = () => PropertiesService.getScriptProperties();
const sheet = n => SpreadsheetApp.getActive().getSheetByName(n);
const today = () => Utilities.formatDate(new Date(), 'Asia/Dhaka', 'yyyy-MM-dd');

// প্রথমবার একবার Run করুন
function setup() {
  const ss = SpreadsheetApp.getActive();
  Object.keys(T).concat('trash').forEach(n => {
    const sh = ss.getSheetByName(n) || ss.insertSheet(n);
    const head = T[n] || ['deletedAt','table','data'];
    sh.getRange(1, 1, 1, head.length).setValues([head]).setFontWeight('bold');
    sh.setFrozenRows(1);
  });
  if (!props().getProperty('PASSWORD')) props().setProperty('PASSWORD', 'password');
  if (!rows('cats').length) {
    ['জন্ম নিবন্ধন','কম্পোজ ও প্রিন্ট','ফটোকপি','অনলাইন আবেদন','প্রশিক্ষণ ফি','ছবি ও ডিজাইন','পণ্য বিক্রি','অন্যান্য']
      .forEach((c, i) => put('cats', { id: 'i' + i, type: 'আয়', name: c }));
    ['দোকান ভাড়া','বিদ্যুৎ বিল','ইন্টারনেট','কাগজ ও কালি','বেতন','নাস্তা','মেরামত','অন্যান্য']
      .forEach((c, i) => put('cats', { id: 'e' + i, type: 'ব্যয়', name: c }));
  }
}

function rows(n) {
  return sheet(n).getDataRange().getDisplayValues().slice(1)
    .map(r => Object.fromEntries(T[n].map((k, i) => [k, r[i]])));
}

function put(n, o) {
  const sh = sheet(n);
  const i = rows(n).findIndex(r => r.id === o.id);
  const values = T[n].map(k => {
    const v = String(o[k] == null ? '' : o[k]);
    if (v.length > 49000) throw new Error('লেখা বা ছবি অনেক বড়');
    return /^[=+\-@]/.test(v) && isNaN(v) ? "'" + v : v;
  });
  sh.getRange(i < 0 ? sh.getLastRow() + 1 : i + 2, 1, 1, values.length)
    .setNumberFormat('@').setValues([values]);
}

// মুছে ফেলা সব তথ্য trash শিটে ব্যাকআপ থাকে
function drop(n, id) {
  const all = rows(n), i = all.findIndex(r => r.id === id);
  if (i < 0) return;
  sheet('trash').appendRow([new Date(), n, JSON.stringify(all[i]).slice(0, 49000)]);
  sheet(n).deleteRow(i + 2);
}

function doGet() {
  return out({ ok: true, products: rows('products') });
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
    const q = JSON.parse(e.postData.contents);
    const cache = CacheService.getScriptCache(), fails = Number(cache.get('fails') || 0);
    if (fails >= 10) throw new Error('অনেকবার ভুল হয়েছে, ১০ মিনিট পর চেষ্টা করুন');
    if (q.password !== props().getProperty('PASSWORD')) {
      cache.put('fails', String(fails + 1), 600);
      throw new Error('পাসওয়ার্ড ভুল');
    }
    if (q.action === 'save') save(q.table, q.row);
    else if (q.action === 'remove') remove(q.table, q.id);
    else if (q.action === 'collect') collect(q);
    else if (q.action === 'password') {
      if (String(q.next).length < 6) throw new Error('কমপক্ষে ৬ অক্ষর দিন');
      props().setProperty('PASSWORD', String(q.next));
    }
    return out({ ok: true, data: Object.fromEntries(Object.keys(T).map(n => [n, rows(n)])) });
  } catch (err) {
    return out({ ok: false, error: err.message });
  } finally {
    lock.releaseLock();
  }
}

function save(n, o) {
  if (!T[n]) throw new Error('অজানা টেবিল');
  if (n === 'births') {
    if (o.kind === 'কারেকশন' && (!o.certno || !o.dob)) throw new Error('কারেকশনে সনদ নাম্বার ও জন্মতারিখ লাগবে');
    const old = rows(n).find(r => r.id === o.id);
    const diff = Number(o.paid || 0) - Number(old ? old.paid : 0);
    put(n, o);
    // জমা টাকা নিজে থেকেই দৈনিক আয়ে যোগ হয়
    if (diff) put('txns', { id: Utilities.getUuid(), date: old ? today() : o.date, type: 'আয়',
      category: 'জন্ম নিবন্ধন', details: o.kind + ' আবেদন ' + o.appno, name: o.applicant, amount: diff, due: 0, ref: o.id });
  } else put(n, o);
}

function remove(n, id) {
  if (!T[n]) throw new Error('অজানা টেবিল');
  if (n === 'txns') {
    const t = rows(n).find(r => r.id === id);
    const parent = t && rows(n).find(r => r.id === t.ref);
    if (parent) { parent.due = Number(parent.due) + Number(t.amount); put(n, parent); }
  }
  if (n !== 'cats') rows('txns').filter(r => r.ref === id).forEach(r => drop('txns', r.id));
  drop(n, id);
}

function collect(q) {
  const all = rows('txns');
  if (all.some(r => r.id === q.newId)) return;
  const t = all.find(r => r.id === q.id), a = Number(q.amount);
  if (!t || !(a > 0) || a > Number(t.due)) throw new Error('টাকার পরিমাণ ঠিক নেই');
  t.due = Number(t.due) - a;
  put('txns', t);
  put('txns', Object.assign({}, t, { id: q.newId, date: today(), amount: a, due: 0, ref: t.id, details: 'বাকি আদায়: ' + t.details }));
}

const out = o => ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
