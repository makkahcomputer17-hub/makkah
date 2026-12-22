/**
 * Makkah Computer — Basketball Drag & Drop PDF Upload
 * Usage:
 *   BBallUpload.mount(containerEl, {
 *     accept: 'application/pdf,.pdf',
 *     multiple: false,
 *     title: 'PDF আপলোড',
 *     hint: 'ফাইল টেনে হুপে ছুড়ুন',
 *     onFiles: (files) => { ... }
 *   });
 */
(function (global) {
  const CSS = `
.bball-zone{position:relative;background:#f8fafc;border:1px solid #e2e8f0;border-radius:16px;padding:16px 16px 20px;overflow:hidden;user-select:none;font-family:'Hind Siliguri',system-ui,sans-serif}
.bball-zone *{box-sizing:border-box}
.bball-head{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:10px}
.bball-head h4{margin:0;font-size:1rem;font-weight:700;color:#0d3f66}
.bball-head .bb-count{font-size:.75rem;color:#64748b;background:#e2e8f0;padding:2px 10px;border-radius:99px}
.bball-court{position:relative;height:220px;background:linear-gradient(180deg,#f1f5f9 0%,#e8eef5 100%);border-radius:12px;border:1.5px dashed #cbd5e1;overflow:hidden;cursor:pointer;transition:border-color .2s,background .2s}
.bball-zone.drag .bball-court,.bball-court.over{border-color:#0d9488;background:linear-gradient(180deg,#ecfdf5 0%,#e0f2fe 100%)}
.bball-court.scoring{border-color:#f59e0b;box-shadow:inset 0 0 0 2px rgba(245,158,11,.25)}
.bball-hoop{position:absolute;left:50%;top:28px;transform:translateX(-50%);width:110px;height:90px;pointer-events:none;z-index:2}
.bball-backboard{position:absolute;left:50%;top:0;transform:translateX(-50%);width:88px;height:52px;background:#fff;border:2.5px solid #0d3f66;border-radius:6px;box-shadow:0 2px 8px rgba(13,63,102,.12)}
.bball-rim{position:absolute;left:50%;top:48px;transform:translateX(-50%);width:56px;height:10px;border:3.5px solid #ea580c;border-radius:50%;background:transparent;box-shadow:0 2px 0 #c2410c}
.bball-net{position:absolute;left:50%;top:56px;transform:translateX(-50%);width:48px;height:36px}
.bball-net path{fill:none;stroke:#94a3b8;stroke-width:1.2}
.bball-label{position:absolute;left:50%;top:8px;transform:translateX(-50%);font-size:.7rem;font-weight:700;color:#0d3f66;white-space:nowrap;z-index:3;pointer-events:none}
.bball-hint{position:absolute;left:50%;bottom:10px;transform:translateX(-50%);font-size:.78rem;color:#64748b;text-align:center;pointer-events:none;z-index:1;width:90%}
.bball-file{position:absolute;width:52px;height:64px;z-index:5;cursor:grab;touch-action:none;left:24px;bottom:28px;transition:box-shadow .15s}
.bball-file:active,.bball-file.dragging{cursor:grabbing;z-index:20}
.bball-file svg{width:100%;height:100%;filter:drop-shadow(0 4px 8px rgba(13,63,102,.25));display:block}
.bball-file .fname{position:absolute;left:50%;bottom:-16px;transform:translateX(-50%);font-size:.65rem;color:#475569;white-space:nowrap;max-width:90px;overflow:hidden;text-overflow:ellipsis}
.bball-trail{position:absolute;width:6px;height:6px;border-radius:50%;background:#0d9488;pointer-events:none;z-index:4;opacity:0}
.bball-btns{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px;justify-content:center}
.bball-btns button{font:600 .85rem 'Hind Siliguri',sans-serif;padding:8px 16px;border-radius:10px;border:1px solid #cbd5e1;background:#fff;color:#0d3f66;cursor:pointer}
.bball-btns button.primary{background:#0d3f66;color:#fff;border-color:#0d3f66}
.bball-btns button:hover{filter:brightness(1.05)}
.bball-prog{display:none;margin-top:12px}
.bball-prog.show{display:block}
.bball-prog-row{display:flex;justify-content:space-between;font-size:.8rem;color:#475569;margin-bottom:4px}
.bball-bar{height:8px;background:#e2e8f0;border-radius:99px;overflow:hidden}
.bball-bar>i{display:block;height:100%;width:0;background:linear-gradient(90deg,#0d9488,#0d3f66);border-radius:99px;transition:width .25s}
.bball-success{position:absolute;inset:0;display:none;align-items:center;justify-content:center;background:rgba(236,253,245,.92);z-index:30;border-radius:12px;flex-direction:column;gap:6px}
.bball-success.show{display:flex}
.bball-success b{color:#059669;font-size:1.1rem}
.bball-success span{color:#64748b;font-size:.85rem}
@media (prefers-reduced-motion:reduce){.bball-file,.bball-trail{transition:none!important;animation:none!important}}
`;

  function injectCSS() {
    if (document.getElementById('bball-css')) return;
    const s = document.createElement('style');
    s.id = 'bball-css';
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  function fileIconSVG() {
    return `<svg viewBox="0 0 52 64" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M8 4h26l12 12v44a4 4 0 01-4 4H8a4 4 0 01-4-4V8a4 4 0 014-4z" fill="#fff" stroke="#0d3f66" stroke-width="2"/>
      <path d="M34 4v12h12" fill="none" stroke="#0d3f66" stroke-width="2"/>
      <rect x="12" y="28" width="28" height="4" rx="1" fill="#0d9488"/>
      <rect x="12" y="36" width="20" height="3" rx="1" fill="#94a3b8"/>
      <rect x="12" y="43" width="24" height="3" rx="1" fill="#94a3b8"/>
      <circle cx="38" cy="50" r="8" fill="#ea580c"/>
      <text x="38" y="53.5" text-anchor="middle" font-size="8" font-weight="700" fill="#fff">PDF</text>
    </svg>`;
  }

  function hoopSVG() {
    return `<svg class="bball-net" viewBox="0 0 48 36" xmlns="http://www.w3.org/2000/svg">
      <path d="M4 0 L8 36 M16 0 L18 36 M24 0 L24 36 M32 0 L30 36 M44 0 L40 36"/>
      <path d="M6 10 H42 M8 20 H40 M10 28 H38"/>
    </svg>`;
  }

  function isPdf(f) {
    if (!f) return false;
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
    const hint = opts.hint || 'ফাইল টেনে হুপে ছুড়ুন · অথবা ক্লিক করে বেছে নিন';
    const onFiles = typeof opts.onFiles === 'function' ? opts.onFiles : function () {};

    container.innerHTML = `
      <div class="bball-zone">
        <div class="bball-head">
          <h4>${title}</h4>
          <span class="bb-count">আপলোড: <b data-bb-count>0</b></span>
        </div>
        <div class="bball-court" data-bb-court>
          <div class="bball-label">Drop files here · হুপে ছুড়ুন</div>
          <div class="bball-hoop">
            <div class="bball-backboard"></div>
            <div class="bball-rim"></div>
            ${hoopSVG()}
          </div>
          <div class="bball-file" data-bb-file draggable="false">
            ${fileIconSVG()}
            <span class="fname" data-bb-fname>PDF ফাইল</span>
          </div>
          <div class="bball-hint">${hint}</div>
          <div class="bball-success" data-bb-ok>
            <b>✓ গোল!</b>
            <span data-bb-ok-msg>ফাইল গ্রহণ করা হয়েছে</span>
          </div>
        </div>
        <div class="bball-btns">
          <button type="button" class="primary" data-bb-browse>Browse Files</button>
          <button type="button" data-bb-reset>Reset</button>
        </div>
        <div class="bball-prog" data-bb-prog>
          <div class="bball-prog-row"><span data-bb-prog-text>আপলোড হচ্ছে…</span><span data-bb-prog-pct>0%</span></div>
          <div class="bball-bar"><i data-bb-bar></i></div>
        </div>
        <input type="file" accept="${accept}" ${multiple ? 'multiple' : ''} hidden data-bb-input>
      </div>`;

    const zone = container.querySelector('.bball-zone');
    const court = container.querySelector('[data-bb-court]');
    const fileEl = container.querySelector('[data-bb-file]');
    const fname = container.querySelector('[data-bb-fname]');
    const input = container.querySelector('[data-bb-input]');
    const countEl = container.querySelector('[data-bb-count]');
    const prog = container.querySelector('[data-bb-prog]');
    const progText = container.querySelector('[data-bb-prog-text]');
    const progPct = container.querySelector('[data-bb-prog-pct]');
    const bar = container.querySelector('[data-bb-bar]');
    const okBox = container.querySelector('[data-bb-ok]');
    const okMsg = container.querySelector('[data-bb-ok-msg]');
    let uploaded = 0;
    let pendingFile = null;
    let dragging = false;
    let startX = 0, startY = 0, originLeft = 0, originTop = 0;

    function resetPos() {
      fileEl.style.left = '24px';
      fileEl.style.top = '';
      fileEl.style.bottom = '28px';
      fileEl.style.transform = '';
      fileEl.classList.remove('dragging');
    }

    function hoopRect() {
      const rim = court.querySelector('.bball-rim');
      return rim.getBoundingClientRect();
    }

    function scored(cx, cy) {
      const r = hoopRect();
      const midX = r.left + r.width / 2;
      const midY = r.top + r.height / 2;
      return Math.abs(cx - midX) < 36 && Math.abs(cy - midY) < 28;
    }

    function spawnTrail(x, y) {
      const t = document.createElement('div');
      t.className = 'bball-trail';
      const cr = court.getBoundingClientRect();
      t.style.left = (x - cr.left - 3) + 'px';
      t.style.top = (y - cr.top - 3) + 'px';
      t.style.opacity = '0.9';
      court.appendChild(t);
      setTimeout(() => { t.style.opacity = '0'; t.style.transition = 'opacity .4s'; }, 20);
      setTimeout(() => { t.remove(); }, 500);
    }

    function celebrate(files) {
      court.classList.add('scoring');
      okMsg.textContent = (files[0] && files[0].name) || 'ফাইল গ্রহণ করা হয়েছে';
      okBox.classList.add('show');
      uploaded += files.length;
      countEl.textContent = String(uploaded);
      prog.classList.add('show');
      let p = 0;
      progText.textContent = 'আপলোড হচ্ছে…';
      const tick = setInterval(() => {
        p += 12 + Math.random() * 18;
        if (p >= 100) {
          p = 100;
          clearInterval(tick);
          progText.textContent = 'সম্পন্ন';
          setTimeout(() => {
            okBox.classList.remove('show');
            court.classList.remove('scoring');
            prog.classList.remove('show');
            bar.style.width = '0%';
            resetPos();
            pendingFile = null;
            fname.textContent = 'PDF ফাইল';
          }, 700);
        }
        bar.style.width = p + '%';
        progPct.textContent = Math.floor(p) + '%';
      }, 80);
      try { onFiles(files); } catch (err) { console.error(err); }
    }

    function acceptFiles(list) {
      const arr = Array.from(list || []).filter(f => {
        if (accept.indexOf('pdf') >= 0 && accept.indexOf('image') < 0) return isPdf(f);
        return true;
      });
      if (!arr.length) {
        fname.textContent = 'শুধু PDF!';
        setTimeout(() => { fname.textContent = 'PDF ফাইল'; }, 1200);
        return;
      }
      pendingFile = arr[0];
      fname.textContent = pendingFile.name;
      autoShoot(arr);
    }

    function autoShoot(files) {
      const cr = court.getBoundingClientRect();
      const rim = hoopRect();
      const targetX = rim.left + rim.width / 2 - cr.left - 26;
      const targetY = rim.top + rim.height / 2 - cr.top - 32;
      fileEl.style.bottom = 'auto';
      fileEl.style.left = '24px';
      fileEl.style.top = (cr.height - 92) + 'px';
      fileEl.style.transition = 'left .55s cubic-bezier(.2,.8,.3,1), top .55s cubic-bezier(.45,0,.3,1.2)';
      requestAnimationFrame(() => {
        fileEl.style.left = targetX + 'px';
        fileEl.style.top = targetY + 'px';
      });
      let n = 0;
      const tr = setInterval(() => {
        const fr = fileEl.getBoundingClientRect();
        spawnTrail(fr.left + fr.width / 2, fr.top + fr.height / 2);
        if (++n > 8) clearInterval(tr);
      }, 50);
      setTimeout(() => {
        fileEl.style.transition = '';
        celebrate(files);
      }, 600);
    }

    function onPointerDown(e) {
      if (okBox.classList.contains('show')) return;
      dragging = true;
      fileEl.classList.add('dragging');
      const fr = fileEl.getBoundingClientRect();
      const cr = court.getBoundingClientRect();
      startX = e.clientX;
      startY = e.clientY;
      originLeft = fr.left - cr.left;
      originTop = fr.top - cr.top;
      fileEl.style.bottom = 'auto';
      fileEl.style.left = originLeft + 'px';
      fileEl.style.top = originTop + 'px';
      fileEl.setPointerCapture && fileEl.setPointerCapture(e.pointerId);
      e.preventDefault();
    }
    function onPointerMove(e) {
      if (!dragging) return;
      const cr = court.getBoundingClientRect();
      let nx = originLeft + (e.clientX - startX);
      let ny = originTop + (e.clientY - startY);
      nx = Math.max(-10, Math.min(cr.width - 40, nx));
      ny = Math.max(-10, Math.min(cr.height - 40, ny));
      fileEl.style.left = nx + 'px';
      fileEl.style.top = ny + 'px';
      spawnTrail(e.clientX, e.clientY);
    }
    function onPointerUp(e) {
      if (!dragging) return;
      dragging = false;
      fileEl.classList.remove('dragging');
      if (scored(e.clientX, e.clientY)) {
        if (pendingFile) celebrate([pendingFile]);
        else input.click();
      } else {
        fileEl.style.transition = 'left .35s ease, top .35s ease';
        resetPos();
        setTimeout(() => { fileEl.style.transition = ''; }, 400);
      }
    }
    fileEl.addEventListener('pointerdown', onPointerDown);
    fileEl.addEventListener('pointermove', onPointerMove);
    fileEl.addEventListener('pointerup', onPointerUp);
    fileEl.addEventListener('pointercancel', onPointerUp);

    ['dragenter', 'dragover'].forEach(ev => {
      court.addEventListener(ev, e => {
        e.preventDefault();
        zone.classList.add('drag');
        court.classList.add('over');
      });
    });
    ['dragleave', 'drop'].forEach(ev => {
      court.addEventListener(ev, e => {
        e.preventDefault();
        zone.classList.remove('drag');
        court.classList.remove('over');
      });
    });
    court.addEventListener('drop', e => {
      const files = e.dataTransfer && e.dataTransfer.files;
      if (files && files.length) acceptFiles(files);
    });
    court.addEventListener('click', e => {
      if (e.target.closest('[data-bb-file]')) return;
      input.click();
    });
    container.querySelector('[data-bb-browse]').onclick = () => input.click();
    container.querySelector('[data-bb-reset]').onclick = () => {
      uploaded = 0;
      countEl.textContent = '0';
      pendingFile = null;
      fname.textContent = 'PDF ফাইল';
      resetPos();
      okBox.classList.remove('show');
      prog.classList.remove('show');
      input.value = '';
    };
    input.onchange = () => {
      if (input.files && input.files.length) acceptFiles(input.files);
      input.value = '';
    };

    return {
      setProgress(p, text) {
        prog.classList.add('show');
        bar.style.width = Math.max(0, Math.min(100, p)) + '%';
        progPct.textContent = Math.floor(p) + '%';
        if (text) progText.textContent = text;
      },
      reset() {
        container.querySelector('[data-bb-reset]').click();
      }
    };
  }

  global.BBallUpload = { mount, injectCSS };
})(typeof window !== 'undefined' ? window : this);
