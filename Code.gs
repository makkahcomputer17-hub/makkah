// মক্কা কম্পিউটার — Google Sheet ডাটাবেজ
const T = {
  txns: ['id','date','type','category','details','name','amount','due','ref','method','phone','serial'],
  births: ['id','date','applicant','guardian','appno','phone','kind','certno','dob','status','fee','paid','email','method','serial','service','code','created','history','papers','missing','original','returned','pdf'],
  posts: ['id','date','title','text','image'],
  docs: ['id','name','details'],
  students: ['id','date','name','phone','course','batch','fee','monthly','months','paid','status','email','method','serial'],
  rates: ['id','name','price','note'],
  requests: ['id','date','name','phone','service','details','status'],
  admissions: ['id','date','name','phone','guardian','course','address','status'],
  services: ['id','name','price','details','image'],
  apiplans: ['id','name','price','days','details'],
  apiorders: ['id','date','name','phone','plan','price','note','status','key','expires'],
  glyphs: ['id','ch','to','status'],
  closings: ['id','date','opening','counted','note'],
  products: ['id','date','name','price','details','image'],
  cats: ['id','type','name'],
  users: ['id','date','name','phone','email','password','verified','otp','otpExpires','created','gender','avatar']
};
const props = () => PropertiesService.getScriptProperties();

function book() {
  const active = SpreadsheetApp.getActive();
  if (active) return active;
  const id = props().getProperty('SHEET_ID');
  if (id) return SpreadsheetApp.openById(id);
  const created = SpreadsheetApp.create('মক্কা কম্পিউটার ডাটাবেজ');
  props().setProperty('SHEET_ID', created.getId());
  return created;
}

function sheet(n) {
  const ss = book();
  let sh = ss.getSheetByName(n);
  if (!sh) {
    const head = T[n] || ['deletedAt','table','data'];
    sh = ss.insertSheet(n);
    sh.getRange(1, 1, 1, head.length).setValues([head]);
  }
  return sh;
}
const today = () => Utilities.formatDate(new Date(), 'Asia/Dhaka', 'yyyy-MM-dd');

function setup() {
  const ss = book();
  Logger.log(ss.getUrl());
  Object.keys(T).concat('trash').forEach(n => {
    const sh = ss.getSheetByName(n) || ss.insertSheet(n);
    const head = T[n] || ['deletedAt','table','data'];
    sh.getRange(1, 1, 1, head.length).setValues([head]).setFontWeight('bold');
    sh.setFrozenRows(1);
  });
  // Ensure births has pdf column even on old sheets
  const bsh = sheet('births');
  const headers = bsh.getRange(1, 1, 1, bsh.getLastColumn()).getValues()[0];
  if (headers.indexOf('pdf') < 0) {
    bsh.getRange(1, headers.length + 1).setValue('pdf').setFontWeight('bold');
  }
  if (!props().getProperty('PASSWORD')) props().setProperty('PASSWORD', 'password');
  if (!ScriptApp.getProjectTriggers().some(t => t.getHandlerFunction() === 'backup'))
    ScriptApp.newTrigger('backup').timeBased().onMonthDay(1).atHour(2).create();
  if (!rows('cats').some(c => c.type === 'কোর্স'))
    ['বেসিক কম্পিউটার','অফিস অ্যাপ্লিকেশন','গ্রাফিক্স ডিজাইন'].forEach((c, i) => put('cats', { id: 'c' + i, type: 'কোর্স', name: c }));
  if (!rows('services').length)
    [['জন্ম ও মৃত্যু নিবন্ধন','নতুন আবেদন, সংশোধন ও PDF'],['কম্পিউটার প্রশিক্ষণ','হাতে-কলমে শেখার ব্যবস্থা'],['অনলাইন আবেদন','বিভিন্ন ফরম পূরণ ও জমা'],['কম্পোজ, প্রিন্ট ও ফটোকপি','দ্রুত ও পরিষ্কার কাজ']]
      .forEach((s, i) => put('services', { id: 's' + i, name: s[0], details: s[1] }));
  if (!rows('cats').some(c => c.type === 'আয়')) {
    ['জন্ম নিবন্ধন','কম্পোজ ও প্রিন্ট','ফটোকপি','অনলাইন আবেদন','প্রশিক্ষণ ফি','ছবি ও ডিজাইন','পণ্য বিক্রি','অন্যান্য']
      .forEach((c, i) => put('cats', { id: 'i' + i, type: 'আয়', name: c }));
    ['দোকান ভাড়া','বিদ্যুৎ বিল','ইন্টারনেট','কাগজ ও কালি','বেতন','নাস্তা','মেরামত','অন্যান্য']
      .forEach((c, i) => put('cats', { id: 'e' + i, type: 'ব্যয়', name: c }));
  }
  const apps = ['জন্ম নিবন্ধন','মৃত্যু নিবন্ধন','এনআইডি (NID)','পাসপোর্ট','পুলিশ ক্লিয়ারেন্স','বিএমইটি (BMET)','অন্যান্য অনলাইন কাজ'];
  if (!rows('cats').some(c => c.type === 'আবেদন'))
    apps.forEach((c, i) => {
      put('cats', { id: 'a' + i, type: 'আবেদন', name: c });
      if (!rows('cats').some(x => x.type === 'আয়' && x.name === c)) put('cats', { id: 'ai' + i, type: 'আয়', name: c });
    });
  if (!rows('docs').length) apps.slice(0, 6).forEach((c, i) => put('docs', { id: 'd' + i, name: c }));
}

function backup() {
  DriveApp.getFileById(book().getId()).makeCopy('মক্কা ব্যাকআপ ' + today());
}

function track(id) {
  for (const n of ['births','students','txns']) {
    const r = rows(n).find(x => x.id === id);
    if (r && n === 'births') return out(info(r));
    if (r && n === 'txns' && r.serial) r.due = rows(n).filter(x => !x.ref && x.serial === r.serial).reduce((a, x) => a + Number(x.due), 0);
    if (r) return out({ ok: true, date: r.date, kind: r.service ? r.service + ' ' + r.kind : r.kind || r.course || r.category, status: r.status || (Number(r.due) > 0 ? 'বাকি আছে' : 'পরিশোধিত') });
  }
  return out({ ok: false, error: 'রিসিট পাওয়া যায়নি' });
}

function request(q) {
  const cache = CacheService.getScriptCache(), n = Number(cache.get('req') || 0);
  if (n >= 30) throw new Error('কিছুক্ষণ পর আবার চেষ্টা করুন');
  const phone = String(q.phone || '').replace(/[০-৯]/g, d => '০১২৩৪৫৬৭৮৯'.indexOf(d)).replace(/\D/g, '');
  if (!/^01\d{9}$/.test(phone) || !String(q.name || '').trim()) throw new Error('নাম ও ১১ সংখ্যার মোবাইল নাম্বার দিন');
  cache.put('req', String(n + 1), 600);
  const cut = s => String(s || '').slice(0, 500);
  if (q.action === 'admission') return put('admissions', { id: Utilities.getUuid(), date: today(), name: cut(q.name), phone, guardian: cut(q.guardian), course: cut(q.course), address: cut(q.address), status: 'নতুন' });
  put('requests', { id: Utilities.getUuid(), date: today(), name: cut(q.name), phone, service: cut(q.service), details: cut(q.details), status: 'নতুন' });
}

const ymd = days => Utilities.formatDate(new Date(Date.now() + days * 864e5), 'Asia/Dhaka', 'yyyy-MM-dd');
function limit(name, max, secs) {
  const cache = CacheService.getScriptCache(), n = Number(cache.get(name) || 0);
  if (n >= max) throw new Error('কিছুক্ষণ পর আবার চেষ্টা করুন');
  cache.put(name, String(n + 1), secs);
}
function apiOrder(q) {
  limit('ord', 20, 600);
  const phone = String(q.phone || '').replace(/[০-৯]/g, d => '০১২৩৪৫৬৭৮৯'.indexOf(d)).replace(/\D/g, '');
  if (!/^01\d{9}$/.test(phone) || !String(q.name || '').trim()) throw new Error('নাম ও ১১ সংখ্যার মোবাইল নাম্বার দিন');
  const plan = rows('apiplans').find(p => p.id === q.plan), cut = s => String(s || '').slice(0, 200);
  put('apiorders', { id: Utilities.getUuid(), date: today(), name: cut(q.name), phone, plan: plan ? plan.name : '', price: plan ? plan.price : '', note: cut(q.note), status: 'নতুন', key: '', expires: '' });
}
function liveOrder(key) {
  const k = String(key || '').trim().toUpperCase();
  const o = k && rows('apiorders').find(r => r.key === k);
  return o && o.status === 'সক্রিয়' && o.expires >= today() ? o : null;
}
function verifyKey(q) {
  limit('ver', 150, 60);
  const o = liveOrder(q.key);
  return { ok: true, valid: !!o, plan: o ? o.plan : '', expires: o ? o.expires : '' };
}
function suggestGlyph(q) {
  if (!liveOrder(q.key)) throw new Error('কী সক্রিয় নয়');
  limit('gl', 60, 600);
  const ch = String(q.ch || ''), to = String(q.to || '').slice(0, 8);
  if (Array.from(ch).length !== 1 || !to) throw new Error('অবৈধ');
  if (rows('glyphs').some(g => g.ch === ch)) return;
  put('glyphs', { id: Utilities.getUuid(), ch, to, status: 'প্রস্তাব' });
}
function issueKey(id) {
  const o = rows('apiorders').find(r => r.id === id);
  if (!o) throw new Error('অর্ডার পাওয়া যায়নি');
  const plan = rows('apiplans').find(p => p.name === o.plan), days = Number(plan && plan.days) || 30;
  const o2 = Object.assign({}, o);
  if (!o2.key) { const u = Utilities.getUuid().replace(/-/g, '').toUpperCase(); o2.key = 'MK-' + u.slice(0, 4) + '-' + u.slice(4, 8) + '-' + u.slice(8, 12); }
  o2.status = 'সক্রিয়'; o2.expires = ymd(days);
  put('apiorders', o2);
}

function status(p) {
  const num = v => String(v || '').replace(/[০-৯]/g, d => '০১২৩৪৫৬৭৮৯'.indexOf(d)).replace(/\s/g, '').toUpperCase();
  const code = num(p.appno), phone = num(p.phone).replace(/\D/g, '');
  const cache = CacheService.getScriptCache(), key = 's' + code, fails = Number(cache.get(key) || 0);
  if (fails >= 8) return out({ ok: false, error: '১০ মিনিট পর চেষ্টা করুন' });
  const r = rows('births').find(x => code && (x.code === code || num(x.appno) === code) && phone.length === 11 && num(x.phone).replace(/[^0-9]/g, '').includes(phone));
  if (r) return out(info(r));
  cache.put(key, String(fails + 1), 600);
  return out({ ok: false, error: 'তথ্য মেলেনি' });
}

let memo = {};
function rows(n) {
  return memo[n] || (memo[n] = read(n));
}
function read(n) {
  const head = T[n];
  if (!head) return [];
  const sh = sheet(n);
  const range = sh.getDataRange();
  const vals = range.getDisplayValues();
  if (vals.length < 2) return [];
  const cols = vals[0];
  return vals.slice(1).map(r => {
    const o = {};
    head.forEach(k => {
      const i = cols.indexOf(k);
      o[k] = i >= 0 ? r[i] : '';
    });
    return o;
  }).filter(o => o.id);
}

function put(n, o) {
  const sh = sheet(n);
  const head = T[n];
  // Ensure header has all columns
  const curHead = sh.getRange(1, 1, 1, Math.max(sh.getLastColumn(), head.length)).getValues()[0];
  if (curHead.length < head.length || head.some((k, i) => curHead[i] !== k)) {
    sh.getRange(1, 1, 1, head.length).setValues([head]).setFontWeight('bold');
  }
  const all = rows(n);
  const i = all.findIndex(r => r.id === o.id);
  delete memo[n];
  const values = head.map(k => {
    const v = String(o[k] == null ? '' : o[k]);
    if (v.length > 49000) throw new Error('লেখা বা ফাইল অনেক বড় (সর্বোচ্চ ~৪৫ কেবি)');
    return /^[=+\-@]/.test(v) && isNaN(v) ? "'" + v : v;
  });
  sh.getRange(i < 0 ? sh.getLastRow() + 1 : i + 2, 1, 1, values.length)
    .setNumberFormat('@').setValues([values]);
}

function drop(n, id) {
  const all = rows(n), i = all.findIndex(r => r.id === id);
  if (i < 0) return;
  sheet('trash').appendRow([new Date(), n, JSON.stringify(all[i]).slice(0, 49000)]);
  sheet(n).deleteRow(i + 2);
  delete memo[n];
}

function resetPassword() {
  props().setProperty('PASSWORD', 'password');
  CacheService.getScriptCache().remove('fails');
}

// ---- ইউজার অ্যাকাউন্ট: রেজিস্ট্রেশন + OTP (শুধু Gmail) + লগইন ----
function makeOtp() {
  return String(Math.floor(100000 + Math.random() * 900000));
}
function stampFull() {
  return Utilities.formatDate(new Date(), 'Asia/Dhaka', 'yyyy-MM-dd HH:mm:ss');
}
function otpExpiry() {
  return Utilities.formatDate(new Date(Date.now() + 10 * 60 * 1000), 'Asia/Dhaka', 'yyyy-MM-dd HH:mm:ss');
}
function normPhone(p) {
  return String(p || '').replace(/[০-৯]/g, d => '০১২৩৪৫৬৭৮৯'.indexOf(d)).replace(/\D/g, '');
}
function normEmail(e) {
  return String(e || '').trim().toLowerCase();
}
function sendOtpMail(email, otp, name, purpose) {
  purpose = purpose || 'verification';
  const titleMap = {
    verification: 'অ্যাকাউন্ট যাচাইকরণ',
    reset: 'পাসওয়ার্ড রিসেট',
    login: 'লগইন যাচাই'
  };
  const title = titleMap[purpose] || titleMap.verification;
  const subject = 'মক্কা কম্পিউটার — ' + title + ' · কোড ' + otp;
  const digits = String(otp).split('').map(function (d) {
    return '<td style="width:44px;height:52px;text-align:center;font-size:22px;font-weight:700;color:#0D3F66;background:#f0f7fc;border:1px solid #c5d9e8;border-radius:10px;">' + d + '</td>';
  }).join('<td style="width:8px"></td>');
  const html =
    '<div style="margin:0;padding:0;background:#0a1628;font-family:Segoe UI,Arial,sans-serif">' +
    '<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#0a1628;padding:28px 12px">' +
    '<tr><td align="center">' +
    '<table role="presentation" width="560" cellspacing="0" cellpadding="0" style="max-width:560px;width:100%;background:#ffffff;border-radius:18px;overflow:hidden;box-shadow:0 12px 40px rgba(0,0,0,.25)">' +
    '<tr><td style="background:linear-gradient(135deg,#0D3F66,#0f7c6b);padding:22px 28px;text-align:center">' +
    '<div style="font-size:20px;font-weight:700;color:#fff;letter-spacing:.3px">মক্কা কম্পিউটার</div>' +
    '<div style="font-size:12px;color:#d7f3ee;margin-top:4px">এন্ড ট্রেনিং সেন্টার</div>' +
    '</td></tr>' +
    '<tr><td style="padding:28px 28px 8px">' +
    '<p style="margin:0 0 6px;font-size:15px;color:#334155">প্রিয় <strong style="color:#0D3F66">' + (name || 'গ্রাহক') + '</strong>,</p>' +
    '<p style="margin:0 0 18px;font-size:14px;line-height:1.55;color:#475569">' + title + ' সম্পন্ন করতে নিচের এককালীন কোডটি ব্যবহার করুন।</p>' +
    '<table role="presentation" cellspacing="0" cellpadding="0" align="center" style="margin:8px auto 18px"><tr>' + digits + '</tr></table>' +
    '<p style="margin:0 0 8px;text-align:center;font-size:12px;color:#64748b">কোডটি <strong style="color:#0f7c6b">১০ মিনিট</strong> মেয়াদি · শুধু আপনার জন্য</p>' +
    '<div style="background:#fff7ed;border:1px solid #fed7aa;border-radius:12px;padding:12px 14px;margin:16px 0">' +
    '<p style="margin:0;font-size:12px;line-height:1.5;color:#9a3412">⚠ এই কোড কাউকে দেবেন না। মক্কা কম্পিউটার কখনো ফোন/মেসেজে কোড চাইবে না।</p>' +
    '</div>' +
    '</td></tr>' +
    '<tr><td style="padding:8px 28px 24px;border-top:1px solid #e2e8f0">' +
    '<p style="margin:12px 0 0;font-size:12px;color:#64748b;line-height:1.5">রাজগঞ্জ বাজার, বেগমগঞ্জ, নোয়াখালী<br>📞 01623832754 · এই মেইলটি স্বয়ংক্রিয়</p>' +
    '</td></tr></table></td></tr></table></div>';
  const plain =
    'প্রিয় ' + (name || 'গ্রাহক') + ',\n\n' +
    title + ' কোড: ' + otp + '\n' +
    'মেয়াদ: ১০ মিনিট\n\n' +
    'এই কোড কাউকে বলবেন না।\n\n' +
    'মক্কা কম্পিউটার এন্ড ট্রেনিং সেন্টার\nরাজগঞ্জ বাজার, বেগমগঞ্জ, নোয়াখালী\n01623832754';
  MailApp.sendEmail({
    to: email,
    subject: subject,
    body: plain,
    htmlBody: html,
    name: 'Makkah Computer'
  });
}

// ধাপ ১: নাম, মোবাইল, ইমেইল নিয়ে OTP পাঠানো
function registerStart(q) {
  limit('reg', 15, 600);
  const name = String(q.name || '').trim().slice(0, 80);
  const phone = normPhone(q.phone);
  const email = normEmail(q.email);
  if (name.length < 3) throw new Error('পূর্ণ নাম দিন (কমপক্ষে ৩ অক্ষর)');
  if (!/^01[3-9]\d{8}$/.test(phone)) throw new Error('সঠিক ১১ সংখ্যার মোবাইল দিন (01XXXXXXXXX)');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) throw new Error('সঠিক ইমেইল ঠিকানা দিন');
  const all = rows('users');
  if (all.some(u => u.verified === 'হ্যাঁ' && (u.email === email || u.phone === phone)))
    throw new Error('এই ইমেইল বা মোবাইল দিয়ে আগেই অ্যাকাউন্ট আছে — লগইন করুন');
  const otp = makeOtp();
  let u = all.find(x => x.email === email || x.phone === phone);
  if (!u) {
    u = {
      id: Utilities.getUuid(),
      date: today(),
      name: name,
      phone: phone,
      email: email,
      password: '',
      verified: 'না',
      otp: otp,
      otpExpires: otpExpiry(),
      created: stampFull()
    };
  } else {
    u = Object.assign({}, u, {
      name: name,
      phone: phone,
      email: email,
      otp: otp,
      otpExpires: otpExpiry(),
      verified: u.verified === 'হ্যাঁ' ? 'হ্যাঁ' : 'না'
    });
  }
  put('users', u);
  try {
    sendOtpMail(email, otp, name, 'verification');
  } catch (err) {
    throw new Error('ইমেইল পাঠানো যায়নি — Gmail অনুমতি ও ঠিকানা চেক করুন');
  }
  return { ok: true, step: 'otp', message: 'OTP পাঠানো হয়েছে: ' + email };
}

// ধাপ ২: OTP যাচাই
function registerVerify(q) {
  limit('otp', 30, 600);
  const email = normEmail(q.email);
  const otp = String(q.otp || '').replace(/\D/g, '');
  if (!email || otp.length !== 6) throw new Error('ইমেইল ও ৬ সংখ্যার OTP দিন');
  const u = rows('users').find(x => x.email === email);
  if (!u) throw new Error('রেজিস্ট্রেশন শুরু করেননি');
  if (u.otp !== otp) throw new Error('OTP ভুল');
  if (u.otpExpires < stampFull()) throw new Error('OTP মেয়াদ শেষ — আবার OTP চান');
  const u2 = Object.assign({}, u, { otp: 'OK', verified: 'pending' });
  put('users', u2);
  return { ok: true, step: 'password', message: 'OTP সঠিক — এখন পাসওয়ার্ড সেট করুন' };
}

// ধাপ ৩: পাসওয়ার্ড সেট করে রেজিস্ট্রেশন শেষ
function registerComplete(q) {
  limit('regc', 15, 600);
  const email = normEmail(q.email);
  const pass = String(q.password || '');
  const confirm = String(q.confirm || '');
  if (pass.length < 6) throw new Error('পাসওয়ার্ড কমপক্ষে ৬ অক্ষর');
  if (pass !== confirm) throw new Error('পাসওয়ার্ড ও কনফার্ম মিলছে না');
  const u = rows('users').find(x => x.email === email);
  if (!u) throw new Error('রেজিস্ট্রেশন শুরু করেননি');
  if (u.otp !== 'OK' && u.verified !== 'pending') throw new Error('আগে OTP যাচাই করুন');
  // simple reversible-not storage: store as base64 of salt+pass for demo; production should use proper hash
  const stored = Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, pass + '|' + u.id));
  const u2 = Object.assign({}, u, {
    password: stored,
    verified: 'হ্যাঁ',
    otp: '',
    otpExpires: ''
  });
  put('users', u2);
  return { ok: true, step: 'done', message: 'রেজিস্ট্রেশন সম্পন্ন — এখন লগইন করুন', name: u2.name, email: u2.email };
}

function userLogin(q) {
  limit('ulog', 20, 600);
  const id = String(q.id || '').trim();
  const pass = String(q.password || '');
  if (!id || pass.length < 6) throw new Error('ইমেইল/মোবাইল ও পাসওয়ার্ড দিন');
  const phone = normPhone(id);
  const email = normEmail(id);
  const u = rows('users').find(x =>
    x.verified === 'হ্যাঁ' && (x.email === email || x.phone === phone || x.email === id.toLowerCase())
  );
  if (!u) throw new Error('অ্যাকাউন্ট পাওয়া যায়নি — আগে রেজিস্ট্রেশন করুন');
  const stored = Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, pass + '|' + u.id));
  if (u.password !== stored) throw new Error('পাসওয়ার্ড ভুল');
  return {
    ok: true,
    user: { id: u.id, name: u.name, phone: u.phone, email: u.email, gender: u.gender || '', avatar: u.avatar || '' }
  };
}



// ---- পাসওয়ার্ড ভুলে গেলে: Gmail OTP → নতুন পাসওয়ার্ড ----

function profileUpdate(q) {
  limit('prof', 20, 600);
  const email = normEmail(q.email);
  if (!email) throw new Error('ইমেইল প্রয়োজন');
  const u = rows('users').find(x => x.email === email && x.verified === 'হ্যাঁ');
  if (!u) throw new Error('অ্যাকাউন্ট পাওয়া যায়নি');
  const next = Object.assign({}, u);
  if (q.name) {
    const name = String(q.name || '').trim().slice(0, 80);
    if (name.length < 3) throw new Error('নাম কমপক্ষে ৩ অক্ষর');
    next.name = name;
  }
  if (q.gender === 'male' || q.gender === 'female' || q.gender === '') {
    next.gender = String(q.gender || '');
  }
  if (q.avatar) {
    const av = String(q.avatar || '');
    if (av.indexOf('data:image/') === 0) {
      if (av.length > 45000) throw new Error('ছবি অনেক বড় — ছোট ছবি দিন');
      next.avatar = av;
    }
  }
  if (q.password) {
    const password = String(q.password || '');
    if (password.length < 6) throw new Error('পাসওয়ার্ড কমপক্ষে ৬ অক্ষর');
    if (q.confirm != null && String(q.confirm) !== password) throw new Error('পাসওয়ার্ড মিলছে না');
    next.password = Utilities.base64EncodeWebSafe(
      Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, password + '|' + u.id)
    );
  }
  put('users', next);
  return {
    ok: true,
    message: 'প্রোফাইল আপডেট হয়েছে',
    user: { id: next.id, name: next.name, phone: next.phone, email: next.email, gender: next.gender || '', avatar: next.avatar || '' }
  };
}

function passwordResetStart(q) {
  limit('pwreset', 10, 600);
  const email = normEmail(q.email);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) throw new Error('সঠিক Gmail/ইমেইল দিন');
  const all = rows('users');
  const u = all.find(x => x.email === email && x.verified === 'হ্যাঁ');
  if (!u) throw new Error('এই ইমেইলে কোনো যাচাইকৃত অ্যাকাউন্ট নেই');
  const otp = makeOtp();
  put('users', Object.assign({}, u, { otp: otp, otpExpires: otpExpiry() }));
  try {
    sendOtpMail(email, otp, u.name, 'reset');
  } catch (err) {
    throw new Error('ইমেইল পাঠানো যায়নি — পরে চেষ্টা করুন');
  }
  return { ok: true, step: 'otp', message: 'রিসেট কোড পাঠানো হয়েছে: ' + email };
}

function passwordResetVerify(q) {
  limit('otp', 30, 600);
  const email = normEmail(q.email);
  const otp = String(q.otp || '').replace(/\D/g, '');
  if (!email || otp.length !== 6) throw new Error('ইমেইল ও ৬ সংখ্যার OTP দিন');
  const u = rows('users').find(x => x.email === email);
  if (!u) throw new Error('অ্যাকাউন্ট পাওয়া যায়নি');
  if (u.otp !== otp) throw new Error('OTP ভুল');
  if (u.otpExpires && u.otpExpires < stampFull()) throw new Error('OTP মেয়াদ শেষ — আবার পাঠান');
  put('users', Object.assign({}, u, { otp: 'RESET_OK:' + otp }));
  return { ok: true, step: 'password', message: 'OTP সঠিক — নতুন পাসওয়ার্ড দিন' };
}

function passwordResetComplete(q) {
  const email = normEmail(q.email);
  const password = String(q.password || '');
  if (password.length < 6) throw new Error('পাসওয়ার্ড কমপক্ষে ৬ অক্ষর');
  const u = rows('users').find(x => x.email === email);
  if (!u) throw new Error('অ্যাকাউন্ট পাওয়া যায়নি');
  if (String(u.otp || '').indexOf('RESET_OK:') !== 0) throw new Error('আগে OTP যাচাই করুন');
  const stored = Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, password + '|' + u.id));
  put('users', Object.assign({}, u, { password: stored, otp: '', otpExpires: '' }));
  return { ok: true, message: 'পাসওয়ার্ড আপডেট হয়েছে — এখন লগইন করুন' };
}

function doGet(e) {
  if (e && e.parameter.track) return track(e.parameter.track);
  if (e && e.parameter.appno) return status(e.parameter);
  return out({
    ok: true,
    now: Date.now(),
    products: rows('products'),
    rates: rows('rates'),
    apiplans: rows('apiplans'),
    glyphs: rows('glyphs').filter(g => g.status === 'অনুমোদিত'),
    posts: rows('posts'),
    docs: rows('docs'),
    services: rows('services'),
    courses: rows('cats').filter(c => c.type === 'কোর্স').map(c => c.name)
  });
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
    const q = JSON.parse(e.postData.contents);

    // Public / user auth actions (no admin password)
    if (q.action === 'apiorder') { apiOrder(q); return out({ ok: true }); }
    if (q.action === 'verify') return out(verifyKey(q));
    if (q.action === 'glyph') { suggestGlyph(q); return out({ ok: true }); }
    if (q.action === 'request' || q.action === 'admission') { request(q); return out({ ok: true }); }
    if (q.action === 'registerStart') return out(registerStart(q));
    if (q.action === 'registerVerify') return out(registerVerify(q));
    if (q.action === 'registerComplete') return out(registerComplete(q));
    if (q.action === 'userLogin') return out(userLogin(q));
    if (q.action === 'profileUpdate') return out(profileUpdate(q));
    if (q.action === 'passwordResetStart') return out(passwordResetStart(q));
    if (q.action === 'passwordResetVerify') return out(passwordResetVerify(q));
    if (q.action === 'passwordResetComplete') return out(passwordResetComplete(q));

    // Admin actions
    const cache = CacheService.getScriptCache(), fails = Number(cache.get('fails') || 0);
    if (fails >= 10) throw new Error('অনেকবার ভুল হয়েছে, ১০ মিনিট পর চেষ্টা করুন');
    if (q.password !== props().getProperty('PASSWORD')) {
      cache.put('fails', String(fails + 1), 600);
      throw new Error('পাসওয়ার্ড ভুল');
    }
    let note = '';
    if (q.action === 'list') fillCodes();
    if (q.action === 'save') note = save(q.table, q.row);
    else if (q.action === 'backup') backup();
    else if (q.action === 'issueKey') issueKey(q.id);
    else if (q.action === 'receipt') receipt(q.rows);
    else if (q.action === 'setStatus') note = setStatus(q.ids, q.status);
    else if (q.action === 'remove') remove(q.table, q.id);
    else if (q.action === 'collect') collect(q);
    else if (q.action === 'password') {
      if (String(q.next).length < 6) throw new Error('কমপক্ষে ৬ অক্ষর দিন');
      props().setProperty('PASSWORD', String(q.next));
    }
    // Return data (pdf field included for births — may be large; client can request lightly if needed)
    const data = {};
    Object.keys(T).forEach(n => {
      if (n === 'users') {
        // Never send passwords/otp to client
        data[n] = rows(n).map(u => ({
          id: u.id, date: u.date, name: u.name, phone: u.phone, email: u.email, verified: u.verified, created: u.created
        }));
      } else {
        data[n] = rows(n);
      }
    });
    return out({ ok: true, note, data });
  } catch (err) {
    return out({ ok: false, error: err.message });
  } finally {
    lock.releaseLock();
  }
}

function setStatus(ids, status) {
  let done = 0, failed = 0;
  rows('births').filter(r => ids.indexOf(r.id) > -1).forEach(r => {
    if (save('births', Object.assign({}, r, { status })).indexOf('যায়নি') > -1) failed++;
    done++;
  });
  return done + 'টি আবেদনের স্ট্যাটাস বদলেছে' + (failed ? ', ' + failed + 'টি ইমেইল যায়নি' : '');
}

function receipt(list) {
  if (rows('txns').some(r => r.id === list[0].id)) return;
  const serial = Number(props().getProperty('SERIAL') || 0) + 1;
  props().setProperty('SERIAL', String(serial));
  list.forEach(o => put('txns', Object.assign(o, { serial, ref: '' })));
}

const stamp = () => Utilities.formatDate(new Date(), 'Asia/Dhaka', 'yyyy-MM-dd HH:mm:ss');
function nextCode() {
  const n = Number(props().getProperty('MC') || 0) + 1;
  props().setProperty('MC', String(n));
  return 'MC' + String(n).padStart(3, '0');
}
function fillCodes() {
  rows('births').filter(r => !r.code).sort((a, b) => a.date.localeCompare(b.date))
    .forEach(r => put('births', Object.assign(r, { code: nextCode() })));
}
const info = r => ({
  ok: true,
  code: r.code,
  date: r.date,
  kind: (r.service || '') + ' ' + r.kind,
  status: r.status,
  history: r.history,
  missing: r.missing,
  pdf: r.pdf || ''
});

function save(n, o) {
  if (!T[n]) throw new Error('অজানা টেবিল');
  const old = rows(n).find(r => r.id === o.id);
  if (['txns','births','students'].includes(n)) {
    o.serial = old && old.serial || Number(props().getProperty('SERIAL') || 0) + 1;
    if (!old || !old.serial) props().setProperty('SERIAL', String(o.serial));
  }
  if (n === 'births') {
    o.code = old && old.code || nextCode();
    o.created = old ? old.created : stamp();
    const h = old && old.history ? JSON.parse(old.history) : {};
    if (!old || old.status !== o.status) h[o.status] = stamp();
    o.history = JSON.stringify(h);
    // Keep existing pdf if not re-uploaded
    if (!o.pdf && old && old.pdf) o.pdf = old.pdf;
  }
  if (n === 'births' || n === 'students') {
    if (o.kind === 'কারেকশন' && (!o.certno || !o.dob)) throw new Error('কারেকশনে সনদ নাম্বার ও জন্মতারিখ লাগবে');
    const diff = Number(o.paid || 0) - Number(old ? old.paid : 0);
    put(n, o);
    if (diff) put('txns', {
      id: Utilities.getUuid(), date: old ? today() : o.date, type: 'আয়',
      category: n === 'births' ? o.service || 'জন্ম নিবন্ধন' : 'প্রশিক্ষণ ফি',
      details: n === 'births' ? o.kind + ' আবেদন ' + o.appno : o.course,
      name: o.applicant || o.name, method: o.method, phone: o.phone, amount: diff, due: 0, ref: o.id
    });
  } else put(n, o);
  if (n === 'students') rows('admissions').filter(a => a.status === 'নতুন' && a.phone === o.phone && a.course === o.course)
    .forEach(a => put('admissions', Object.assign(a, { status: 'ভর্তি হয়েছে' })));
  if (n === 'births' && o.status === 'ডেলিভারি সম্পন্ন' && o.email && (!old || old.status !== o.status)) {
    try {
      MailApp.sendEmail(o.email, 'আপনার কাজ সম্পন্ন হয়েছে',
        'প্রিয় ' + o.applicant + ',\nআপনার ' + (o.service || '') + ' (' + o.kind + ') আবেদনের কাজ সম্পন্ন হয়েছে। দোকান থেকে সংগ্রহ করুন।\n\nমক্কা কম্পিউটার এন্ড ট্রেনিং সেন্টার');
      return 'সেভ হয়েছে, ইমেইল পাঠানো হয়েছে';
    } catch (err) { return 'সেভ হয়েছে, কিন্তু ইমেইল যায়নি'; }
  }
  return '';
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
  put('txns', Object.assign({}, t, { method: q.method, id: q.newId, date: today(), amount: a, due: 0, ref: t.id, details: 'বাকি আদায়: ' + t.details }));
}

const out = o => ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
