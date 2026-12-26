/**
 * Makkah Computer — Welcome: cartoon runs left → right
 * Welcome.show({ name })
 */
(function (global) {
  'use strict';
  const CSS = `
.wc-ov{position:fixed;inset:0;z-index:10001;background:radial-gradient(ellipse at 50% 40%,#0d3f66e6,#01060df5);overflow:hidden;font-family:'Hind Siliguri',system-ui,sans-serif}
.wc-track{position:absolute;left:0;right:0;top:42%;height:140px;pointer-events:none}
.wc-runner{position:absolute;left:-140px;top:0;width:120px;height:120px;animation:wcRun 2.4s cubic-bezier(.4,.0,.2,1) forwards}
@keyframes wcRun{0%{left:-140px;transform:scaleX(1)}55%{left:calc(50% - 60px);transform:scaleX(1)}70%{left:calc(50% - 60px);transform:scaleX(1)}100%{left:calc(100% + 20px);transform:scaleX(1)}}
.wc-card{position:absolute;left:50%;top:58%;transform:translate(-50%,0);text-align:center;color:#eaf6ff;opacity:0;animation:wcPop .55s .9s forwards;max-width:90vw}
@keyframes wcPop{from{opacity:0;transform:translate(-50%,12px)}to{opacity:1;transform:translate(-50%,0)}}
.wc-bubble{display:inline-block;background:#fff;color:#0D3F66;font-weight:800;font-size:1.15rem;padding:12px 22px;border-radius:18px;box-shadow:0 10px 28px #0005;margin-bottom:10px}
.wc-name{font-size:1.2rem;font-weight:700;color:#f1d68a;margin:0 0 4px}
.wc-sub{font-size:.9rem;color:#9db4c9;margin:0 0 16px}
.wc-btn{font:600 .95rem 'Hind Siliguri',system-ui,sans-serif;padding:11px 28px;border:0;border-radius:99px;background:linear-gradient(135deg,#b98f2f,#f1d68a);color:#072640;cursor:pointer;box-shadow:0 4px 16px #b98f2f55}
.wc-leg{transform-origin:top center;animation:wcLeg .28s infinite alternate}
.wc-leg.r{animation-delay:.14s}
@keyframes wcLeg{from{transform:rotate(-28deg)}to{transform:rotate(28deg)}}
.wc-arm{transform-origin:top center;animation:wcArm .28s infinite alternate}
.wc-arm.r{animation-delay:.14s}
@keyframes wcArm{from{transform:rotate(22deg)}to{transform:rotate(-22deg)}}
@media(prefers-reduced-motion:reduce){.wc-runner{animation:none;left:calc(50% - 60px)}.wc-leg,.wc-arm{animation:none}.wc-card{animation:none;opacity:1}}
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
      '<div class="wc-track"><div class="wc-runner">' +
      '<svg viewBox="0 0 120 120" width="120" height="120" aria-hidden="true">' +
      '<ellipse cx="60" cy="112" rx="26" ry="5" fill="#0003"/>' +
      '<circle cx="60" cy="36" r="20" fill="#F5D0A9"/>' +
      '<ellipse cx="60" cy="22" rx="20" ry="10" fill="#1a1a1a"/>' +
      '<circle cx="52" cy="36" r="3.2" fill="#101820"/><circle cx="68" cy="36" r="3.2" fill="#101820"/>' +
      '<path d="M52 44 Q60 49 68 44" fill="none" stroke="#c47a6a" stroke-width="2" stroke-linecap="round"/>' +
      '<rect x="42" y="54" width="36" height="28" rx="10" fill="#0f7c6b"/>' +
      '<g class="wc-arm"><rect x="28" y="56" width="12" height="22" rx="6" fill="#F5D0A9"/></g>' +
      '<g class="wc-arm r"><rect x="80" y="56" width="12" height="22" rx="6" fill="#F5D0A9"/></g>' +
      '<g class="wc-leg"><rect x="46" y="80" width="11" height="26" rx="5" fill="#0D3F66"/></g>' +
      '<g class="wc-leg r"><rect x="63" y="80" width="11" height="26" rx="5" fill="#0D3F66"/></g>' +
      '</svg></div></div>' +
      '<div class="wc-card">' +
      '<div class="wc-bubble">ওয়েলকাম! 👋</div>' +
      (name ? '<p class="wc-name">' + String(name).replace(/</g, '') + '</p>' : '') +
      '<p class="wc-sub">মক্কা কম্পিউটার এন্ড ট্রেনিং সেন্টার</p>' +
      '<button type="button" class="wc-btn">চলুন শুরু করি</button></div>';
    document.body.appendChild(ov);
    const btn = ov.querySelector('.wc-btn');
    function close() {
      ov.style.opacity = '0';
      ov.style.transition = 'opacity .35s';
      setTimeout(function () { ov.remove(); }, 350);
    }
    btn.onclick = close;
    setTimeout(close, opts.ms || 4200);
  }

  global.Welcome = { show: show };
})(typeof window !== 'undefined' ? window : this);
