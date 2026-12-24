/**
 * Makkah Computer — Basketball PDF Upload
 * BBallUpload.mount(el, { accept, multiple, title, onFiles })
 */
(function (global) {
  'use strict';

  const CSS = `
.bb-wrap{font-family:'Hind Siliguri',system-ui,sans-serif;--bb-navy:#0d3f66;--bb-teal:#0d9488;--bb-orange:#ea580c}
.bb-wrap *{box-sizing:border-box}
.bb-card{background:#f8fafc;border:1px solid #e2e8f0;border-radius:14px;padding:12px;overflow:hidden}
.bb-top{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px}
.bb-top h4{margin:0;font-size:.95rem;font-weight:700;color:var(--bb-navy)}
.bb-count{font-size:.72rem;color:#64748b;background:#e2e8f0;padding:2px 8px;border-radius:99px}
.bb-court{position:relative;height:min(240px,52vw);min-height:180px;background:linear-gradient(180deg,#f1f5f9,#e8eef5);border-radius:12px;border:1.5px dashed #cbd5e1;overflow:hidden;cursor:pointer;touch-action:none;-webkit-user-select:none;user-select:none}
.bb-court.over{border-color:var(--bb-teal);background:linear-gradient(180deg,#ecfdf5,#e0f2fe)}
.bb-court.busy{pointer-events:none}
.bb-label{position:absolute;left:50%;top:6px;transform:translateX(-50%);font-size:.68rem;font-weight:700;color:var(--bb-navy);z-index:3;pointer-events:none;white-space:nowrap}
.bb-hoop{position:absolute;left:50%;top:22px;transform:translateX(-50%);width:100px;height:80px;pointer-events:none;z-index:2}
.bb-board{position:absolute;left:50%;top:0;transform:translateX(-50%);width:80px;height:46px;background:#fff;border:2.5px solid var(--bb-navy);border-radius:5px}
.bb-rim{position:absolute;left:50%;top:42px;transform:translateX(-50%);width:50px;height:9px;border:3.5px solid var(--bb-orange);border-radius:50%;box-shadow:0 2px 0 #c2410c}
.bb-net{position:absolute;left:50%;top:50px;transform:translateX(-50%);width:44px;height:32px}
.bb-net path{fill:none;stroke:#94a3b8;stroke-width:1.1}
.bb-chip{position:absolute;width:48px;height:58px;left:16px;bottom:20px;z-index:6;cursor:grab;touch-action:none;filter:drop-shadow(0 3px 6px rgba(13,63,102,.28))}
.bb-chip.drag{cursor:grabbing;z-index:20}
.bb-chip svg{display:block;width:100%;height:100%;pointer-events:none}
.bb-chip .nm{position:absolute;left:50%;bottom:-15px;transform:translateX(-50%);font-size:.62rem;color:#475569;max-width:88px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;pointer-events:none}
.bb-dot{position:absolute;width:5px;height:5px;border-radius:50%;background:var(--bb-teal);pointer-events:none;z-index:4;opacity:.85}
.bb-hint{position:absolute;left:0;right:0;bottom:6px;text-align:center;font-size:.72rem;color:#64748b;pointer-events:none;z-index:1;padding:0 8px}
.bb-ok{position:absolute;inset:0;display:none;align-items:center;justify-content:center;flex-direction:column;gap:4px;background:rgba(236,253,245,.94);z-index:30;border-radius:12px}
.bb-ok.show{display:flex}
.bb-ok b{color:#059669;font-size:1.05rem}
.bb-ok span{color:#64748b;font-size:.8rem;max-width:90%;text-align:center;overflow:hidden;text-overflow:ellipsis}
.bb-actions{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px;justify-content:center}
.bb-actions button{font:600 .82rem 'Hind Siliguri',system-ui,sans-serif;padding:10px 16px;min-height:42px;border-radius:10px;border:1px solid #cbd5e1;background:#fff;color:var(--bb-navy);cursor:pointer;-webkit-tap-highlight-color:transparent}
.bb-actions button.pri{background:var(--bb-navy);color:#fff;border-color:var(--bb-navy)}
.bb-prog{display:none;margin-top:10px}
.bb-prog.on{display:block}
.bb-prog-row{display:flex;justify-content:space-between;font-size:.75rem;color:#475569;margin-bottom:3px}
.bb-bar{height:8px;background:#e2e8f0;border-radius:99px;overflow:hidden}
.bb-bar>i{display:block;height:100%;width:0;background:linear-gradient(90deg,var(--bb-teal),var(--bb-navy));border-radius:99px;transition:width .2s}
@media (max-width:480px){
  .bb-court{height:200px}
  .bb-actions button{flex:1 1 40%;min-width:120px}
}
`;

  function injectCSS() {
    if (document.getElementById('bball-css')) return;
    const s = document.createElement('style');
    s.id = 'bball-css';
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  function svgFile() {
    return '<svg viewBox="0 0 52 64" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
      '<path d="M8 4h26l12 12v44a4 4 0 01-4 4H8a4 4 0 01-4-4V8a4 4 0 014-4z" fill="#fff" stroke="#0d3f66" stroke-width="2"/>' +
      '<path d="M34 4v12h12" fill="none" stroke="#0d3f66" stroke-width="2"/>' +
      '<rect x="12" y="28" width="28" height="4" rx="1" fill="#0d9488"/>' +
      '<rect x="12" y="36" width="20" height="3" rx="1" fill="#94a3b8"/>' +
      '<circle cx="38" cy="50" r="8" fill="#ea580c"/>' +
      '<text x="38" y="53.5" text-anchor="middle" font-size="8" font-weight="700" fill="#fff">PDF</text></svg>';
  }

  function svgNet() {
    return '<svg class="bb-net" viewBox="0 0 48 36" xmlns="http://www.w3.org/2000/svg">' +
      '<path d="M4 0 L8 36 M16 0 L18 36 M24 0 L24 36 M32 0 L30 36 M44 0 L40 36"/>' +
      '<path d="M6 10 H42 M8 20 H40 M10 28 H38"/></svg>';
  }

  function isPdf(f, accept) {
    if (!f) return false;
    const a = (accept || '').toLowerCase();
    if (a.indexOf('image') >= 0 && a.indexOf('pdf') >= 0) return true;
    if (a.indexOf('pdf') < 0) return true;
    const n = (f.name || '').toLowerCase();
    return f.type === 'application/pdf' || n.endsWith('.pdf');
  }

  function mount(container, opts) {
    if (!container) return null;
    injectCSS();
    opts = opts || {};
    const accept = opts.accept || 'application/pdf,.pdf';
    const multiple = !!opts.multiple;
    const title = opts.title || 'PDF আপলোড';
    const onFiles = typeof opts.onFiles === 'function' ? opts.onFiles : function () {};

    container.innerHTML =
      '<div class="bb-wrap"><div class="bb-card">' +
      '<div class="bb-top"><h4></h4><span class="bb-count">০</span></div>' +
      '<div class="bb-court" tabindex="0" role="button" aria-label="PDF আপলোড">' +
      '<div class="bb-label">হুপে ছুড়ুন</div>' +
      '<div class="bb-hoop"><div class="bb-board"></div><div class="bb-rim"></div>' + svgNet() + '</div>' +
      '<div class="bb-chip">' + svgFile() + '<span class="nm">PDF</span></div>' +
      '<div class="bb-hint">টেনে আনুন বা বাটন চাপুন</div>' +
      '<div class="bb-ok"><b>✓ গোল!</b><span class="bb-ok-msg"></span></div>' +
      '</div>' +
      '<div class="bb-actions">' +
      '<button type="button" class="pri bb-browse">ফাইল বাছুন</button>' +
      '<button type="button" class="bb-reset">রিসেট</button>' +
      '</div>' +
      '<div class="bb-prog"><div class="bb-prog-row"><span class="bb-pt">আপলোড…</span><span class="bb-pp">0%</span></div>' +
      '<div class="bb-bar"><i></i></div></div>' +
      '<input type="file" accept="' + accept + '"' + (multiple ? ' multiple' : '') + ' hidden class="bb-inp">' +
      '</div></div>';

    const root = container.querySelector('.bb-wrap');
    root.querySelector('.bb-top h4').textContent = title;
    const court = root.querySelector('.bb-court');
    const chip = root.querySelector('.bb-chip');
    const nm = root.querySelector('.bb-chip .nm');
    const countEl = root.querySelector('.bb-count');
    const okBox = root.querySelector('.bb-ok');
    const okMsg = root.querySelector('.bb-ok-msg');
    const prog = root.querySelector('.bb-prog');
    const bar = root.querySelector('.bb-bar > i');
    const pt = root.querySelector('.bb-pt');
    const pp = root.querySelector('.bb-pp');
    const input = root.querySelector('.bb-inp');
    let uploaded = 0;
    let pending = null;
    let animating = false;

    function rimCenter() {
      const rim = court.querySelector('.bb-rim');
      const rr = rim.getBoundingClientRect();
      const cr = court.getBoundingClientRect();
      return {
        x: rr.left + rr.width / 2 - cr.left,
        y: rr.top + rr.height / 2 - cr.top
      };
    }

    function resetChip() {
      chip.style.transition = 'none';
      chip.style.left = '16px';
      chip.style.top = '';
      chip.style.bottom = '20px';
      chip.style.transform = '';
      chip.classList.remove('drag');
      void chip.offsetWidth;
    }

    function trail(cx, cy) {
      const cr = court.getBoundingClientRect();
      const d = document.createElement('div');
      d.className = 'bb-dot';
      d.style.left = (cx - cr.left - 2) + 'px';
      d.style.top = (cy - cr.top - 2) + 'px';
      court.appendChild(d);
      requestAnimationFrame(function () {
        d.style.transition = 'opacity .35s';
        d.style.opacity = '0';
      });
      setTimeout(function () { d.remove(); }, 400);
    }

    function runProgress(files, done) {
      prog.classList.add('on');
      pt.textContent = 'আপলোড…';
      var p = 0;
      var t = setInterval(function () {
        p += 10 + Math.random() * 20;
        if (p >= 100) {
          p = 100;
          clearInterval(t);
          pt.textContent = 'সম্পন্ন';
          setTimeout(function () {
            prog.classList.remove('on');
            bar.style.width = '0%';
            okBox.classList.remove('show');
            court.classList.remove('busy');
            animating = false;
            resetChip();
            nm.textContent = 'PDF';
            pending = null;
            if (done) done();
          }, 500);
        }
        bar.style.width = p + '%';
        pp.textContent = Math.floor(p) + '%';
      }, 70);
    }

    function celebrate(files) {
      if (!files || !files.length) return;
      animating = true;
      court.classList.add('busy');
      okMsg.textContent = files[0].name || 'OK';
      okBox.classList.add('show');
      uploaded += files.length;
      countEl.textContent = String(uploaded);
      try { onFiles(files); } catch (e) { console.error(e); }
      runProgress(files);
    }

    function shoot(files) {
      if (animating || !files || !files.length) return;
      animating = true;
      court.classList.add('busy');
      pending = files;
      nm.textContent = files[0].name || 'PDF';

      const cr = court.getBoundingClientRect();
      const startX = 16;
      const startY = cr.height - 78;
      const rim = rimCenter();
      const endX = rim.x - 24;
      const endY = rim.y - 28;

      chip.style.bottom = 'auto';
      chip.style.left = startX + 'px';
      chip.style.top = startY + 'px';
      chip.style.transition = 'none';
      void chip.offsetWidth;

      const duration = 550;
      const t0 = performance.now();
      function frame(now) {
        const t = Math.min(1, (now - t0) / duration);
        const ease = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
        const x = startX + (endX - startX) * ease;
        const arc = -Math.sin(t * Math.PI) * Math.min(70, cr.height * 0.28);
        const y = startY + (endY - startY) * ease + arc;
        chip.style.left = x + 'px';
        chip.style.top = y + 'px';
        if (t > 0.05 && t < 0.95 && Math.random() > 0.4) {
          trail(cr.left + x + 24, cr.top + y + 29);
        }
        if (t < 1) {
          requestAnimationFrame(frame);
        } else {
          celebrate(files);
        }
      }
      requestAnimationFrame(frame);
    }

    function takeFiles(list) {
      const arr = Array.prototype.slice.call(list || []).filter(function (f) {
        return isPdf(f, accept);
      });
      if (!arr.length) {
        nm.textContent = 'শুধু PDF';
        setTimeout(function () { nm.textContent = 'PDF'; }, 1000);
        return;
      }
      const use = multiple ? arr : [arr[0]];
      shoot(use);
    }

    root.querySelector('.bb-browse').addEventListener('click', function (e) {
      e.stopPropagation();
      input.click();
    });
    root.querySelector('.bb-reset').addEventListener('click', function (e) {
      e.stopPropagation();
      uploaded = 0;
      countEl.textContent = '০';
      pending = null;
      animating = false;
      okBox.classList.remove('show');
      prog.classList.remove('on');
      court.classList.remove('busy');
      input.value = '';
      resetChip();
      nm.textContent = 'PDF';
    });
    input.addEventListener('change', function () {
      if (input.files && input.files.length) takeFiles(input.files);
      input.value = '';
    });

    court.addEventListener('click', function (e) {
      if (animating) return;
      if (e.target.closest('.bb-chip')) return;
      input.click();
    });

    ['dragenter', 'dragover'].forEach(function (ev) {
      court.addEventListener(ev, function (e) {
        e.preventDefault();
        e.stopPropagation();
        court.classList.add('over');
      });
    });
    ['dragleave', 'drop'].forEach(function (ev) {
      court.addEventListener(ev, function (e) {
        e.preventDefault();
        e.stopPropagation();
        court.classList.remove('over');
      });
    });
    court.addEventListener('drop', function (e) {
      if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length) {
        takeFiles(e.dataTransfer.files);
      }
    });

    var dragging = false, ox = 0, oy = 0, sl = 0, st = 0;
    function ptrDown(e) {
      if (animating) return;
      dragging = true;
      chip.classList.add('drag');
      const fr = chip.getBoundingClientRect();
      const cr = court.getBoundingClientRect();
      ox = e.clientX;
      oy = e.clientY;
      sl = fr.left - cr.left;
      st = fr.top - cr.top;
      chip.style.bottom = 'auto';
      chip.style.left = sl + 'px';
      chip.style.top = st + 'px';
      try { chip.setPointerCapture(e.pointerId); } catch (err) {}
      e.preventDefault();
      e.stopPropagation();
    }
    function ptrMove(e) {
      if (!dragging) return;
      const cr = court.getBoundingClientRect();
      var nx = sl + (e.clientX - ox);
      var ny = st + (e.clientY - oy);
      nx = Math.max(-8, Math.min(cr.width - 36, nx));
      ny = Math.max(-8, Math.min(cr.height - 36, ny));
      chip.style.left = nx + 'px';
      chip.style.top = ny + 'px';
      trail(e.clientX, e.clientY);
    }
    function ptrUp(e) {
      if (!dragging) return;
      dragging = false;
      chip.classList.remove('drag');
      const rim = rimCenter();
      const cr = court.getBoundingClientRect();
      const cx = e.clientX - cr.left;
      const cy = e.clientY - cr.top;
      const near = Math.hypot(cx - rim.x, cy - rim.y) < 42;
      if (near) {
        if (pending && pending.length) {
          celebrate(pending);
        } else {
          resetChip();
          input.click();
        }
      } else {
        chip.style.transition = 'left .3s ease, top .3s ease';
        resetChip();
        setTimeout(function () { chip.style.transition = 'none'; }, 320);
      }
    }
    chip.addEventListener('pointerdown', ptrDown);
    chip.addEventListener('pointermove', ptrMove);
    chip.addEventListener('pointerup', ptrUp);
    chip.addEventListener('pointercancel', ptrUp);

    return {
      setProgress: function (p, text) {
        prog.classList.add('on');
        bar.style.width = Math.max(0, Math.min(100, p)) + '%';
        pp.textContent = Math.floor(p) + '%';
        if (text) pt.textContent = text;
      },
      reset: function () { root.querySelector('.bb-reset').click(); }
    };
  }

  global.BBallUpload = { mount: mount, injectCSS: injectCSS };
})(typeof window !== 'undefined' ? window : this);
