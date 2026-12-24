/**
 * Makkah Computer — Arcade Basketball PDF Upload
 * Pull down → release → bezier shot into the net
 * API: BBallUpload.mount(el, { accept, multiple, title, onFiles })
 */
(function (global) {
  'use strict';
  const CSS = `
.bb-wrap{--n:#0d3f66;--t:#0d9488;--o:#ff754b;font-family:'Hind Siliguri',system-ui,sans-serif}
.bb-wrap *{box-sizing:border-box}
.bb-panel{position:relative;height:min(420px,78vw);min-height:320px;background:radial-gradient(ellipse at 50% 20%,#203e5c,#122b46 58%,#0c1d32);border:1px solid #4b789d;border-radius:14px;box-shadow:0 12px 28px #0006,0 0 22px #35c9ff22;overflow:hidden;color:#eaf6ff}
.bb-top{position:absolute;left:14px;right:14px;top:12px;z-index:5;display:flex;justify-content:space-between;align-items:flex-start;gap:8px}
.bb-top h4{margin:0;font-size:.95rem;font-weight:700}
.bb-sub{font-size:.7rem;color:#9db4c9;margin-top:2px}
.bb-acts{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}
.bb-acts button{font:650 .72rem 'Hind Siliguri',system-ui,sans-serif;padding:8px 12px;min-height:36px;border:1px solid #4b91ac;background:linear-gradient(180deg,#eaffff,#a9d8e8);border-radius:6px;color:#123047;cursor:pointer;-webkit-tap-highlight-color:transparent}
.bb-acts button:hover{background:#c9f3ff}
.bb-count{font-size:.7rem;color:#b9f6ff;border:1px solid #39728d;background:#102b43;padding:5px 9px;border-radius:12px;white-space:nowrap}
.bb-drop{position:absolute;z-index:2;top:64px;left:50%;transform:translateX(-50%);width:min(200px,70%);height:100px;border:1px solid #4b829b;border-radius:12px;background:linear-gradient(145deg,#193a55ee,#10273dee);display:flex;flex-direction:column;align-items:center;justify-content:flex-start;padding-top:10px;box-shadow:0 0 16px #45d9ff22}
.bb-drop strong{font-size:.85rem;margin-top:2px}
.bb-drop small{font-size:.65rem;color:#a4bfd0;margin-top:2px}
.bb-board{position:absolute;top:118px;left:50%;transform:translateX(-50%);width:90px;height:44px;border:3px solid #9ddff2;background:linear-gradient(145deg,#b7e9fa55,#173a57aa);border-radius:2px;z-index:3;box-shadow:0 0 12px #55d9ff55}
.bb-rim{position:absolute;z-index:5;top:166px;left:50%;transform:translateX(-50%);width:100px;height:14px;border:4px solid var(--o);border-top-width:3px;border-radius:50%;background:#17364c;box-shadow:0 0 12px #ff744b88}
.bb-net{position:absolute;z-index:4;top:174px;left:50%;transform:translateX(-50%);width:82px;height:78px;clip-path:polygon(0 0,100% 0,78% 100%,22% 100%);background:repeating-linear-gradient(90deg,transparent 0 8px,#d4e8f1 8px 9px),repeating-linear-gradient(0deg,transparent 0 9px,#d4e8f1 9px 10px);pointer-events:none}
.bb-file{position:absolute;z-index:8;left:14%;bottom:48px;width:48px;height:58px;touch-action:none;cursor:grab;user-select:none;-webkit-user-select:none;filter:drop-shadow(0 4px 8px #0008) drop-shadow(0 0 6px #7cecff33)}
.bb-file:active{cursor:grabbing}
.bb-paper{position:relative;width:100%;height:100%;border:1px solid #b9d4e2;border-radius:4px;background:linear-gradient(145deg,#fff,#dceaf2);display:flex;align-items:center;justify-content:center;flex-direction:column}
.bb-paper:before{content:"";position:absolute;right:0;top:0;width:12px;height:12px;background:linear-gradient(225deg,#e1e6ed 50%,#fff 51%);border-left:1px solid #d9dee6;border-bottom:1px solid #d9dee6}
.bb-paper svg{width:20px;height:20px;color:#47748d}
.bb-paper b{font-size:7px;color:#a23b59;background:#f8e8ee;border-radius:2px;padding:2px 4px;margin-top:2px;max-width:40px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
.bb-fname{position:absolute;top:calc(100% + 3px);left:50%;transform:translateX(-50%);font-size:8px;color:#d5edf7;white-space:nowrap;max-width:100px;overflow:hidden;text-overflow:ellipsis}
.bb-tip{position:absolute;bottom:12px;left:50%;transform:translateX(-50%);font-size:.7rem;color:#c2d9e8;text-align:center;width:92%;z-index:6}
.bb-result{position:absolute;left:0;right:0;bottom:0;padding:8px 12px;background:#0e2237;border-top:1px solid #31516d;min-height:40px;max-height:72px;overflow:auto;z-index:7;font-size:.72rem}
.bb-result .row{display:flex;align-items:center;gap:8px;padding:3px 0}
.bb-result .nm{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.bb-result .track{width:80px;height:4px;border-radius:4px;background:#25445d;overflow:hidden}
.bb-result .track i{display:block;height:100%;width:100%;background:#48e0a0}
.bb-result .ok{color:#6cf0b2;font-size:.68rem}
#bb-picker{display:none}
@media(max-width:480px){.bb-panel{min-height:300px}.bb-drop{top:58px}.bb-board{top:108px}.bb-rim{top:154px}.bb-net{top:162px}.bb-file{left:10%;bottom:42px}}
`;

  function inject() {
    if (document.getElementById('bball-css')) return;
    const s = document.createElement('style');
    s.id = 'bball-css';
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  function mount(container, opts) {
    if (!container) return null;
    inject();
    opts = opts || {};
    const accept = opts.accept || 'application/pdf,.pdf';
    const multiple = !!opts.multiple;
    const title = opts.title || 'PDF আপলোড';
    const onFiles = typeof opts.onFiles === 'function' ? opts.onFiles : function () {};

    container.innerHTML =
      '<div class="bb-wrap"><div class="bb-panel" id="bb-panel">' +
      '<div class="bb-top"><div><h4></h4><div class="bb-sub">টেনে নিচে টানুন, ছেড়ে দিন</div>' +
      '<div class="bb-acts"><button type="button" id="bb-browse">ফাইল বাছুন</button>' +
      '<button type="button" id="bb-auto">অটো শট</button></div></div>' +
      '<div class="bb-count">আপলোড <b id="bb-count">0</b></div></div>' +
      '<div class="bb-drop"><div style="font-size:14px;color:#8dddf0">⬆</div><strong>Drop files</strong><small>বা শট নিন</small></div>' +
      '<div class="bb-board"></div><div class="bb-rim" id="bb-rim"></div><div class="bb-net" id="bb-net"></div>' +
      '<div class="bb-file" id="bb-file" style="display:none">' +
      '<div class="bb-paper"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">' +
      '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h6"/></svg>' +
      '<b id="bb-ext">PDF</b></div><div class="bb-fname" id="bb-fname"></div></div>' +
      '<div class="bb-tip" id="bb-tip">আগে ফাইল বাছুন</div>' +
      '<div class="bb-result" id="bb-result"></div>' +
      '<input id="bb-picker" type="file" accept="' + accept + '"' + (multiple ? ' multiple' : '') + '>' +
      '</div></div>';

    container.querySelector('.bb-top h4').textContent = title;
    const panel = container.querySelector('#bb-panel');
    const fileEl = container.querySelector('#bb-file');
    const picker = container.querySelector('#bb-picker');
    const tip = container.querySelector('#bb-tip');
    const net = container.querySelector('#bb-net');
    const result = container.querySelector('#bb-result');
    const countEl = container.querySelector('#bb-count');

    let files = [], index = 0, uploaded = 0;
    let dragging = false, startY = 0, startX = 0, pull = 0, origin = { x: 0, y: 0 }, animating = false;

    function isPdf(f) {
      const n = (f.name || '').toLowerCase();
      const a = accept.toLowerCase();
      if (a.indexOf('pdf') >= 0 && a.indexOf('image') < 0)
        return f.type === 'application/pdf' || n.endsWith('.pdf');
      return true;
    }

    function showFile() {
      if (!files.length) { fileEl.style.display = 'none'; tip.textContent = 'আগে ফাইল বাছুন'; return; }
      fileEl.style.display = 'block';
      const f = files[index];
      container.querySelector('#bb-fname').textContent = f.name;
      container.querySelector('#bb-ext').textContent = (f.name.split('.').pop() || 'FILE').slice(0, 5).toUpperCase();
      resetPosition();
      tip.textContent = 'নিচে টানুন, ছেড়ে দিয়ে শট নিন';
    }

    function resetPosition() {
      fileEl.style.transition = 'none';
      fileEl.style.left = '14%';
      fileEl.style.top = 'auto';
      fileEl.style.bottom = '48px';
      fileEl.style.transform = '';
    }

    function takeList(list) {
      const arr = Array.prototype.slice.call(list || []).filter(isPdf);
      if (!arr.length) { tip.textContent = 'শুধু PDF দিন'; return; }
      files = multiple ? arr : [arr[0]];
      index = 0;
      showFile();
    }

    container.querySelector('#bb-browse').onclick = function (e) {
      e.stopPropagation();
      picker.click();
    };
    picker.onchange = function () {
      if (picker.files && picker.files.length) takeList(picker.files);
      picker.value = '';
    };

    // Drop on panel
    panel.addEventListener('dragover', function (e) { e.preventDefault(); });
    panel.addEventListener('drop', function (e) {
      e.preventDefault();
      if (e.dataTransfer && e.dataTransfer.files) takeList(e.dataTransfer.files);
    });

    function pointerDown(e) {
      if (!files.length || animating) return;
      dragging = true;
      try { fileEl.setPointerCapture(e.pointerId); } catch (err) {}
      const r = fileEl.getBoundingClientRect(), a = panel.getBoundingClientRect();
      origin = { x: r.left - a.left, y: r.top - a.top };
      startY = e.clientY; startX = e.clientX; pull = 0;
      fileEl.style.left = origin.x + 'px';
      fileEl.style.top = origin.y + 'px';
      fileEl.style.bottom = 'auto';
      e.preventDefault();
    }
    function pointerMove(e) {
      if (!dragging) return;
      pull = Math.max(0, e.clientY - startY);
      const dx = e.clientX - startX;
      fileEl.style.transform = 'translate(' + dx + 'px,' + pull + 'px) rotate(' + Math.max(-12, Math.min(12, dx * 0.07)) + 'deg)';
    }
    function pointerUp() {
      if (!dragging) return;
      dragging = false;
      if (pull < 22) {
        tip.textContent = 'আরেকটু নিচে টানুন';
        resetPosition();
        return;
      }
      shoot(pull);
    }
    fileEl.addEventListener('pointerdown', pointerDown);
    window.addEventListener('pointermove', pointerMove);
    window.addEventListener('pointerup', pointerUp);
    window.addEventListener('pointercancel', pointerUp);

    function shoot(power) {
      if (animating || !files.length) return;
      animating = true;
      tip.textContent = 'শট…';
      const a = panel.getBoundingClientRect();
      const nr = net.getBoundingClientRect();
      const target = {
        x: nr.left - a.left + nr.width / 2 - fileEl.offsetWidth / 2,
        y: nr.top - a.top + nr.height * 0.55 - fileEl.offsetHeight / 2
      };
      const sx = origin.x, sy = origin.y + Math.min(power, 100);
      const control = { x: (sx + target.x) / 2 - 18, y: Math.min(sy, target.y) - 120 };
      const duration = power > 45 ? 760 : 600;
      const started = performance.now();
      function frame(now) {
        const t = Math.min(1, (now - started) / duration);
        const e = 1 - Math.pow(1 - t, 2.2);
        const u = 1 - e;
        const x = u * u * sx + 2 * u * e * control.x + e * e * target.x;
        const y = u * u * sy + 2 * u * e * control.y + e * e * target.y;
        fileEl.style.left = x + 'px';
        fileEl.style.top = y + 'px';
        fileEl.style.bottom = 'auto';
        fileEl.style.transform = 'rotate(' + (e * 330) + 'deg) scale(' + (1 - 0.18 * e) + ')';
        if (t < 1) requestAnimationFrame(frame);
        else {
          animating = false;
          if (power >= 42) landed();
          else missed();
        }
      }
      requestAnimationFrame(frame);
    }

    function landed() {
      const f = files[index];
      uploaded++;
      countEl.textContent = String(uploaded);
      const row = document.createElement('div');
      row.className = 'row';
      row.innerHTML = '<span class="nm">✓ ' + (f.name || '') + '</span><span class="track"><i></i></span><b class="ok">OK</b>';
      result.appendChild(row);
      tip.textContent = 'গোল!';
      try { onFiles([f]); } catch (err) { console.error(err); }
      index++;
      setTimeout(function () {
        if (index < files.length) showFile();
        else {
          fileEl.style.display = 'none';
          tip.textContent = 'সম্পন্ন';
        }
      }, 500);
    }

    function missed() {
      tip.textContent = 'মিস — আবার চেষ্টা করুন';
      setTimeout(resetPosition, 350);
    }

    container.querySelector('#bb-auto').onclick = function (e) {
      e.stopPropagation();
      if (files.length && !animating) {
        const r = fileEl.getBoundingClientRect(), a = panel.getBoundingClientRect();
        origin = { x: r.left - a.left, y: r.top - a.top };
        shoot(80);
      } else if (!files.length) picker.click();
    };

    // click drop zone = browse
    container.querySelector('.bb-drop').addEventListener('click', function () { picker.click(); });

    return {
      reset: function () {
        files = []; index = 0; uploaded = 0;
        countEl.textContent = '0';
        result.innerHTML = '';
        fileEl.style.display = 'none';
        tip.textContent = 'আগে ফাইল বাছুন';
      }
    };
  }

  global.BBallUpload = { mount: mount };
})(typeof window !== 'undefined' ? window : this);
