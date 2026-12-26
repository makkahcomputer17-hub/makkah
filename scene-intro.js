/**
 * Hero scene: cartoon walks → sits → PC on → logo
 * SceneIntro.play(container, { logo })
 */
(function (global) {
  'use strict';

  var CSS = [
    '.sc-root{position:relative;width:100%;max-width:560px;margin:0 auto 12px;height:min(300px,62vw);user-select:none;overflow:hidden;border-radius:18px;background:linear-gradient(180deg,#0a2740 0%,#0d3f66 55%,#0a2238 100%);box-shadow:0 12px 40px #0005,inset 0 0 0 1px #f1d68a33}',
    '.sc-stage{position:absolute;inset:0}',
    '.sc-floor{position:absolute;left:0;right:0;bottom:0;height:30%;background:linear-gradient(180deg,#1a3a55,#0a1e30);border-top:2px solid #f1d68a55}',
    '.sc-desk{position:absolute;left:6%;bottom:16%;width:44%;height:40%;z-index:2}',
    '.sc-desk-top{position:absolute;left:0;right:0;top:0;height:16%;background:linear-gradient(180deg,#d4b896,#8b6914);border-radius:5px;box-shadow:0 4px 14px #0007;z-index:2}',
    '.sc-desk-leg{position:absolute;bottom:0;width:9%;height:84%;background:#5c4010;border-radius:2px}',
    '.sc-desk-leg.l{left:10%}.sc-desk-leg.r{right:10%}',
    '.sc-pc{position:absolute;left:16%;bottom:50%;width:52%;z-index:3}',
    '.sc-monitor{width:100%;aspect-ratio:5/4;background:#1e293b;border:3px solid #475569;border-radius:8px 8px 3px 3px;position:relative;overflow:hidden;box-shadow:0 0 20px #0006}',
    '.sc-screen{position:absolute;inset:7%;background:#050d18;border-radius:4px;display:flex;align-items:center;justify-content:center;overflow:hidden}',
    '.sc-screen img{width:82%;max-height:90%;object-fit:contain;opacity:0;transform:scale(.55);transition:opacity .7s ease,transform .7s cubic-bezier(.2,.8,.2,1)}',
    '.sc-screen.on{background:radial-gradient(circle at 50% 40%,#1a5a8a,#050d18 70%)}',
    '.sc-screen.on img{opacity:1;transform:scale(1)}',
    '.sc-stand{width:20%;height:9px;margin:0 auto;background:#64748b;border-radius:0 0 3px 3px}',
    '.sc-base{width:42%;height:7px;margin:3px auto 0;background:#94a3b8;border-radius:4px}',
    '.sc-chair{position:absolute;left:54%;bottom:12%;width:24%;height:44%;z-index:1}',
    '.sc-chair-seat{position:absolute;bottom:26%;left:6%;right:6%;height:16%;background:#0f7c6b;border-radius:8px 8px 3px 3px;box-shadow:0 3px 10px #0005}',
    '.sc-chair-back{position:absolute;bottom:40%;left:8%;right:8%;height:54%;background:linear-gradient(180deg,#14b8a6,#0d6b5c);border-radius:10px 10px 2px 2px}',
    '.sc-chair-leg{position:absolute;bottom:0;width:12%;height:28%;background:#0d5c52;border-radius:2px}',
    '.sc-chair-leg.l{left:20%}.sc-chair-leg.r{right:20%}',
    '.sc-char{position:absolute;bottom:10%;left:-25%;width:22%;z-index:5;transform-origin:50% 100%;will-change:left,transform}',
    '.sc-char svg{width:100%;height:auto;display:block;overflow:visible;filter:drop-shadow(0 4px 6px #0005)}',
    '.sc-char.walk{animation:scWalk 2.3s cubic-bezier(.45,.05,.25,1) forwards}',
    '.sc-char.sit{animation:scSit .5s ease forwards}',
    '@keyframes scWalk{0%{left:-28%;transform:translateY(0)}40%{transform:translateY(-4px)}100%{left:56%;transform:translateY(0)}}',
    '@keyframes scSit{0%{transform:translateY(0) scale(1)}100%{transform:translateY(10%) scale(.9)}}',
    '.sc-leg{transform-origin:top center}',
    '.sc-char.walk .sc-leg.l{animation:scLeg .26s ease-in-out infinite alternate}',
    '.sc-char.walk .sc-leg.r{animation:scLeg .26s ease-in-out infinite alternate-reverse}',
    '@keyframes scLeg{from{transform:rotate(-28deg)}to{transform:rotate(28deg)}}',
    '.sc-arm{transform-origin:top center}',
    '.sc-char.walk .sc-arm.l{animation:scArm .26s ease-in-out infinite alternate-reverse}',
    '.sc-char.walk .sc-arm.r{animation:scArm .26s ease-in-out infinite alternate}',
    '@keyframes scArm{from{transform:rotate(20deg)}to{transform:rotate(-20deg)}}',
    '.sc-char.sit .sc-leg,.sc-char.sit .sc-arm{animation:none!important}',
    '.sc-glow{position:absolute;inset:0;pointer-events:none;opacity:0;background:radial-gradient(circle at 28% 42%,#f1d68a44,transparent 48%);transition:opacity .9s}',
    '.sc-glow.on{opacity:1}',
    '@media(prefers-reduced-motion:reduce){.sc-char{left:56%;animation:none!important}.sc-leg,.sc-arm{animation:none!important}.sc-screen img{opacity:1;transform:none}}'
  ].join('\n');

  function injectCss() {
    if (document.getElementById('sc-css')) return;
    var s = document.createElement('style');
    s.id = 'sc-css';
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  function play(container, opts) {
    if (!container) return;
    injectCss();
    opts = opts || {};
    var logo = opts.logo || 'logo.png';
    container.innerHTML =
      '<div class="sc-root" role="img" aria-label="অ্যানিমেশন">' +
      '<div class="sc-stage">' +
      '<div class="sc-floor"></div>' +
      '<div class="sc-glow" id="scGlow"></div>' +
      '<div class="sc-desk">' +
      '<div class="sc-desk-leg l"></div><div class="sc-desk-leg r"></div>' +
      '<div class="sc-desk-top"></div>' +
      '<div class="sc-pc"><div class="sc-monitor"><div class="sc-screen" id="scScreen">' +
      '<img src="' + logo + '" alt="লোগো" onerror="this.style.display=\'none\'">' +
      '</div></div><div class="sc-stand"></div><div class="sc-base"></div></div>' +
      '</div>' +
      '<div class="sc-chair"><div class="sc-chair-back"></div><div class="sc-chair-seat"></div>' +
      '<div class="sc-chair-leg l"></div><div class="sc-chair-leg r"></div></div>' +
      '<div class="sc-char" id="scChar">' +
      '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">' +
      '<circle cx="60" cy="32" r="18" fill="#F5D0A9"/>' +
      '<ellipse cx="60" cy="20" rx="18" ry="10" fill="#1a1a1a"/>' +
      '<circle cx="53" cy="32" r="3.2" fill="#101820"/><circle cx="67" cy="32" r="3.2" fill="#101820"/>' +
      '<path d="M53 41 Q60 46 67 41" fill="none" stroke="#c47a6a" stroke-width="2.2" stroke-linecap="round"/>' +
      '<rect x="42" y="50" width="36" height="26" rx="10" fill="#0f7c6b"/>' +
      '<g class="sc-arm l"><rect x="26" y="52" width="14" height="22" rx="6" fill="#F5D0A9"/></g>' +
      '<g class="sc-arm r"><rect x="80" y="52" width="14" height="22" rx="6" fill="#F5D0A9"/></g>' +
      '<g class="sc-leg l"><rect x="46" y="74" width="12" height="26" rx="6" fill="#0D3F66"/></g>' +
      '<g class="sc-leg r"><rect x="62" y="74" width="12" height="26" rx="6" fill="#0D3F66"/></g>' +
      '</svg></div></div></div>';

    var char = container.querySelector('#scChar');
    var screen = container.querySelector('#scScreen');
    var glow = container.querySelector('#scGlow');
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reduce) {
      char.style.left = '56%';
      screen.classList.add('on');
      glow.classList.add('on');
      return;
    }

    // force reflow then walk
    void char.offsetWidth;
    char.classList.add('walk');

    setTimeout(function () {
      char.classList.remove('walk');
      char.classList.add('sit');
      char.style.left = '56%';
    }, 2300);

    setTimeout(function () {
      screen.classList.add('on');
      glow.classList.add('on');
    }, 3000);
  }

  global.SceneIntro = { play: play };
})(typeof window !== 'undefined' ? window : this);
