/**
 * Dovetail-style OTP (interlocking digit boxes)
 * DovetailOTP.mount(el, { length, onComplete, onChange })
 * returns { getValue, setValue, setError, setSuccess, setChecking, clear }
 */
(function (global) {
  'use strict';
  const CSS = `
.dt-wrap{font-family:'Hind Siliguri',system-ui,sans-serif;text-align:center}
.dt-title{margin:0 0 4px;font-size:1.15rem;font-weight:700;color:#0D3F66}
.dt-sub{margin:0 0 16px;font-size:.8rem;color:#64748b;line-height:1.4}
.dt-row{display:flex;justify-content:center;align-items:center;gap:0;margin:0 auto 12px}
.dt-piece{position:relative;width:46px;height:52px;margin:0 -2px;border-radius:12px;background:#eef4f9;border:2px solid #c5d6e4;display:flex;align-items:center;justify-content:center;font-size:1.35rem;font-weight:700;color:#0D3F66;transition:border-color .2s,box-shadow .2s,transform .2s,background .2s;z-index:1}
.dt-piece:not(:last-child):after{content:"";position:absolute;right:-7px;top:50%;width:12px;height:16px;transform:translateY(-50%);background:inherit;border:2px solid inherit;border-left:0;border-radius:0 8px 8px 0;z-index:2;clip-path:polygon(0 0,100% 20%,100% 80%,0 100%)}
.dt-piece.is-focus{border-color:#0f7c6b;box-shadow:0 0 0 3px #0f7c6b33;z-index:3}
.dt-piece.is-fill{background:#e6f7f3;border-color:#0f7c6b}
.dt-piece.is-err{border-color:#e11d48;background:#fff1f2;color:#be123c;animation:dtShake .35s ease}
.dt-piece.is-ok{border-color:#10b981;background:#ecfdf5;color:#047857}
.dt-piece.is-lock{opacity:.85}
@keyframes dtShake{0%,100%{transform:translateX(0)}25%{transform:translateX(-4px)}75%{transform:translateX(4px)}}
.dt-hidden{position:absolute;opacity:0;pointer-events:none;width:1px;height:1px}
.dt-msg{min-height:1.2em;font-size:.8rem;margin:4px 0 8px;color:#64748b}
.dt-msg.err{color:#e11d48}
.dt-msg.ok{color:#059669}
.dt-msg.check{color:#0f7c6b}
.dt-resend{font-size:.78rem;color:#64748b}
.dt-resend button{background:none;border:0;color:#0f7c6b;font-weight:600;cursor:pointer;text-decoration:underline}
.dt-success-icon{display:none;margin:8px auto;width:72px;height:40px;border-radius:12px;border:2px solid #10b981;background:#ecfdf5;align-items:center;justify-content:center;color:#10b981;font-size:1.4rem}
.dt-wrap.is-success .dt-success-icon{display:flex}
.dt-wrap.is-success .dt-row{display:none}
@media(max-width:400px){.dt-piece{width:40px;height:48px;font-size:1.2rem}}
`;
  function inject() {
    if (document.getElementById('dt-css')) return;
    const s = document.createElement('style');
    s.id = 'dt-css';
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  function mount(el, opts) {
    if (!el) return null;
    inject();
    opts = opts || {};
    const len = opts.length || 6;
    const onComplete = opts.onComplete || function () {};
    const onChange = opts.onChange || function () {};
    const title = opts.title || 'কোড লিখুন';
    const sub = opts.sub || 'ইমেইলে পাঠানো কোডটি দিন';

    el.innerHTML =
      '<div class="dt-wrap">' +
      '<p class="dt-title">' + title + '</p>' +
      '<p class="dt-sub">' + sub + '</p>' +
      '<div class="dt-row" role="group" aria-label="OTP"></div>' +
      '<div class="dt-success-icon">✓</div>' +
      '<p class="dt-msg"></p>' +
      '<input class="dt-hidden" type="text" inputmode="numeric" autocomplete="one-time-code" maxlength="' + len + '">' +
      '<p class="dt-resend"></p></div>';

    const wrap = el.querySelector('.dt-wrap');
    const row = el.querySelector('.dt-row');
    const msg = el.querySelector('.dt-msg');
    const hidden = el.querySelector('.dt-hidden');
    const pieces = [];
    for (let i = 0; i < len; i++) {
      const p = document.createElement('div');
      p.className = 'dt-piece';
      p.dataset.i = i;
      row.appendChild(p);
      pieces.push(p);
    }

    function value() {
      return pieces.map(p => p.textContent || '').join('');
    }
    function paint() {
      const v = value();
      pieces.forEach((p, i) => {
        p.classList.toggle('is-fill', !!p.textContent);
        p.classList.toggle('is-focus', i === Math.min(v.length, len - 1) && !wrap.classList.contains('is-success'));
      });
      onChange(v);
      if (v.length === len) onComplete(v);
    }
    function setValue(str) {
      const s = String(str || '').replace(/\D/g, '').slice(0, len);
      pieces.forEach((p, i) => { p.textContent = s[i] || ''; p.classList.remove('is-err', 'is-ok'); });
      paint();
    }
    function clear() {
      wrap.classList.remove('is-success');
      pieces.forEach(p => { p.textContent = ''; p.classList.remove('is-err', 'is-ok', 'is-lock'); });
      msg.textContent = '';
      msg.className = 'dt-msg';
      paint();
    }
    function setError(text) {
      pieces.forEach(p => { p.classList.add('is-err'); p.classList.remove('is-ok'); });
      msg.textContent = text || 'কোড মিলছে না';
      msg.className = 'dt-msg err';
      setTimeout(() => pieces.forEach(p => p.classList.remove('is-err')), 500);
    }
    function setChecking(text) {
      msg.textContent = text || 'যাচাই হচ্ছে…';
      msg.className = 'dt-msg check';
    }
    function setSuccess(text) {
      pieces.forEach(p => { p.classList.add('is-ok'); p.classList.remove('is-err'); });
      wrap.classList.add('is-success');
      msg.textContent = text || 'কোড সঠিক';
      msg.className = 'dt-msg ok';
    }

    // Click row focuses hidden input for mobile keyboard
    row.addEventListener('click', () => hidden.focus());
    hidden.addEventListener('input', () => {
      setValue(hidden.value);
      hidden.value = value();
    });
    hidden.addEventListener('keydown', e => {
      if (e.key === 'Backspace') {
        const v = value();
        if (v.length) {
          e.preventDefault();
          setValue(v.slice(0, -1));
          hidden.value = value();
        }
      }
    });
    // Per-piece keyboard via focus simulation
    row.addEventListener('keydown', e => {
      if (/^\d$/.test(e.key)) {
        e.preventDefault();
        const v = value();
        if (v.length < len) setValue(v + e.key);
      }
    });
    // make row focusable
    row.tabIndex = 0;

    paint();
    return {
      getValue: value,
      setValue: setValue,
      clear: clear,
      setError: setError,
      setSuccess: setSuccess,
      setChecking: setChecking,
      focus: () => { hidden.focus(); row.focus(); }
    };
  }

  global.DovetailOTP = { mount: mount };
})(typeof window !== 'undefined' ? window : this);
