function () {
  if (window.__ROBOT_LOADED__) return;
  window.__ROBOT_LOADED__ = true;

  var host = document.createElement('div');
  host.style.cssText = 'position:fixed;top:120px;right:16px;z-index:2147483647;';
  var root = host.attachShadow({ mode: 'open' });
  root.innerHTML = '<style>' +
    '.badge{width:56px;height:56px;border-radius:50%;background:#0a1a3a;border:2px solid #22d3ee;box-shadow:0 0 14px #22d3ee;color:#22d3ee;font:700 12px sans-serif;display:flex;align-items:center;justify-content:center;cursor:pointer;user-select:none;touch-action:none}' +
    '.panel{display:none;position:absolute;top:64px;right:0;width:200px;padding:12px;border-radius:12px;background:#0a1a3a;border:1px solid #22d3ee;color:#e0f2fe;font:13px sans-serif;text-align:center}' +
    '.candle{width:18px;height:56px;margin:8px auto;border-radius:4px;background:#475569}' +
    '.bar{height:4px;background:#1e3a5f;border-radius:2px;overflow:hidden}' +
    '.bar i{display:block;height:100%;width:0;background:#22d3ee}' +
    '.note{font-size:10px;opacity:.7;margin-top:6px}' +
    '.set{display:none;margin-top:8px}' +
    '</style>' +
    '<div class="badge">ROBOT</div>' +
    '<div class="panel"><div class="msg">Tap = scan</div>' +
    '<div class="candle"></div><div class="bar"><i></i></div>' +
    '<div class="set">Scan seconds (1-15): <input type="number" min="1" max="15" value="3" style="width:48px"></div>' +
    '<div class="note">RANDOM signal. Not market analysis. Practice only.</div></div>';
  document.body.appendChild(host);

  var badge = root.querySelector('.badge');
  var panel = root.querySelector('.panel');
  var msg = root.querySelector('.msg');
  var candle = root.querySelector('.candle');
  var bar = root.querySelector('.bar i');
  var setBox = root.querySelector('.set');
  var secInput = setBox.querySelector('input');
  var scanning = false, moved = false, sx = 0, sy = 0, tapTimer = null;

  function rand() {
    var a = new Uint32Array(1);
    crypto.getRandomValues(a);
    return a[0] % 2;
  }

  function scan() {
    if (scanning) return;
    scanning = true;
    var secs = Math.min(15, Math.max(1, parseInt(secInput.value, 10) || 3));
    panel.style.display = 'block';
    candle.style.background = '#475569';
    candle.style.boxShadow = 'none';
    msg.textContent = 'Scanning...';
    bar.style.transition = 'none';
    bar.style.width = '0';
    void bar.offsetWidth;
    bar.style.transition = 'width ' + secs + 's linear';
    bar.style.width = '100%';
    setTimeout(function () {
      var up = rand() === 1;
      candle.style.background = up ? '#22c55e' : '#ef4444';
      candle.style.boxShadow = '0 0 14px ' + (up ? '#22c55e' : '#ef4444');
      msg.textContent = (up ? 'UP' : 'DOWN') + ' (random)';
      setTimeout(function () {
        panel.style.display = 'none';
        scanning = false;
      }, 2500);
    }, secs * 1000);
  }

  function toggleSettings() {
    panel.style.display = 'block';
    setBox.style.display = setBox.style.display === 'block' ? 'none' : 'block';
  }

  badge.addEventListener('pointerdown', function (e) {
    moved = false; sx = e.clientX; sy = e.clientY;
    badge.setPointerCapture(e.pointerId);
  });
  badge.addEventListener('pointermove', function (e) {
    if (!badge.hasPointerCapture(e.pointerId)) return;
    if (Math.abs(e.clientX - sx) + Math.abs(e.clientY - sy) > 6) moved = true;
    if (moved) {
      host.style.left = (e.clientX - 28) + 'px';
      host.style.top = (e.clientY - 28) + 'px';
      host.style.right = 'auto';
    }
  });
  badge.addEventListener('pointerup', function () {
    if (moved) return;
    if (tapTimer) {
      clearTimeout(tapTimer); tapTimer = null;
      toggleSettings();
    } else {
      tapTimer = setTimeout(function () { tapTimer = null; scan(); }, 290);
    }
  });
})();
