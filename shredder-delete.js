/**
 * Makkah Computer — Shredder Delete confirm
 * ShredderDelete.confirm({ name, onConfirm })
 */
(function (global) {
  'use strict';
  const CSS = `
.sd-overlay{position:fixed;inset:0;z-index:10000;background:rgba(9,11,18,.72);display:flex;align-items:center;justify-content:center;padding:16px;font-family:'Hind Siliguri',system-ui,sans-serif}
.sd-box{width:min(400px,96vw);background:#111521;border:1px solid #293248;border-radius:16px;padding:18px;box-shadow:0 24px 60px #000a;color:#e9eefc}
.sd-box h3{margin:0 0 6px;font-size:1.15rem;text-align:center;letter-spacing:-.3px}
.sd-box h3 span{color:#6493ff}
.sd-sub{text-align:center;color:#8490a8;font-size:.8rem;margin:0 0 14px}
.sd-stage{height:220px;background:linear-gradient(145deg,#f3f6fc,#dfe6f2);border-radius:12px;position:relative;overflow:hidden}
.sd-file{position:absolute;top:28px;left:50%;transform:translateX(-50%);width:100px;height:74px;background:#fff;border:1px solid #c8d2e2;border-radius:7px;box-shadow:0 8px 18px #24385a22;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;z-index:2;opacity:0}
.sd-file small{font-size:10px;color:#52617b;max-width:88px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.sd-file.show{animation:sdDrop 1.35s cubic-bezier(.55,.05,.8,.35) forwards}
@keyframes sdDrop{0%{transform:translateX(-50%) translateY(-6px);opacity:0}12%{opacity:1}55%{transform:translateX(-50%) translateY(95px);opacity:1}75%{transform:translateX(-50%) translateY(130px) scaleY(.65);opacity:1}100%{transform:translateX(-50%) translateY(175px) scaleY(.05);opacity:0}}
.sd-shred{position:absolute;top:108px;left:50%;transform:translateX(-50%);width:min(240px,88%);height:48px;border-radius:10px;background:linear-gradient(180deg,#397dff,#1550d5);box-shadow:0 8px 16px #1754c955;display:flex;align-items:center;justify-content:center;color:#fff;font-weight:700;z-index:3;border:1px solid #6ea0ff;font-size:.9rem}
.sd-shred:after{content:'';position:absolute;bottom:-8px;left:12%;right:12%;height:10px;background:repeating-linear-gradient(90deg,#263b5d 0 3px,transparent 3px 8px)}
.sd-paper{position:absolute;top:160px;left:50%;width:160px;height:70px;transform:translateX(-50%);display:flex;justify-content:center;gap:4px;opacity:0;z-index:1;pointer-events:none}
.sd-paper i{width:6px;height:44px;background:linear-gradient(90deg,#fff,#cbd6e7);border:1px solid #b5c3d8;transform:translateY(-6px) rotate(var(--r))}
.sd-paper.active{opacity:1}
.sd-paper.active i{animation:sdShred .9s ease-in forwards;animation-delay:calc(var(--i)*40ms)}
@keyframes sdShred{0%{transform:translateY(-8px) rotate(var(--r));opacity:1}55%{transform:translateY(30px) rotate(calc(var(--r)*2));opacity:1}100%{transform:translateY(80px) rotate(70deg) scale(.45);opacity:0}}
.sd-status{position:absolute;bottom:10px;left:0;right:0;text-align:center;font-size:.75rem;color:#52617b}
.sd-btns{display:flex;gap:8px;margin-top:14px;justify-content:center;flex-wrap:wrap}
.sd-btns button{font:600 .85rem 'Hind Siliguri',system-ui,sans-serif;padding:10px 16px;min-height:42px;border-radius:9px;border:1px solid #34415a;cursor:pointer;-webkit-tap-highlight-color:transparent}
.sd-cancel{background:#202a3d;color:#dbe5fa}
.sd-go{background:linear-gradient(180deg,#397dff,#1550d5);color:#fff;border-color:#6ea0ff}
.sd-go:disabled{opacity:.7;cursor:wait}
`;
  function inject() {
    if (document.getElementById('sd-css')) return;
    const s = document.createElement('style');
    s.id = 'sd-css';
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  function confirm(opts) {
    opts = opts || {};
    inject();
    const name = opts.name || 'ফাইল';
    return new Promise(function (resolve) {
      const ov = document.createElement('div');
      ov.className = 'sd-overlay';
      ov.innerHTML =
        '<div class="sd-box" role="dialog" aria-modal="true">' +
        '<h3>Shredder <span>Delete</span></h3>' +
        '<p class="sd-sub">মুছে ফেলতে নিশ্চিত করুন</p>' +
        '<div class="sd-stage">' +
        '<div class="sd-file" id="sdFile"><svg width="28" height="32" viewBox="0 0 32 38" fill="none"><path d="M5 1.5h14l8 8V35H5z" fill="#eaf1ff" stroke="#7894c2"/><path d="M19 2v8h8" stroke="#7894c2"/></svg><small></small></div>' +
        '<div class="sd-shred">শ্রেডার</div>' +
        '<div class="sd-paper" id="sdPaper"></div>' +
        '<div class="sd-status" id="sdStatus">প্রস্তুত</div></div>' +
        '<div class="sd-btns"><button type="button" class="sd-cancel">বাতিল</button>' +
        '<button type="button" class="sd-go">মুছুন</button></div></div>';
      document.body.appendChild(ov);
      const paper = ov.querySelector('#sdPaper');
      for (let i = 0; i < 16; i++) {
        const s = document.createElement('i');
        s.style.setProperty('--i', i);
        s.style.setProperty('--r', ((i % 5) - 2) * 5 + 'deg');
        paper.appendChild(s);
      }
      ov.querySelector('#sdFile small').textContent = name;
      const go = ov.querySelector('.sd-go');
      const cancel = ov.querySelector('.sd-cancel');
      const fileCard = ov.querySelector('#sdFile');
      const status = ov.querySelector('#sdStatus');

      function close(ok) {
        ov.remove();
        resolve(!!ok);
      }
      cancel.onclick = function () { close(false); };
      ov.addEventListener('click', function (e) { if (e.target === ov) close(false); });
      go.onclick = function () {
        go.disabled = true;
        status.textContent = 'মুছে ফেলা হচ্ছে…';
        fileCard.classList.remove('show');
        paper.classList.remove('active');
        void fileCard.offsetWidth;
        fileCard.classList.add('show');
        paper.classList.add('active');
        setTimeout(function () {
          if (typeof opts.onConfirm === 'function') {
            try { opts.onConfirm(); } catch (e) { console.error(e); }
          }
          close(true);
        }, 1600);
      };
    });
  }

  global.ShredderDelete = { confirm: confirm };
})(typeof window !== 'undefined' ? window : this);
