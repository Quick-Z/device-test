/* 设备测试 —— 纯静态，无外部依赖 */
(function () {
  'use strict';

  var $ = function (id) { return document.getElementById(id); };
  var isSecure = window.isSecureContext;

  /* ============================================================
   * 标签页
   * ============================================================ */
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.tabs [role="tab"]'));
  var panels = {
    keyboard: $('panel-keyboard'),
    mouse: $('panel-mouse'),
    mic: $('panel-mic'),
    camera: $('panel-camera'),
    speaker: $('panel-speaker')
  };
  var active = 'keyboard';

  function showTab(name) {
    if (!panels[name]) return;
    if (active !== name) {
      var fn = cleanup[active];
      if (fn) fn();
    }
    active = name;
    tabs.forEach(function (t) {
      t.setAttribute('aria-selected', t.dataset.tab === name ? 'true' : 'false');
    });
    Object.keys(panels).forEach(function (k) {
      panels[k].hidden = k !== name;
    });
  }
  tabs.forEach(function (t) {
    t.addEventListener('click', function () { showTab(t.dataset.tab); });
  });
  var cleanup = {
    mic: function () { stopMic(); },
    camera: function () { stopCamera(); },
    speaker: function () { stopSpeaker(); }
  };

  /* ============================================================
   * 键盘
   * ============================================================ */
  var KB_ROWS = [
    [
      { c: 'Escape', l: 'Esc', w: 1.4 }, { c: 'F1', l: 'F1' }, { c: 'F2', l: 'F2' },
      { c: 'F3', l: 'F3' }, { c: 'F4', l: 'F4' }, { c: 'F5', l: 'F5' },
      { c: 'F6', l: 'F6' }, { c: 'F7', l: 'F7' }, { c: 'F8', l: 'F8' },
      { c: 'F9', l: 'F9' }, { c: 'F10', l: 'F10' }, { c: 'F11', l: 'F11' },
      { c: 'F12', l: 'F12' }
    ],
    [
      { c: 'Backquote', l: '`' }, { c: 'Digit1', l: '1' }, { c: 'Digit2', l: '2' },
      { c: 'Digit3', l: '3' }, { c: 'Digit4', l: '4' }, { c: 'Digit5', l: '5' },
      { c: 'Digit6', l: '6' }, { c: 'Digit7', l: '7' }, { c: 'Digit8', l: '8' },
      { c: 'Digit9', l: '9' }, { c: 'Digit0', l: '0' }, { c: 'Minus', l: '-' },
      { c: 'Equal', l: '=' }, { c: 'Backspace', l: '⌫', w: 2 }
    ],
    [
      { c: 'Tab', l: 'Tab', w: 1.5 }, { c: 'KeyQ', l: 'Q' }, { c: 'KeyW', l: 'W' },
      { c: 'KeyE', l: 'E' }, { c: 'KeyR', l: 'R' }, { c: 'KeyT', l: 'T' },
      { c: 'KeyY', l: 'Y' }, { c: 'KeyU', l: 'U' }, { c: 'KeyI', l: 'I' },
      { c: 'KeyO', l: 'O' }, { c: 'KeyP', l: 'P' }, { c: 'BracketLeft', l: '[' },
      { c: 'BracketRight', l: ']' }, { c: 'Backslash', l: '\\', w: 1.5 }
    ],
    [
      { c: 'CapsLock', l: 'Caps', w: 1.8 }, { c: 'KeyA', l: 'A' }, { c: 'KeyS', l: 'S' },
      { c: 'KeyD', l: 'D' }, { c: 'KeyF', l: 'F' }, { c: 'KeyG', l: 'G' },
      { c: 'KeyH', l: 'H' }, { c: 'KeyJ', l: 'J' }, { c: 'KeyK', l: 'K' },
      { c: 'KeyL', l: 'L' }, { c: 'Semicolon', l: ';' }, { c: 'Quote', l: "'" },
      { c: 'Enter', l: 'Enter', w: 2.2 }
    ],
    [
      { c: 'ShiftLeft', l: 'Shift', w: 2.2 }, { c: 'KeyZ', l: 'Z' }, { c: 'KeyX', l: 'X' },
      { c: 'KeyC', l: 'C' }, { c: 'KeyV', l: 'V' }, { c: 'KeyB', l: 'B' },
      { c: 'KeyN', l: 'N' }, { c: 'KeyM', l: 'M' }, { c: 'Comma', l: ',' },
      { c: 'Period', l: '.' }, { c: 'Slash', l: '/' }, { c: 'ShiftRight', l: 'Shift', w: 2.7 }
    ],
    [
      { c: 'ControlLeft', l: 'Ctrl', w: 1.3 }, { c: 'MetaLeft', l: '⌘', w: 1.3 },
      { c: 'AltLeft', l: 'Alt', w: 1.3 }, { c: 'Space', l: '空格', w: 6 },
      { c: 'AltRight', l: 'Alt', w: 1.3 }, { c: 'MetaRight', l: '⌘', w: 1.3 },
      { c: 'ContextMenu', l: '≡', w: 1.3 }, { c: 'ControlRight', l: 'Ctrl', w: 1.3 }
    ],
    [
      { c: 'ArrowLeft', l: '←' }, { c: 'ArrowUp', l: '↑' },
      { c: 'ArrowDown', l: '↓' }, { c: 'ArrowRight', l: '→' }
    ]
  ];

  var kbEl = $('keyboard');
  var keyEls = new Map();
  var tested = new Set();
  var keyProgress = $('key-progress');
  var keyKey = $('key-key');
  var keyCode = $('key-code');
  var keyKeycode = $('key-keycode');
  var keyLocation = $('key-location');
  var keyLog = $('key-log');
  var mods = {};
  Array.prototype.forEach.call(document.querySelectorAll('.mod'), function (el) {
    mods[el.dataset.mod] = el;
  });

  var LOCATIONS = ['标准', '左侧', '右侧', '小键盘'];

  function buildKeyboard() {
    KB_ROWS.forEach(function (row) {
      var rowEl = document.createElement('div');
      rowEl.className = 'kb-row';
      row.forEach(function (k) {
        var el = document.createElement('div');
        el.className = 'kb-key';
        el.style.flexGrow = String(k.w || 1);
        el.textContent = k.l;
        el.dataset.code = k.c;
        rowEl.appendChild(el);
        keyEls.set(k.c, el);
      });
      kbEl.appendChild(rowEl);
    });
    keyProgress.textContent = '0 / ' + keyEls.size;
  }
  buildKeyboard();

  var PREVENT = {
    Tab: 1, Space: 1, Backspace: 1, Enter: 1, NumpadEnter: 1,
    ArrowUp: 1, ArrowDown: 1, ArrowLeft: 1, ArrowRight: 1,
    Slash: 1, Quote: 1
  };

  function updateMods(e) {
    mods.shift.classList.toggle('on', e.shiftKey);
    mods.control.classList.toggle('on', e.ctrlKey);
    mods.alt.classList.toggle('on', e.altKey);
    mods.meta.classList.toggle('on', e.metaKey);
    var caps = false;
    try { caps = e.getModifierState('CapsLock'); } catch (err) { /* ignore */ }
    mods.caps.classList.toggle('on', caps);
  }

  function pushLog(e) {
    var li = document.createElement('li');
    var t = new Date();
    var time = t.toLocaleTimeString('zh-CN', { hour12: false });

    var a = document.createElement('span');
    a.className = 'log-key';
    a.textContent = e.key === ' ' ? 'Space' : e.key;

    var b = document.createElement('span');
    b.className = 'log-code';
    b.textContent = e.code + (LOCATIONS[e.location] ? ' · ' + LOCATIONS[e.location] : '');

    var c = document.createElement('span');
    c.className = 'log-num';
    c.textContent = e.keyCode + ' · ' + time;

    li.appendChild(a); li.appendChild(b); li.appendChild(c);
    keyLog.insertBefore(li, keyLog.firstChild);
    while (keyLog.children.length > 14) keyLog.removeChild(keyLog.lastChild);
  }

  window.addEventListener('keydown', function (e) {
    if (active !== 'keyboard') return;
    var target = e.target;
    var inField = target && /^(INPUT|SELECT|TEXTAREA)$/.test(target.tagName);

    keyKey.textContent = e.key === ' ' ? 'Space' : e.key;
    keyCode.textContent = e.code || '—';
    keyKeycode.textContent = String(e.keyCode);
    keyLocation.textContent = LOCATIONS[e.location] || String(e.location || '—');
    updateMods(e);

    var el = keyEls.get(e.code);
    if (el) {
      el.classList.add('active');
      if (!tested.has(e.code)) {
        tested.add(e.code);
        el.classList.add('tested');
        keyProgress.textContent = tested.size + ' / ' + keyEls.size;
      }
    }
    if (!e.repeat) pushLog(e);

    if (!inField && PREVENT[e.code] && !e.metaKey && !e.ctrlKey && !e.altKey) {
      e.preventDefault();
    }
  });

  window.addEventListener('keyup', function (e) {
    var el = keyEls.get(e.code);
    if (el) el.classList.remove('active');
    updateMods(e);
  });

  window.addEventListener('blur', function () {
    keyEls.forEach(function (el) { el.classList.remove('active'); });
    Object.keys(mods).forEach(function (k) { mods[k].classList.remove('on'); });
  });

  $('key-reset').addEventListener('click', function () {
    tested.clear();
    keyLog.innerHTML = '';
    keyProgress.textContent = '0 / ' + keyEls.size;
    keyEls.forEach(function (el) { el.classList.remove('tested', 'active'); });
    keyKey.textContent = '—';
    keyCode.textContent = '—';
    keyKeycode.textContent = '—';
    keyLocation.textContent = '—';
  });

  /* ============================================================
   * 鼠标
   * ============================================================ */
  var pad = $('mouse-pad');
  var pctx = pad.getContext('2d');
  var drawing = false;
  var dpr = Math.min(window.devicePixelRatio || 1, 2);
  var counts = { left: 0, middle: 0, right: 0, dbl: 0 };
  var moveCount = 0;
  var peakRate = 0;

  var countChips = {};
  (function buildCounts() {
    var wrap = $('mouse-counts');
    [['left', '左键'], ['right', '右键'], ['middle', '中键'], ['dbl', '双击']].forEach(function (p) {
      var chip = document.createElement('span');
      chip.className = 'count-chip';
      chip.innerHTML = p[1] + ' <b>0</b>';
      wrap.appendChild(chip);
      countChips[p[0]] = chip.querySelector('b');
    });
  })();

  function accentColor() {
    return getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#0e9f8a';
  }

  function sizePad() {
    var rect = pad.getBoundingClientRect();
    pad.width = Math.max(1, Math.round(rect.width * dpr));
    pad.height = Math.max(1, Math.round(rect.height * dpr));
    pctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    pctx.lineWidth = 2;
    pctx.lineCap = 'round';
    pctx.lineJoin = 'round';
    pctx.strokeStyle = accentColor();
  }
  sizePad();
  if (window.ResizeObserver) {
    new ResizeObserver(sizePad).observe(pad);
  } else {
    window.addEventListener('resize', sizePad);
  }

  function padPos(e) {
    var r = pad.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }

  pad.addEventListener('pointerdown', function (e) {
    var p = padPos(e);
    $('mouse-pos').textContent = Math.round(p.x) + ', ' + Math.round(p.y);
    $('mouse-button').textContent = buttonName(e.button);
    $('mouse-mask').textContent = String(e.buttons);

    if (e.button === 0) counts.left++;
    else if (e.button === 2) counts.right++;
    else if (e.button === 1) counts.middle++;
    Object.keys(countChips).forEach(function (k) { countChips[k].textContent = String(counts[k]); });

    if (e.button === 0) {
      drawing = true;
      try { pad.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
      pctx.beginPath();
      pctx.moveTo(p.x, p.y);
    }
    e.preventDefault();
  });

  pad.addEventListener('pointermove', function (e) {
    var p = padPos(e);
    moveCount++;
    $('mouse-pos').textContent = Math.round(p.x) + ', ' + Math.round(p.y);
    $('mouse-move').textContent = (e.movementX || 0) + ', ' + (e.movementY || 0);
    $('mouse-mask').textContent = String(e.buttons);

    if (drawing) {
      pctx.lineTo(p.x, p.y);
      pctx.stroke();
    }
  });

  function endDraw(e) {
    if (!drawing) return;
    drawing = false;
    try { pad.releasePointerCapture(e.pointerId); } catch (err) { /* ignore */ }
  }
  pad.addEventListener('pointerup', endDraw);
  pad.addEventListener('pointercancel', endDraw);
  pad.addEventListener('pointerleave', function () { /* keep captured drawing */ });

  pad.addEventListener('wheel', function (e) {
    e.preventDefault();
    var dir = e.deltaY < 0 ? '上' : e.deltaY > 0 ? '下' : '无';
    $('mouse-wheel').textContent = 'ΔY ' + Math.round(e.deltaY) + ' · ' + dir;
  }, { passive: false });

  pad.addEventListener('dblclick', function () {
    counts.dbl++;
    countChips.dbl.textContent = String(counts.dbl);
  });

  pad.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  pad.addEventListener('auxclick', function (e) { e.preventDefault(); });

  function buttonName(b) {
    return ['左键', '中键', '右键', '侧键 1', '侧键 2'][b] || '未知(' + b + ')';
  }

  setInterval(function () {
    $('mouse-rate').textContent = moveCount + ' /s';
    peakRate = Math.max(peakRate, moveCount);
    moveCount = 0;
  }, 1000);

  $('mouse-reset').addEventListener('click', function () {
    counts.left = counts.right = counts.middle = counts.dbl = 0;
    Object.keys(countChips).forEach(function (k) { countChips[k].textContent = '0'; });
    $('mouse-pos').textContent = '—';
    $('mouse-move').textContent = '—';
    $('mouse-button').textContent = '—';
    $('mouse-mask').textContent = '0';
    $('mouse-wheel').textContent = '—';
    pctx.clearRect(0, 0, pad.width, pad.height);
  });

  /* ============================================================
   * 麦克风
   * ============================================================ */
  var micSelect = $('mic-select');
  var micStart = $('mic-start');
  var micStopBtn = $('mic-stop');
  var micStatus = $('mic-status');
  var micLevel = $('mic-level');
  var micPeak = $('mic-peak');
  var micDb = $('mic-db');
  var micPeakDb = $('mic-peak-db');
  var micError = $('mic-error');
  var micRecordBtn = $('mic-record');
  var micRecTime = $('mic-rec-time');
  var micPlayback = $('mic-playback');
  var micAudio = $('mic-audio');
  var micDownload = $('mic-download');

  var micStream = null;
  var micCtx = null;
  var micAnalyser = null;
  var micBuf = null;
  var micRaf = 0;
  var micPeakVal = 0;
  var recorder = null;
  var recChunks = [];
  var recTimer = 0;
  var recStarted = 0;
  var recUrl = null;
  var isRecording = false;

  function micFail(msg) {
    micError.textContent = msg;
    micError.hidden = false;
  }

  async function refreshMics() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.enumerateDevices) return;
    try {
      var list = await navigator.mediaDevices.enumerateDevices();
      var cur = micSelect.value;
      micSelect.innerHTML = '<option value="">默认设备</option>';
      list.filter(function (d) { return d.kind === 'audioinput'; }).forEach(function (d, i) {
        var o = document.createElement('option');
        o.value = d.deviceId;
        o.textContent = d.label || ('麦克风 ' + (i + 1));
        micSelect.appendChild(o);
      });
      if (cur) micSelect.value = cur;
    } catch (e) { /* ignore */ }
  }

  async function startMic() {
    micError.hidden = true;
    if (!isSecure) { micFail('需要 HTTPS 或 localhost 才能访问麦克风。'); return; }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      micFail('当前浏览器不支持麦克风采集。');
      return;
    }
    stopMic();
    try {
      var constraints = { audio: micSelect.value ? { deviceId: { exact: micSelect.value } } : {
        echoCancellation: false, noiseSuppression: false, autoGainControl: false
      } };
      try {
        micStream = await navigator.mediaDevices.getUserMedia(constraints);
      } catch (e1) {
        if (micSelect.value) {
          micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
        } else {
          throw e1;
        }
      }
    } catch (e) {
      micFail(friendlyMediaError(e, '麦克风'));
      return;
    }

    micCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (micCtx.state === 'suspended') { try { await micCtx.resume(); } catch (e) { /* ignore */ } }

    var src = micCtx.createMediaStreamSource(micStream);
    micAnalyser = micCtx.createAnalyser();
    micAnalyser.fftSize = 2048;
    micAnalyser.smoothingTimeConstant = 0.5;
    src.connect(micAnalyser);
    micBuf = new Float32Array(micAnalyser.fftSize);

    micStatus.textContent = '运行中';
    micStatus.style.background = '';
    micStart.disabled = true;
    micStopBtn.disabled = false;
    micRecordBtn.disabled = false;
    micPeakVal = 0;

    await refreshMics();
    tickMic();
  }

  function tickMic() {
    if (!micAnalyser) return;
    if (micAnalyser.getFloatTimeDomainData) {
      micAnalyser.getFloatTimeDomainData(micBuf);
    } else {
      var bytes = new Uint8Array(micAnalyser.fftSize);
      micAnalyser.getByteTimeDomainData(bytes);
      for (var i = 0; i < bytes.length; i++) micBuf[i] = (bytes[i] - 128) / 128;
    }
    var sum = 0;
    for (var j = 0; j < micBuf.length; j++) sum += micBuf[j] * micBuf[j];
    var rms = Math.sqrt(sum / micBuf.length);
    var db = 20 * Math.log10(rms || 1e-7);
    var pct = Math.max(0, Math.min(1, (db + 60) / 60));

    micLevel.style.width = (pct * 100).toFixed(1) + '%';
    micDb.textContent = db < -60 ? '< -60 dB' : db.toFixed(1) + ' dB';

    if (pct > micPeakVal) {
      micPeakVal = pct;
    } else {
      micPeakVal = Math.max(pct, micPeakVal - 0.0035);
    }
    micPeak.style.left = (micPeakVal * 100).toFixed(1) + '%';
    micPeak.style.opacity = micPeakVal > 0.01 ? '0.65' : '0';
    var peakDb = micPeakVal * 60 - 60;
    micPeakDb.textContent = micPeakVal > 0.01 ? peakDb.toFixed(1) + ' dB' : '—';

    micRaf = requestAnimationFrame(tickMic);
  }

  function stopMic() {
    if (recorder && isRecording) {
      try { recorder.stop(); } catch (e) { /* ignore */ }
    }
    isRecording = false;
    if (recTimer) { clearInterval(recTimer); recTimer = 0; }
    if (micRaf) { cancelAnimationFrame(micRaf); micRaf = 0; }
    if (micStream) {
      micStream.getTracks().forEach(function (t) { t.stop(); });
      micStream = null;
    }
    if (micCtx) {
      try { micCtx.close(); } catch (e) { /* ignore */ }
      micCtx = null;
    }
    micAnalyser = null;
    micLevel.style.width = '0%';
    micPeak.style.opacity = '0';
    micDb.textContent = '—';
    micPeakDb.textContent = '—';
    micStatus.textContent = '未启动';
    micStart.disabled = false;
    micStopBtn.disabled = true;
    micRecordBtn.disabled = true;
    micRecordBtn.textContent = '录音并回放';
    micRecTime.textContent = '';
  }

  micStart.addEventListener('click', startMic);
  micStopBtn.addEventListener('click', stopMic);
  micSelect.addEventListener('change', function () {
    if (micStream) startMic();
    else refreshMics();
  });

  micRecordBtn.addEventListener('click', function () {
    if (!micStream) return;
    if (isRecording) {
      try { recorder.stop(); } catch (e) { /* ignore */ }
      return;
    }
    if (!window.MediaRecorder) { micFail('当前浏览器不支持录音。'); return; }
    var mime = '';
    var candidates = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4'];
    for (var i = 0; i < candidates.length; i++) {
      if (MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(candidates[i])) { mime = candidates[i]; break; }
    }
    recChunks = [];
    try {
      recorder = new MediaRecorder(micStream, mime ? { mimeType: mime } : undefined);
    } catch (e) {
      micFail('无法开始录音：' + e.message);
      return;
    }
    recorder.ondataavailable = function (ev) { if (ev.data && ev.data.size) recChunks.push(ev.data); };
    recorder.onstop = function () {
      isRecording = false;
      micRecordBtn.textContent = '录音并回放';
      micRecTime.textContent = '';
      if (recTimer) { clearInterval(recTimer); recTimer = 0; }
      var type = (recorder && recorder.mimeType) || 'audio/webm';
      var blob = new Blob(recChunks, { type: type });
      if (recUrl) URL.revokeObjectURL(recUrl);
      recUrl = URL.createObjectURL(blob);
      micAudio.src = recUrl;
      micDownload.href = recUrl;
      micDownload.download = '录音.' + (type.indexOf('mp4') !== -1 ? 'm4a' : 'webm');
      micPlayback.hidden = false;
    };
    recorder.start();
    isRecording = true;
    recStarted = Date.now();
    micRecordBtn.textContent = '停止录音';
    micPlayback.hidden = true;
    recTimer = setInterval(function () {
      var s = Math.floor((Date.now() - recStarted) / 1000);
      micRecTime.textContent = '录音中 ' + String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
    }, 250);
  });

  refreshMics();
  if (navigator.mediaDevices && navigator.mediaDevices.addEventListener) {
    navigator.mediaDevices.addEventListener('devicechange', refreshMics);
  }

  function friendlyMediaError(e, kind) {
    var name = e && e.name || '';
    if (name === 'NotAllowedError' || name === 'SecurityError') return '你拒绝了' + kind + '权限。可在地址栏左侧的站点设置里重新允许。';
    if (name === 'NotFoundError') return '没有找到可用的' + kind + '设备。';
    if (name === 'NotReadableError') return kind + '被其他程序占用了，关掉会议软件或其它用到它的应用再试。';
    if (name === 'OverconstrainedError') return '选中的' + kind + '不可用，换一个设备试试。';
    return '无法访问' + kind + '：' + (e && e.message || name || '未知错误');
  }

  /* ============================================================
   * 摄像头
   * ============================================================ */
  var cameraSelect = $('camera-select');
  var cameraStartBtn = $('camera-start');
  var cameraStopBtn = $('camera-stop');
  var cameraStatus = $('camera-status');
  var cameraVideo = $('camera-video');
  var cameraEmpty = $('camera-empty');
  var cameraRes = $('camera-res');
  var cameraFps = $('camera-fps');
  var cameraError = $('camera-error');
  var cameraMirror = $('camera-mirror');
  var cameraSnap = $('camera-snap');
  var cameraShot = $('camera-shot');
  var cameraImg = $('camera-img');
  var cameraDownload = $('camera-download');

  var camStream = null;
  var fpsFrames = 0;
  var fpsStart = 0;
  var fpsTimer = 0;
  var rvfcId = 0;
  var shotUrl = null;

  async function refreshCams() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.enumerateDevices) return;
    try {
      var list = await navigator.mediaDevices.enumerateDevices();
      var cur = cameraSelect.value;
      cameraSelect.innerHTML = '<option value="">默认设备</option>';
      list.filter(function (d) { return d.kind === 'videoinput'; }).forEach(function (d, i) {
        var o = document.createElement('option');
        o.value = d.deviceId;
        o.textContent = d.label || ('摄像头 ' + (i + 1));
        cameraSelect.appendChild(o);
      });
      if (cur) cameraSelect.value = cur;
    } catch (e) { /* ignore */ }
  }

  async function startCamera() {
    cameraError.hidden = true;
    if (!isSecure) { cameraError.textContent = '需要 HTTPS 或 localhost 才能访问摄像头。'; cameraError.hidden = false; return; }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      cameraError.textContent = '当前浏览器不支持摄像头采集。';
      cameraError.hidden = false;
      return;
    }
    stopCamera();
    try {
      var constraints = {
        video: cameraSelect.value
          ? { deviceId: { exact: cameraSelect.value } }
          : { width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false
      };
      try {
        camStream = await navigator.mediaDevices.getUserMedia(constraints);
      } catch (e1) {
        if (cameraSelect.value) {
          camStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
        } else {
          throw e1;
        }
      }
    } catch (e) {
      cameraError.textContent = friendlyMediaError(e, '摄像头');
      cameraError.hidden = false;
      return;
    }

    cameraVideo.srcObject = camStream;
    cameraEmpty.hidden = true;
    cameraStatus.textContent = '运行中';
    cameraStartBtn.disabled = true;
    cameraStopBtn.disabled = false;
    cameraSnap.disabled = false;
    try { await cameraVideo.play(); } catch (e) { /* autoplay may still work */ }

    updateCameraInfo();
    startFps();
    await refreshCams();
  }

  function updateCameraInfo() {
    if (cameraVideo.videoWidth) {
      cameraRes.textContent = cameraVideo.videoWidth + ' × ' + cameraVideo.videoHeight;
    }
  }

  function startFps() {
    stopFps();
    fpsFrames = 0;
    fpsStart = performance.now();
    var tick = function () {
      if (!camStream) return;
      fpsFrames++;
      var now = performance.now();
      var dt = now - fpsStart;
      if (dt >= 1000) {
        cameraFps.textContent = Math.round(fpsFrames * 1000 / dt) + ' fps';
        fpsFrames = 0;
        fpsStart = now;
      }
      if (cameraVideo.requestVideoFrameCallback) {
        rvfcId = cameraVideo.requestVideoFrameCallback(tick);
      } else {
        fpsTimer = setTimeout(tick, 1000 / 30);
      }
    };
    if (cameraVideo.requestVideoFrameCallback) {
      rvfcId = cameraVideo.requestVideoFrameCallback(tick);
    } else {
      tick();
    }
  }

  function stopFps() {
    if (rvfcId && cameraVideo.cancelVideoFrameCallback) {
      try { cameraVideo.cancelVideoFrameCallback(rvfcId); } catch (e) { /* ignore */ }
    }
    rvfcId = 0;
    if (fpsTimer) { clearTimeout(fpsTimer); fpsTimer = 0; }
    cameraFps.textContent = '— fps';
  }

  function stopCamera() {
    stopFps();
    if (camStream) {
      camStream.getTracks().forEach(function (t) { t.stop(); });
      camStream = null;
    }
    try { cameraVideo.srcObject = null; } catch (e) { /* ignore */ }
    cameraStatus.textContent = '未启动';
    cameraEmpty.hidden = false;
    cameraRes.textContent = '—';
    cameraStartBtn.disabled = false;
    cameraStopBtn.disabled = true;
    cameraSnap.disabled = true;
  }

  cameraVideo.addEventListener('loadedmetadata', updateCameraInfo);
  cameraVideo.addEventListener('resize', updateCameraInfo);

  cameraMirror.addEventListener('change', function () {
    cameraVideo.classList.toggle('mirrored', cameraMirror.checked);
  });
  cameraVideo.classList.toggle('mirrored', cameraMirror.checked);

  cameraStartBtn.addEventListener('click', startCamera);
  cameraStopBtn.addEventListener('click', stopCamera);
  cameraSelect.addEventListener('change', function () {
    if (camStream) startCamera();
    else refreshCams();
  });

  cameraSnap.addEventListener('click', function () {
    if (!cameraVideo.videoWidth) return;
    var w = cameraVideo.videoWidth;
    var h = cameraVideo.videoHeight;
    var cv = document.createElement('canvas');
    cv.width = w; cv.height = h;
    var cx = cv.getContext('2d');
    if (cameraMirror.checked) {
      cx.translate(w, 0);
      cx.scale(-1, 1);
    }
    cx.drawImage(cameraVideo, 0, 0, w, h);
    cv.toBlob(function (blob) {
      if (!blob) return;
      if (shotUrl) URL.revokeObjectURL(shotUrl);
      shotUrl = URL.createObjectURL(blob);
      cameraImg.src = shotUrl;
      cameraDownload.href = shotUrl;
      cameraShot.hidden = false;
    }, 'image/png');
  });

  refreshCams();

  /* ============================================================
   * 扬声器
   * ============================================================ */
  var spCtx = null;
  var spMaster = null;
  var spNodes = [];
  var spTimers = [];
  var spVolume = 0.35;
  var speakerError = $('speaker-error');
  var volumeInput = $('speaker-volume');
  var volumeOut = $('speaker-volume-out');
  var toneButtons = Array.prototype.slice.call(document.querySelectorAll('.tone'));

  function ensureAudio() {
    if (!spCtx) {
      spCtx = new (window.AudioContext || window.webkitAudioContext)();
      spMaster = spCtx.createGain();
      spMaster.gain.value = spVolume;
      spMaster.connect(spCtx.destination);
    }
    if (spCtx.state === 'suspended') { spCtx.resume(); }
    return spCtx;
  }

  function clearToneState() {
    toneButtons.forEach(function (b) { b.classList.remove('on'); });
  }

  function stopSpeaker() {
    spTimers.forEach(function (t) { clearTimeout(t); });
    spTimers = [];
    spNodes.forEach(function (n) {
      try { if (n.stop) n.stop(); } catch (e) { /* ignore */ }
      try { n.disconnect(); } catch (e) { /* ignore */ }
    });
    spNodes = [];
    clearToneState();
  }

  function beginTone(btn) {
    clearToneState();
    if (btn) btn.classList.add('on');
  }

  function playTone(kind) {
    speakerError.hidden = true;
    stopSpeaker();
    var ac;
    try { ac = ensureAudio(); } catch (e) {
      speakerError.textContent = '浏览器无法启动音频：' + e.message;
      speakerError.hidden = false;
      return;
    }
    beginTone();

    var t0 = ac.currentTime;
    var gain = ac.createGain();
    gain.gain.setValueAtTime(0, t0);
    gain.gain.linearRampToValueAtTime(1, t0 + 0.02);

    var panner = null;
    if (ac.createStereoPanner && kind === 'left') {
      panner = ac.createStereoPanner(); panner.pan.value = -1;
    } else if (ac.createStereoPanner && kind === 'right') {
      panner = ac.createStereoPanner(); panner.pan.value = 1;
    }

    var node;
    var dur = 1.2;
    var cleanupAt = dur + 0.15;

    if (kind === 'noise') {
      dur = 2;
      cleanupAt = 2.2;
      var len = Math.floor(ac.sampleRate * dur);
      var buffer = ac.createBuffer(1, len, ac.sampleRate);
      var data = buffer.getChannelData(0);
      for (var i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
      node = ac.createBufferSource();
      node.buffer = buffer;
      gain.gain.value = 0;
      gain.gain.setValueAtTime(0, t0);
      gain.gain.linearRampToValueAtTime(0.5, t0 + 0.03);
      gain.gain.setValueAtTime(0.5, t0 + dur - 0.1);
      gain.gain.linearRampToValueAtTime(0, t0 + dur);
    } else {
      node = ac.createOscillator();
      node.type = 'sine';
      if (kind === 'low') {
        node.frequency.value = 100;
      } else if (kind === 'high') {
        node.frequency.value = 8000;
      } else if (kind === 'sweep') {
        dur = 3;
        cleanupAt = 3.2;
        node.frequency.setValueAtTime(20, t0);
        node.frequency.exponentialRampToValueAtTime(20000, t0 + dur);
      } else {
        node.frequency.value = 440;
      }
      gain.gain.setValueAtTime(0, t0);
      gain.gain.linearRampToValueAtTime(0.35, t0 + 0.03);
      gain.gain.setValueAtTime(0.35, t0 + dur - 0.08);
      gain.gain.linearRampToValueAtTime(0, t0 + dur);
    }

    if (panner) {
      node.connect(gain);
      gain.connect(panner);
      panner.connect(spMaster);
      spNodes.push(panner);
    } else {
      node.connect(gain);
      gain.connect(spMaster);
    }
    spNodes.push(node, gain);

    node.start(t0);
    node.stop(t0 + dur);

    spTimers.push(setTimeout(function () {
      clearToneState();
    }, cleanupAt * 1000));
  }

  toneButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var kind = btn.dataset.tone;
      if (kind === 'stop') {
        stopSpeaker();
        return;
      }
      playTone(kind);
      btn.classList.add('on');
    });
  });

  volumeInput.addEventListener('input', function () {
    spVolume = Number(volumeInput.value) / 100;
    volumeOut.textContent = volumeInput.value + '%';
    if (spMaster) spMaster.gain.value = spVolume;
  });
  volumeOut.textContent = volumeInput.value + '%';

  /* ============================================================
   * 页面隐藏时释放设备
   * ============================================================ */
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) {
      stopMic();
      stopCamera();
      stopSpeaker();
    }
  });

})();
