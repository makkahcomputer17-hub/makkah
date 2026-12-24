/**
 * Makkah Computer — Premium welcome with login doll
 * Welcome.show({ name })
 */
(function (global) {
  'use strict';
  const CSS = `
.wc-ov{position:fixed;inset:0;z-index:10001;background:radial-gradient(ellipse at 50% 30%,#0d3f66cc,#01060df2);display:flex;align-items:center;justify-content:center;padding:20px;font-family:'Hind Siliguri',system-ui,sans-serif;animation:wcFade .45s ease}
@keyframes wcFade{from{opacity:0}to{opacity:1}}
.wc-card{text-align:center;color:#eaf6ff;max-width:340px}
.wc-doll{width:120px;height:108px;margin:0 auto 12px;animation:wcUp .85s cubic-bezier(.34,1.56,.64,1) both}
@keyframes wcUp{from{transform:translateY(28px) scale(.85);opacity:0}to{transform:none;opacity:1}}
.wc-bubble{display:inline-block;background:#fff;color:#0D3F66;font-weight:700;font-size:1.05rem;padding:10px 18px;border-radius:16px;margin-bottom:14px;box-shadow:0 8px 24px #0005;animation:wcPop .5s .35s both}
@keyframes wcPop{from{transform:scale(.7);opacity:0}to{transform:scale(1);opacity:1}}
.wc-bubble:after{content:"";display:block;margin:6px auto 0;width:0;height:0;border:7px solid transparent;border-top-color:#fff;border-bottom:0}
.wc-name{font-size:1.25rem;font-weight:700;color:#f1d68a;margin:0 0 6px}
.wc-sub{font-size:.9rem;color:#9db4c9;margin:0 0 18px}
.wc-btn{font:600 .95rem 'Hind Siliguri',system-ui,sans-serif;padding:11px 28px;border:0;border-radius:99px;background:linear-gradient(135deg,#b98f2f,#f1d68a);color:#072640;cursor:pointer;box-shadow:0 4px 16px #b98f2f55}
.wc-btn:hover{filter:brightness(1.06)}
@media(prefers-reduced-motion:reduce){.wc-doll,.wc-bubble{animation:none}}
`;
  function inject() {
    if (document.getElementById('wc-css')) return;
    const s = document.createElement('style');
    s.id = 'wc-css';
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  function show(opts) {
    opts = opts || {};
    inject();
    const name = opts.name || '';
    const ov = document.createElement('div');
    ov.className = 'wc-ov';
    ov.innerHTML =
      '<div class="wc-card">' +
      '<svg class="wc-doll" viewBox="0 0 120 108" aria-hidden="true">' +
      '<ellipse cx="60" cy="98" rx="28" ry="6" fill="#0003"/>' +
      '<circle cx="60" cy="52" r="36" fill="#F5D0A9"/>' +
      '<ellipse cx="60" cy="28" rx="34" ry="18" fill="#1a1a1a"/>' +
      '<circle cx="42" cy="50" r="7" fill="#fff"/><circle cx="78" cy="50" r="7" fill="#fff"/>' +
      '<circle cx="42" cy="51" r="3.5" fill="#101820"/><circle cx="78" cy="51" r="3.5" fill="#101820"/>' +
      '<path d="M48 66 Q60 74 72 66" fill="none" stroke="#c47a6a" stroke-width="2.5" stroke-linecap="round"/>' +
      '</svg>' +
      '<div class="wc-bubble">ওয়েলকাম! 👋</div>' +
      (name ? '<p class="wc-name">' + String(name).replace(/</g, '') + '</p>' : '') +
      '<p class="wc-sub">মক্কা কম্পিউটার এন্ড ট্রেনিং সেন্টার</p>' +
      '<button type="button" class="wc-btn">চলুন শুরু করি</button></div>';
    document.body.appendChild(ov);
    const btn = ov.querySelector('.wc-btn');
    function close() {
      ov.style.opacity = '0';
      ov.style.transition = 'opacity .3s';
      setTimeout(function () { ov.remove(); }, 300);
    }
    btn.onclick = close;
    setTimeout(close, opts.ms || 4200);
  }

  global.Welcome = { show: show };
})(typeof window !== 'undefined' ? window : this);
