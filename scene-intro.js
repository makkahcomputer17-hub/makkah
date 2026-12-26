/**
 * Hero scene: cartoon walks → sits at desk → turns on PC → logo on screen
 * SceneIntro.play(container)
 */
(function (global) {
  'use strict';
  const CSS = `
.sc-root{position:relative;width:100%;max-width:520px;margin:0 auto 8px;height:min(280px,58vw);user-select:none}
.sc-stage{position:absolute;inset:0;overflow:hidden}
.sc-floor{position:absolute;left:0;right:0;bottom:0;height:28%;background:linear-gradient(180deg,#1a3a55,#0d2840);border-top:2px solid #f1d68a44}
.sc-desk{position:absolute;left:8%;bottom:18%;width:42%;height:38%}
.sc-desk-top{position:absolute;left:0;right:0;top:0;height:14%;background:linear-gradient(180deg,#c4a574,#8b6914);border-radius:4px 4px 2px 2px;box-shadow:0 4px 12px #0006;z-index:2}
.sc-desk-leg{position:absolute;bottom:0;width:8%;height:86%;background:#5c4010;border-radius:2px}
.sc-desk-leg.l{left:8%}.sc-desk-leg.r{right:8%}
.sc-pc{position:absolute;left:18%;bottom:52%;width:48%;z-index:3}
.sc-monitor{width:100%;aspect-ratio:5/4;background:#1e293b;border:3px solid #334155;border-radius:6px 6px 2px 2px;position:relative;overflow:hidden;box-shadow:0 0 0 1px #f1d68a33}
.sc-screen{position:absolute;inset:6%;background:#0a1628;border-radius:3px;display:flex;align-items:center;justify-content:center;overflow:hidden}
.sc-screen img{width:78%;opacity:0;transform:scale(.7);transition:opacity .6s,transform .6s}
.sc-screen.on{background:radial-gradient(circle at 50% 40%,#1a4a6e,#0a1628)}
.sc-screen.on img{opacity:1;transform:scale(1)}
.sc-stand{width:18%;height:10px;margin:0 auto;background:#475569;border-radius:0 0 3px 3px}
.sc-base{width:40%;height:6px;margin:2px auto 0;background:#64748b;border-radius:3px}
.sc-chair{position:absolute;left:52%;bottom:14%;width:22%;height:42%;z-index:1}
.sc-chair-seat{position:absolute;bottom:28%;left:5%;right:5%;height:18%;background:#0f7c6b;border-radius:6px 6px 2px 2px;box-shadow:0 3px 8px #0005}
.sc-chair-back{position:absolute;bottom:42%;left:8%;right:8%;height:52%;background:linear-gradient(180deg,#14b8a6,#0f7c6b);border-radius:8px 8px 2px 2px}
.sc-chair-leg{position:absolute;bottom:0;width:12%;height:30%;background:#0d5c52;border-radius:2px}
.sc-chair-leg.l{left:18%}.sc-chair-leg.r{right:18%}
.sc-char{position:absolute;bottom:12%;left:-20%;width:20%;z-index:4;transform-origin:bottom center}
.sc-char svg{width:100%;height:auto;display:block;overflow:visible}
.sc-char.walk{animation:scWalk 2.2s cubic-bezier(.4,.0,.2,1) forwards}
.sc-char.sit{animation:scSit .55s ease forwards}
@keyframes scWalk{0%{left:-22%}100%{left:54%}}
@keyframes scSit{0%{transform:translateY(0) scale(1)}100%{transform:translateY(8%) scale(.92)}}
.sc-leg{transform-origin:top center}
.sc-char.walk .sc-leg.l{animation:scLeg .28s infinite alternate}
.sc-char.walk .sc-leg.r{animation:scLeg .28s infinite alternate-reverse}
@keyframes scLeg{from{transform:rotate(-26deg)}to{transform:rotate(26deg)}}
.sc-arm{transform-origin:top center}
.sc-char.walk .sc-arm.l{animation:scArm .28s infinite alternate-reverse}
.sc-char.walk .sc-arm.r{animation:scArm .28s infinite alternate}
@keyframes scArm{from{transform:rotate(18deg)}to{transform:rotate(-18deg)}}
.sc-char.sit .sc-leg,.sc-char.sit .sc-arm{animation:none}
.sc-glow{position:absolute;inset:0;pointer-events:none;opacity:0;background:radial-gradient(circle at 30% 45%,#f1d68a33,transparent 50%);transition:opacity .8s}
.sc-glow.on{opacity:1}
@media(prefers-reduced-motion:reduce){
  .sc-char{left:54%;animation:none!important}
  .sc-leg,.sc-arm{animation:none!important}
  .sc-screen img{opacity:1;transform:none}
}
`;
  function inject() {
    if (document.getElementById('sc-css')) return;
    const s = document.createElement('style');
    s.id = 'sc-css';
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  function play(container, opts) {
    if (!container) return;
    inject();
    opts = opts || {};
    const logo = opts.logo || 'logo.png';
    container.innerHTML =
      '<div class="sc-root" aria-hidden="true">' +
      '<div class="sc-stage">' +
      '<div class="sc-floor"></div>' +
      '<div class="sc-glow" id="scGlow"></div>' +
      '<div class="sc-desk">' +
      '<div class="sc-desk-leg l"></div><div class="sc-desk-leg r"></div>' +
      '<div class="sc-desk-top"></div>' +
      '<div class="sc-pc"><div class="sc-monitor"><div class="sc-screen" id="scScreen">' +
      '<img src="' + logo + '" alt="">' +
      '</div></div><div class="sc-stand"></div><div class="sc-base"></div></div>' +
      '</div>' +
      '<div class="sc-chair"><div class="sc-chair-back"></div><div class="sc-chair-seat"></div>' +
      '<div class="sc-chair-leg l"></div><div class="sc-chair-leg r"></div></div>' +
      '<div class="sc-char" id="scChar">' +
      '<svg viewBox="0 0 120 120">' +
      '<circle cx="60" cy="32" r="18" fill="#F5D0A9"/>' +
      '<ellipse cx="60" cy="20" rx="18" ry="9" fill="#1a1a1a"/>' +
      '<circle cx="53" cy="32" r="3" fill="#101820"/><circle cx="67" cy="32" r="3" fill="#101820"/>' +
      '<path d="M53 40 Q60 45 67 40" fill="none" stroke="#c47a6a" stroke-width="2" stroke-linecap="round"/>' +
      '<rect x="42" y="50" width="36" height="26" rx="9" fill="#0f7c6b"/>' +
      '<g class="sc-arm l"><rect x="28" y="52" width="12" height="20" rx="5" fill="#F5D0A9"/></g>' +
      '<g class="sc-arm r"><rect x="80" y="52" width="12" height="20" rx="5" fill="#F5D0A9"/></g>' +
      '<g class="sc-leg l"><rect x="46" y="74" width="11" height="24" rx="5" fill="#0D3F66"/></g>' +
      '<g class="sc-leg r"><rect x="63" y="74" width="11" height="24" rx="5" fill="#0D3F66"/></g>' +
      '</svg></div></div></div>';

    const char = container.querySelector('#scChar');
    const screen = container.querySelector('#scScreen');
    const glow = container.querySelector('#scGlow');
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) {
      screen.classList.add('on');
      glow.classList.add('on');
      return;
    }
    requestAnimationFrame(function () {
      char.classList.add('walk');
    });
    setTimeout(function () {
      char.classList.remove('walk');
      char.classList.add('sit');
    }, 2200);
    setTimeout(function () {
      screen.classList.add('on');
      glow.classList.add('on');
    }, 2900);
  }

  global.SceneIntro = { play: play };
})(typeof window !== 'undefined' ? window : this);
