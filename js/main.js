/* ============================================================
   main.js · 全部交互逻辑
   ------------------------------------------------------------
   · 依赖：data.js（内容数据）、themes.js（主题引擎）
   · 模块：粒子 / 光标 / 入场门 / 打字机 / 音乐 / 照片墙
           / 纪念日 / 翻牌 / 刮刮乐 / 双模式 / 抽签 / 心愿单
   ============================================================ */
(function () {
  "use strict";

  /* ================= 0. 工具 ================= */
  function $(id) { return document.getElementById(id); }
  function pad(n) { return String(n).padStart(2, "0"); }
  function rand(min, max) { return Math.random() * (max - min) + min; }

  var toastEl = $("toast"), toastTimer = null;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove("show"); }, 2600);
  }
  function readLS(key, fallback) {
    try { var v = localStorage.getItem(key); return v === null ? fallback : v; }
    catch (e) { return fallback; }
  }
  function writeLS(key, value) {
    try { localStorage.setItem(key, value); } catch (e) {}
  }
  function particleHue() {
    return { h: parseInt(Theme.cssVar("--heart-hue"), 10), s: Theme.cssVar("--heart-sat") };
  }

  /* ================= 1. 粒子画布（星尘 + 心形 + 爆发） ================= */
  var cv = $("particles"), ctx = cv.getContext("2d");
  var W = 0, H = 0, hue = 335, sat = "88%", parts = [];
  (function () { var c = particleHue(); hue = c.h; sat = c.s; })(); /* 启动即跟随当前主题 */
  function resize() { W = cv.width = innerWidth; H = cv.height = innerHeight; }
  resize();
  window.addEventListener("resize", resize);

  function mkHeart(x, y, boost) {
    return {
      kind: "heart",
      x: x !== undefined ? x : Math.random() * W,
      y: y !== undefined ? y : H + 26,
      s: (Math.random() * 9 + 6) * (boost ? 1.5 : 1),
      vy: -(Math.random() * 0.6 + 0.25) * (boost ? 2.2 : 1),
      vx: (Math.random() - 0.5) * (boost ? 3.2 : 0.5),
      a: Math.random() * 0.5 + 0.2,
      r: Math.random() * Math.PI,
      vr: (Math.random() - 0.5) * 0.05,
      life: 1, burst: !!boost
    };
  }
  for (var i = 0; i < 26; i++) { var p = mkHeart(); p.y = Math.random() * H; parts.push(p); }

  var dusts = [];
  for (var j = 0; j < 60; j++) {
    dusts.push({
      x: Math.random(), y: Math.random(),
      vx: (Math.random() - 0.5) * 0.0004,
      vy: -(Math.random() * 0.0005 + 0.00012),
      r: Math.random() * 1.6 + 0.5,
      tw: Math.random() * Math.PI * 2
    });
  }

  /* 流星（电影感点缀，少量、可回收） */
  var meteors = [];
  function mkMeteor() {
    var left = Math.random() > 0.5;
    return {
      x: left ? Math.random() * W * 0.7 : W - Math.random() * W * 0.1,
      y: Math.random() * H * 0.45,
      vx: left ? rand(1.2, 3) : -rand(1.2, 3),
      vy: rand(0.5, 1.4),
      life: 1
    };
  }
  /* 点击星火（小光点，点缀不喧宾夺主） */
  function mkSpark(x, y) {
    var a = Math.random() * Math.PI * 2;
    var sp = rand(1.2, 3.4);
    return {
      kind: "spark", x: x, y: y,
      vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 1.2,
      r: rand(1, 2.4), life: 1, decay: rand(0.015, 0.035)
    };
  }
  var reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!reducedMotion) {
    setInterval(function () { if (meteors.length < 3) meteors.push(mkMeteor()); }, 3200);
    document.addEventListener("click", function (e) {
      for (var i = 0; i < 8; i++) parts.push(mkSpark(e.clientX, e.clientY));
    });
  }

  function heartPath(c, x, y, s, rot, col, al) {
    c.save();
    c.translate(x, y);
    c.rotate(rot);
    c.scale(s / 16, s / 16);
    c.globalAlpha = al;
    c.beginPath();
    c.moveTo(0, 4);
    c.bezierCurveTo(0, -2, -9, -3, -9, -9);
    c.bezierCurveTo(-9, -15, -3, -16, 0, -11);
    c.bezierCurveTo(3, -16, 9, -15, 9, -9);
    c.bezierCurveTo(9, -3, 0, -2, 0, 4);
    c.closePath();
    c.fillStyle = col;
    c.shadowBlur = 16;
    c.shadowColor = col;
    c.fill();
    c.restore();
  }

  function tick() {
    ctx.clearRect(0, 0, W, H);
    var col = "hsl(" + hue + " " + sat + " 68%)";
    /* 星尘 */
    for (var d = 0; d < dusts.length; d++) {
      var q = dusts[d];
      q.x += q.vx; q.y += q.vy; q.tw += 0.02;
      if (q.y < -0.02) { q.y = 1.02; q.x = Math.random(); }
      if (q.x > 1.02) q.x = -0.02;
      if (q.x < -0.02) q.x = 1.02;
      var alpha = 0.16 + Math.abs(Math.sin(q.tw)) * 0.3;
      ctx.globalAlpha = alpha;
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(q.x * W, q.y * H, q.r, 0, 7);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    /* 流星 */
    for (var mt = meteors.length - 1; mt >= 0; mt--) {
      var M = meteors[mt];
      M.x += M.vx; M.y += M.vy; M.life -= 0.006;
      if (M.life <= 0 || M.x > W + 100 || M.x < -100) { meteors.splice(mt, 1); continue; }
      var tl = 26;
      var mg = ctx.createLinearGradient(M.x, M.y, M.x - M.vx * tl, M.y - M.vy * tl);
      mg.addColorStop(0, col);
      mg.addColorStop(1, "rgba(255,255,255,0)");
      ctx.strokeStyle = mg;
      ctx.lineWidth = 1.6;
      ctx.lineCap = "round";
      ctx.globalAlpha = Math.max(M.life, 0) * 0.85;
      ctx.beginPath();
      ctx.moveTo(M.x, M.y);
      ctx.lineTo(M.x - M.vx * tl, M.y - M.vy * tl);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
    /* 心形氛围粒子 + 点击星火 */
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i];
      if (p.kind === "spark") {
        p.x += p.vx; p.y += p.vy; p.vy += 0.045; p.life -= p.decay;
        ctx.globalAlpha = Math.max(p.life, 0) * 0.9;
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(p.x, p.y, Math.max(0.3, p.r * p.life), 0, 7);
        ctx.fill();
        ctx.globalAlpha = 1;
        continue;
      }
      p.x += p.vx; p.y += p.vy; p.r += p.vr; p.vy *= 0.999;
      if (p.burst) { p.life -= 0.013; p.vy += 0.035; }
      heartPath(ctx, p.x, p.y, p.s, p.r, col, p.a * Math.max(p.life, 0));
    }
    parts = parts.filter(function (p) { return p.y > -60 && p.life > 0; });
    var ambient = parts.filter(function (p) { return p.kind !== "spark" && !p.burst; }).length;
    while (ambient < 26) { var n = mkHeart(); n.y = Math.random() * H; parts.push(n); ambient++; }
    requestAnimationFrame(tick);
  }
  tick();

  function burst(x, y, n) {
    n = n || 36;
    for (var i = 0; i < n; i++) {
      var p = mkHeart(x, y, true);
      p.vy = (Math.random() - 0.75) * 6.5;
      p.a = 0.9;
      parts.push(p);
    }
  }

  /* 主题变化 → 粒子换色 */
  document.addEventListener("yule:themechange", function () {
    var c = particleHue();
    hue = c.h; sat = c.s;
  });

  /* ================= 2. 自定义光标 ================= */
  if (matchMedia("(hover: hover)").matches) {
    var cur = $("cur"), ring = $("curRing");
    var mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my;
    document.addEventListener("mousemove", function (e) {
      mx = e.clientX; my = e.clientY;
      cur.style.left = mx + "px"; cur.style.top = my + "px";
    });
    (function loop() {
      rx += (mx - rx) * 0.16; ry += (my - ry) * 0.16;
      ring.style.left = rx + "px"; ring.style.top = ry + "px";
      requestAnimationFrame(loop);
    })();
    document.addEventListener("mouseover", function (e) {
      var t = e.target.closest("button,.card,.switch,input,.sc-stack,.photo-frame,.wish-card,.iconbtn,.theme-toggle,.wish-tag");
      ring.classList.toggle("hot", !!t);
    });
  }

  /* ================= 3. 入场门 ================= */
  var gate = $("gate");
  function unlock(e) {
    gate.classList.add("gone");
    document.body.classList.remove("locked");
    burst(e && e.clientX ? e.clientX : innerWidth / 2, e && e.clientY ? e.clientY : innerHeight / 2, 60);
    setTimeout(startType, 700);
    toast("欢迎回家。接下来的内容，只属于你们。");
    /* 进门后的下滑引导提示（停留几秒后自动淡出） */
    var cue = $("scrollCue");
    cue.classList.add("show");
    setTimeout(function () { cue.classList.remove("show"); }, 7000);
  }
  $("gateEnter").addEventListener("click", function (e) { unlock(e); });

  /* ================= 4. 打字机 ================= */
  var li = 0, ci = 0, del = false, typingStarted = false;
  function startType() {
    if (typingStarted) return;
    typingStarted = true;
    var el = $("typed");
    (function t() {
      var s = lines[li];
      el.textContent = del ? s.slice(0, --ci) : s.slice(0, ++ci);
      var d = del ? 34 : 74;
      if (!del && ci === s.length) { d = 2000; del = true; }
      else if (del && ci === 0) { del = false; li = (li + 1) % lines.length; d = 300; }
      setTimeout(t, d);
    })();
  }

  /* ================= 5. Reveal 观察器 ================= */
  var io = new IntersectionObserver(function (es) {
    for (var i = 0; i < es.length; i++) {
      if (es[i].isIntersecting) es[i].target.classList.add("in");
    }
  }, { threshold: 0.15 });
  var reveals = document.querySelectorAll(".reveal");
  for (var r = 0; r < reveals.length; r++) io.observe(reveals[r]);

  /* ================= 5.5 顶部滚动进度条 ================= */
  var sb = $("scrollbar");
  function updateScrollbar() {
    var h = document.documentElement.scrollHeight - innerHeight;
    var p = h > 0 ? (window.scrollY || document.documentElement.scrollTop) / h : 0;
    sb.style.transform = "scaleX(" + Math.min(1, Math.max(0, p)) + ")";
  }
  document.addEventListener("scroll", updateScrollbar, { passive: true });
  window.addEventListener("resize", updateScrollbar);
  updateScrollbar();

  /* ================= 6. 主题切换按钮 ================= */
  var themeLabel = $("themeLabel");
  function themeLabels() {
    themeLabel.textContent = Theme.current === "gold" ? "金色剧场" : "玫瑰梦境";
  }
  themeLabels();
  $("themeToggle").addEventListener("click", function () {
    Theme.toggle();
  });
  document.addEventListener("yule:themechange", function (e) {
    themeLabels();
    burst(innerWidth / 2, innerHeight * 0.4, 44);
    toast(e.detail.theme === "gold" ? "金色剧场 · 已切换" : "玫瑰梦境 · 已切换");
  });

  /* ================= 7. 音乐播放器 ================= */
  var audio = $("audioPlayer");
  var curTrack = 0, isPlaying = false;
  var mpTitle = $("mpTitle"), mpArtist = $("mpArtist"), mpBar = $("mpBar");
  var mpTime = $("mpTime"), mpSpec = $("mpSpec");
  var audioCtx = null, analyser = null, freqData = null, specOK = false;

  function initSpectrum() {
    if (audioCtx) return;
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      audioCtx = new AC();
      var src = audioCtx.createMediaElementSource(audio);
      analyser = audioCtx.createAnalyser();
      analyser.fftSize = 64;
      src.connect(analyser);
      analyser.connect(audioCtx.destination);
      freqData = new Uint8Array(analyser.frequencyBinCount);
      specOK = true;
    } catch (e) {
      /* 外链音源不允许跨域分析时静默降级：隐藏频谱 */
      specOK = false;
      mpSpec.style.display = "none";
    }
  }
  function drawSpectrum() {
    if (!specOK || !isPlaying) return;
    analyser.getByteFrequencyData(freqData);
    var c = mpSpec.getContext("2d");
    var cw = mpSpec.width, ch = mpSpec.height;
    c.clearRect(0, 0, cw, ch);
    var bars = 26, bw = cw / bars;
    var col = Theme.cssVar("--accent");
    for (var i = 0; i < bars; i++) {
      var v = freqData[i] / 255;
      var bh = Math.max(2, v * ch * 0.9);
      c.globalAlpha = 0.28 + v * 0.6;
      c.fillStyle = col;
      c.fillRect(i * bw + bw * 0.22, ch - bh, bw * 0.56, bh);
    }
    c.globalAlpha = 1;
    requestAnimationFrame(drawSpectrum);
  }

  function loadTrack(i) {
    curTrack = (i + playlist.length) % playlist.length;
    audio.src = playlist[curTrack].url;
    mpTitle.textContent = playlist[curTrack].title;
    mpArtist.textContent = playlist[curTrack].artist;
    if (isPlaying) audio.play().catch(function () {});
  }
  function togglePlay() {
    initSpectrum();
    if (audioCtx && audioCtx.state === "suspended") audioCtx.resume().catch(function () {});
    if (!audio.src) loadTrack(0);
    if (isPlaying) {
      audio.pause(); isPlaying = false;
      $("playIcon").innerHTML = '<path d="M8 5v14l11-7z" />';
    } else {
      audio.volume = 0.5;
      audio.play().then(function () {
        isPlaying = true;
        $("playIcon").innerHTML = '<path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z" />';
        drawSpectrum();
      }).catch(function () {
        toast("这首可能失效了，去 js/data.js 的 playlist 换一首。");
      });
    }
  }
  $("mpIcon").addEventListener("click", togglePlay);
  $("mpPlay").addEventListener("click", togglePlay);
  $("mpPrev").addEventListener("click", function () { loadTrack(curTrack - 1); if (isPlaying) audio.play().catch(function () {}); });
  $("mpNext").addEventListener("click", function () { loadTrack(curTrack + 1); if (isPlaying) audio.play().catch(function () {}); });
  $("mpMini").addEventListener("click", function () { $("musicPlayer").classList.add("hidden"); });
  $("musicToggle").addEventListener("click", function () { $("musicPlayer").classList.remove("hidden"); });
  audio.addEventListener("timeupdate", function () {
    if (audio.duration) {
      mpBar.style.width = (audio.currentTime / audio.duration * 100) + "%";
      mpTime.textContent = Math.floor(audio.currentTime / 60) + ":" + pad(Math.floor(audio.currentTime % 60)) + " / " + Math.floor(audio.duration / 60) + ":" + pad(Math.floor(audio.duration % 60));
    }
  });
  audio.addEventListener("ended", function () { loadTrack(curTrack + 1); audio.play().catch(function () {}); });
  audio.addEventListener("error", function () {
    if (isPlaying) { isPlaying = false; $("playIcon").innerHTML = '<path d="M8 5v14l11-7z" />'; }
  });

  /* 静音（右上角常驻） */
  var muteBtn = $("muteBtn"), muteIcon = $("muteIcon");
  var muted = readLS("yule_mute", "0") === "1";
  function applyMute() {
    audio.muted = muted;
    muteBtn.setAttribute("aria-checked", muted ? "true" : "false");
    muteIcon.innerHTML = muted
      ? '<path d="M3 9v6h4l5 5V4L7 9H3z"/><path d="M16 9l6 6M22 9l-6 6"/>'
      : '<path d="M3 9v6h4l5 5V4L7 9H3z"/><path d="M16 8a5 5 0 0 1 0 8"/><path d="M18.5 5.5a9 9 0 0 1 0 13"/>';
  }
  applyMute();
  muteBtn.addEventListener("click", function () {
    muted = !muted;
    writeLS("yule_mute", muted ? "1" : "0");
    applyMute();
    toast(muted ? "已静音" : "声音回来了");
  });

  /* ================= 8. 照片墙 + Lightbox ================= */
  var frames = Array.prototype.slice.call(document.querySelectorAll(".photo-frame"));
  var lb = $("lightbox"), lbImg = $("lbImg"), lbDate = $("lbDate");
  var lbIndex = 0;
  function openLB(i) {
    lbIndex = (i + frames.length) % frames.length;
    var img = frames[lbIndex].querySelector("img");
    lbImg.src = img.src;
    lbDate.textContent = frames[lbIndex].getAttribute("data-date") || "";
    lb.classList.add("show");
  }
  function closeLB() { lb.classList.remove("show"); }
  function navLB(dir) {
    openLB(lbIndex + dir);
    var e = { clientX: innerWidth / 2, clientY: innerHeight / 2 };
    burst(e.clientX, e.clientY, 14);
  }
  frames.forEach(function (fr, i) {
    fr.addEventListener("click", function (e) {
      openLB(i);
      burst(e.clientX, e.clientY, 18);
    });
  });
  $("lbClose").addEventListener("click", closeLB);
  $("lbPrev").addEventListener("click", function () { navLB(-1); });
  $("lbNext").addEventListener("click", function () { navLB(1); });
  lb.addEventListener("click", function (e) { if (e.target === lb) closeLB(); });
  document.addEventListener("keydown", function (e) {
    if (!lb.classList.contains("show")) return;
    if (e.key === "Escape") closeLB();
    if (e.key === "ArrowLeft") navLB(-1);
    if (e.key === "ArrowRight") navLB(1);
  });

  /* 照片 3D 倾斜（仅桌面 hover 设备） */
  if (matchMedia("(hover: hover)").matches) {
    frames.forEach(function (fr) {
      fr.addEventListener("mousemove", function (e) {
        var r = fr.getBoundingClientRect();
        var dx = (e.clientX - r.left) / r.width - 0.5;
        var dy = (e.clientY - r.top) / r.height - 0.5;
        fr.style.transform = "perspective(900px) rotateY(" + (dx * 6) + "deg) rotateX(" + (-dy * 6) + "deg)";
      });
      fr.addEventListener("mouseleave", function () {
        fr.style.transform = "perspective(900px) rotateX(0) rotateY(0)";
      });
    });
  }

  /* ================= 9. 纪念日计时器 ================= */
  var moments = [];
  try { moments = JSON.parse(readLS(CONFIG.storage.moments, "[]")) || []; } catch (e) { moments = []; }
  /* 确保"在一起 · 2025-08-28"始终存在并显示天数 */
  var hasTogether = moments.some(function (m) { return m.name === "在一起"; });
  if (!hasTogether) moments.unshift({ name: "在一起", date: "2025-08-28" });
  if (moments[0] && moments[0].name !== "在一起") {
    moments.unshift({ name: "在一起", date: "2025-08-28" });
  }

  function saveMoments() { writeLS(CONFIG.storage.moments, JSON.stringify(moments)); }
  function yearProgress(dateStr) {
    var st = new Date(dateStr + "T00:00:00");
    var days = (Date.now() - st.getTime()) / 864e5;
    var frac = Math.min(1, Math.max(0, (days % 365.25) / 365.25));
    return { days: Math.max(0, Math.floor(days)), frac: days < 0 ? 0 : frac };
  }
  function renderMoments() {
    var grid = $("momentsGrid");
    grid.innerHTML = "";
    var C = 2 * Math.PI * 33;
    /* 标题里的天数："我们已经一起相爱了 X 天" */
    var m0 = moments.filter(function (m) { return m.name === "在一起"; })[0] || moments[0];
    if (m0) $("loveDays").textContent = yearProgress(m0.date).days.toLocaleString() + " 天";
    moments.forEach(function (m, i) {
      var yp = yearProgress(m.date);
      var el = document.createElement("div");
      el.className = "moment-card";
      el.innerHTML =
        '<div class="moment-ring">' +
        '<svg viewBox="0 0 74 74"><circle class="ring-bg" cx="37" cy="37" r="33"/><circle class="ring-fg" cx="37" cy="37" r="33" stroke-dasharray="' + C + '" stroke-dashoffset="' + (C * (1 - yp.frac)).toFixed(1) + '"/></svg>' +
        '<div class="ring-num">第 ' + (Math.floor(yp.days / 365.25) + 1) + ' 年</div></div>' +
        '<div class="moment-meta"><div class="moment-name">' + m.name + '</div>' +
        '<div class="moment-days">' + yp.days.toLocaleString() + ' 天 · 始于 ' + m.date + '</div></div>' +
        '<button class="moment-del" aria-label="删除纪念日" data-i="' + i + '"><svg viewBox="0 0 24 24"><path d="M6 7h12M10 7V5h4v2m-6 0l1 12h6l1-12"/></svg></button>';
      grid.appendChild(el);
    });
    grid.querySelectorAll(".moment-del").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var idx = parseInt(btn.getAttribute("data-i"), 10);
        moments.splice(idx, 1);
        saveMoments(); renderMoments();
        toast("纪念日已移除。");
      });
    });
  }
  renderMoments();
  setInterval(renderMoments, 1000); /* 天数随秒更新 */

  /* 添加纪念日弹窗（低调入口：＋ 添加纪念日） */
  var momentModal = $("momentModal");
  function closeMomentModal() { momentModal.hidden = true; }
  $("momentAddBtn").addEventListener("click", function () {
    $("momentName").value = "";
    $("momentDate").value = "";
    momentModal.hidden = false;
    setTimeout(function () { $("momentName").focus(); }, 80);
  });
  $("momentAdd").addEventListener("click", function () {
    var name = $("momentName").value.trim();
    var date = $("momentDate").value;
    if (!name || !date) { toast("填上纪念日的名字和日期。"); return; }
    moments.push({ name: name, date: date });
    saveMoments(); renderMoments();
    closeMomentModal();
    toast("纪念日已加入，开始倒数吧。");
  });
  $("momentCancel").addEventListener("click", closeMomentModal);
  momentModal.addEventListener("click", function (e) { if (e.target === momentModal) closeMomentModal(); });

  /* 亲亲彩蛋：基于"在一起"纪念日估算 */
  setInterval(function () {
    var m0 = moments.filter(function (m) { return m.name === "在一起"; })[0] || moments[0];
    if (m0) {
      var days = yearProgress(m0.date).days;
      $("kissStats").innerHTML = "* 按每天保底 8 个亲亲估算，已累计 <b>" + (days * 8).toLocaleString() + "</b> 个（欠的请尽快补上）";
    }
  }, 1000);

  /* ================= 10. 翻牌卡 ================= */
  var deck = $("deck");
  cards.forEach(function (c, i) {
    var el = document.createElement("div");
    el.className = "card";
    el.innerHTML = '<div class="inner"><div class="face front"><div class="q">' + c.q + '</div><div class="t">' + c.t + '</div></div><div class="face back">' + c.m + '</div></div>';
    el.addEventListener("click", function (e) {
      el.classList.toggle("flip");
      if (el.classList.contains("flip")) burst(e.clientX, e.clientY, 14);
    });
    deck.appendChild(el);
  });

  /* ================= 11. 刮刮乐 · 扇形摊开，点击抽选后刮开 ================= */
  var scTrack = $("scTrack");
  var scInd = $("scInd");
  var scStack = $("scStack");
  var scAgain = $("scAgain");
  var SCRATCH_REVEAL = 0.42; /* 刮开阈值：刮掉约 4 成就自动揭晓 */
  var SCRATCH_BRUSH = 30;    /* 刮笔半径 */
  var SCRATCH_N = scratchLines.length;
  var mode = "fan";          /* 'fan' 扇形待选 | 'picked' 已抽出一张 */
  var pickedIndex = 0;

  function paintScCoating(card, cv, ctx) {
    /* offsetWidth/offsetHeight 是布局尺寸，不受 transform 旋转/缩放过渡影响，
       避免点击瞬间 getBoundingClientRect 拿到中间态导致画布分辨率错乱、涂层文字模糊错位 */
    var w = card.offsetWidth, h = card.offsetHeight;
    if (w < 10 || h < 10) return;
    cv.width = w; cv.height = h;
    var g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, Theme.cssVar("--accent-deep"));
    g.addColorStop(0.5, Theme.cssVar("--accent"));
    g.addColorStop(1, Theme.cssVar("--accent-3"));
    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    var shine = ctx.createLinearGradient(w * 0.2, 0, w * 0.9, h);
    shine.addColorStop(0, "rgba(255,255,255,0)");
    shine.addColorStop(0.5, "rgba(255,255,255,0.28)");
    shine.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = shine;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "rgba(10,6,16,0.72)";
    ctx.font = '700 17px "Noto Serif SC","Songti SC",serif';
    ctx.textAlign = "center";
    ctx.fillText("用 力 刮 开 我", w / 2, h / 2 - 4);
    ctx.font = '400 11px "Noto Serif SC",serif';
    ctx.fillStyle = "rgba(10,6,16,0.5)";
    ctx.fillText("（这句话本身就有问题）", w / 2, h / 2 + 18);
    ctx.globalCompositeOperation = "destination-out";
  }

  var scCards = scratchLines.map(function (text, i) {
    var card = document.createElement("div");
    card.className = "sc-card";
    card.dataset.i = i;
    var msg = document.createElement("div");
    msg.className = "scratch-msg";
    var cv = document.createElement("canvas");
    cv.style.display = "none"; /* 扇形待选时只显示编号，不需要涂层 */
    card.appendChild(msg);
    card.appendChild(cv);
    scTrack.appendChild(card);

    var ctx = cv.getContext("2d");
    var drawing = false;
    var lastXY = null; /* 上一个落点，用来把笔迹连成线 */

    /* 扇形待选：点哪张就抽哪张 */
    card.addEventListener("click", function () {
      if (skipTap) return; /* 刚滑过，不算点击 */
      if (mode === "fan") { pickedIndex = i; mode = "picked"; layoutPicked(i); }
    });

    function pos(e) {
      var r = cv.getBoundingClientRect();
      var p = e.touches ? e.touches[0] : e;
      /* 卡片放大动画期间 rect 是缩放中尺寸，而画布分辨率是按布局尺寸设的，
         这里按比例换算回画布坐标，否则刚点开就刮会整体错位 */
      var k = r.width > 0 ? cv.offsetWidth / r.width : 1;
      return [(p.clientX - r.left) * k, (p.clientY - r.top) * k];
    }
    function at(e) {
      var xy = pos(e);
      /* 显式不透明填充：paintScCoating 末尾把 fillStyle 留成了半透明深色，
         若不覆盖，destination-out 每次只擦 50% 涂层，刮起来会非常费劲 */
      ctx.fillStyle = "rgba(255,255,255,1)";
      ctx.strokeStyle = "rgba(255,255,255,1)";
      ctx.lineWidth = SCRATCH_BRUSH * 2;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      /* 和上一个点连成一条线：手指/鼠标移动快时事件稀疏，只画圆点会刮出一道道空洞 */
      if (lastXY) {
        ctx.beginPath();
        ctx.moveTo(lastXY[0], lastXY[1]);
        ctx.lineTo(xy[0], xy[1]);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(xy[0], xy[1], SCRATCH_BRUSH, 0, 7);
      ctx.fill();
      lastXY = xy;
      if (Math.random() < 0.2) {
        burst(e.touches ? e.touches[0].clientX : e.clientX, e.touches ? e.touches[0].clientY : e.clientY, 2);
      }
    }
    function check() {
      var d = ctx.getImageData(0, 0, cv.width, cv.height).data;
      var c = 0;
      for (var i2 = 3; i2 < d.length; i2 += 40) if (d[i2] < 40) c++;
      if (c / (d.length / 40) > SCRATCH_REVEAL && !cv.dataset.done) {
        cv.dataset.done = 1;
        cv.style.transition = "opacity 0.8s";
        cv.style.opacity = 0;
        toast("看吧，你也不是什么正经人 😏");
        var r = cv.getBoundingClientRect();
        burst(r.left + r.width / 2, r.top + r.height / 2, 60);
      }
    }
    cv.addEventListener("mousedown", function (e) { drawing = true; lastXY = null; at(e); });
    cv.addEventListener("touchstart", function (e) { drawing = true; lastXY = null; at(e); e.preventDefault(); }, { passive: false });
    cv.addEventListener("mousemove", function (e) { if (drawing) at(e); });
    cv.addEventListener("touchmove", function (e) { if (drawing) { at(e); e.preventDefault(); } }, { passive: false });
    cv.addEventListener("mouseup", function () { if (drawing) { drawing = false; lastXY = null; check(); } });
    cv.addEventListener("touchend", function () { if (drawing) { drawing = false; lastXY = null; check(); } });
    cv.addEventListener("mouseleave", function () { if (drawing) { drawing = false; lastXY = null; check(); } });
    return { card: card, cv: cv, ctx: ctx, msg: msg, text: text };
  });

  /* 封面流：中间一张完整可点，两侧斜插退远；左右滑动换一张 */
  var fanCur = 0;
  var skipTap = false; /* 刚滑动过，紧接着的 click 不算点选 */

  function fanOffset(i) {
    var d = i - fanCur;
    var n = SCRATCH_N;
    if (d > n / 2) d -= n;
    if (d < -n / 2) d += n;
    return d;
  }

  function applyFan(instant) {
    var off = innerWidth < 768 ? 104 : 158; /* 小屏收窄横移，避免侧卡被裁得太狠 */
    scCards.forEach(function (s, i) {
      var d = fanOffset(i);
      var ad = Math.abs(d);
      s.card.style.transition = instant ? "none" : "";
      s.card.style.display = ad > 3 ? "none" : "";
      s.card.style.pointerEvents = d === 0 ? "auto" : "none";
      s.card.style.zIndex = String(100 - ad);
      s.card.style.opacity = ad > 2 ? 0 : String(Math.max(0.3, 1 - ad * 0.34).toFixed(2));
      var sc = Math.max(0.66, 1 - ad * 0.14);
      s.card.style.transform =
        "translate(-50%, 0) translate(" + (d * off).toFixed(1) + "px," + (ad * 14).toFixed(1) + "px) rotate(" +
        (d * 5).toFixed(2) + "deg) scale(" + sc.toFixed(3) + ")";
    });
    if (mode === "fan") {
      scInd.textContent = "第 " + (fanCur + 1) + " / " + SCRATCH_N + " 张 · 左右滑动换一张，点中间那张抽出来刮";
    }
  }

  function layoutFan() {
    scCards.forEach(function (s, i) {
      s.cv.style.display = "none";
      s.msg.innerHTML = s.cv.dataset.done
        ? "第 " + (i + 1) + " 张<br><span class='sc-done'>已 刮 开</span>"
        : "第 " + (i + 1) + " 张<br>点开我";
    });
    applyFan(false);
    scAgain.classList.remove("show");
  }

  /* 抽出一张：选中卡放大居中可刮，其余退后堆叠 */
  function layoutPicked(i) {
    scCards.forEach(function (s, j) {
      if (j === i) {
        s.card.style.transform = "translate(-50%, 0) rotate(0) scale(1)";
        s.card.style.zIndex = 60;
        s.card.style.opacity = 1;
        s.card.style.pointerEvents = "auto";
        s.msg.innerHTML = s.text;
        if (s.cv.dataset.done) {
          /* 已刮开的卡：直接给结果，不再盖涂层 */
          s.cv.style.display = "none";
        } else {
          s.cv.style.display = "block";
          paintScCoating(s.card, s.cv, s.ctx);
        }
      } else {
        s.card.style.transform = "translate(-50%, 0) rotate(0) scale(0.86)";
        s.card.style.zIndex = 10;
        s.card.style.opacity = 0.42;
        s.card.style.pointerEvents = "none";
        s.card.style.display = "none"; /* 抽卡态只留这一张，避免下层编号透出来 */
        s.cv.style.display = "none";
      }
    });
    scInd.textContent = scCards[i].cv.dataset.done
      ? "第 " + (i + 1) + " / " + SCRATCH_N + " 张 · 这张已经刮开了"
      : "第 " + (i + 1) + " / " + SCRATCH_N + " 张 · 刮开约 4 成揭晓";
    scAgain.classList.add("show");
  }

  /* 换一张：回到封面流 */
  scAgain.addEventListener("click", function () { mode = "fan"; layoutFan(); });

  /* 封面流里左右拖动换卡 */
  var fanDrag = null;
  function stepFan(dir) {
    fanCur = (fanCur + dir + SCRATCH_N) % SCRATCH_N;
    applyFan(false);
  }
  scStack.addEventListener("pointerdown", function (e) {
    if (mode !== "fan") return;
    fanDrag = { x: e.clientX, y: e.clientY, moved: 0, done: false };
  });
  scStack.addEventListener("pointermove", function (e) {
    if (!fanDrag || fanDrag.done) return;
    var dx = e.clientX - fanDrag.x;
    if (Math.abs(dx) > Math.abs(e.clientY - fanDrag.y) && Math.abs(dx) > 42) {
      stepFan(dx < 0 ? 1 : -1);
      fanDrag.done = true;
      skipTap = true;
      setTimeout(function () { skipTap = false; }, 300);
    }
  });
  function endFanDrag() { fanDrag = null; }
  scStack.addEventListener("pointerup", endFanDrag);
  scStack.addEventListener("pointercancel", endFanDrag);

  layoutFan();

  var scHint = $("scHint");
  if (scHint) scHint.textContent = SCRATCH_N + " 张卡，" + SCRATCH_N + " 句骚话——刮开之前别让好奇心咬你。";

  /* 判断涂层是否被刮过（出现透明像素）：已刮的卡不重涂，避免换主题时盖住刮痕 */
  function scTouched(s) {
    var d = s.ctx.getImageData(0, 0, s.cv.width, s.cv.height).data;
    for (var i2 = 3; i2 < d.length; i2 += 200) if (d[i2] < 240) return true;
    return false;
  }

  /* 主题切换 / 窗口变化：重新上色正在刮的涂层（仅限未被刮过、未刮开的卡） */
  document.addEventListener("yule:themechange", function () {
    scCards.forEach(function (s) { if (s.cv.style.display !== "none" && !s.cv.dataset.done && !scTouched(s)) paintScCoating(s.card, s.cv, s.ctx); });
  });
  window.addEventListener("resize", function () {
    if (mode === "fan") layoutFan(); else layoutPicked(pickedIndex);
    scCards.forEach(function (s) { if (s.cv.style.display !== "none" && !s.cv.dataset.done && !scTouched(s)) paintScCoating(s.card, s.cv, s.ctx); });
  });

  /* ================= 12. 双模式（正人君子 / 脸红心跳） ================= */
  var box = $("hotbox");
  function paint(arr) {
    box.innerHTML = "";
    arr.forEach(function (txt, i) {
      var el = document.createElement("div");
      el.className = "line";
      el.innerHTML = txt;
      box.appendChild(el);
      setTimeout(function () { el.classList.add("show"); }, 90 * i + 50);
    });
  }
  paint(soft);
  var sw = $("sw"), swtxt = $("swtxt");
  sw.addEventListener("click", function (e) {
    var on = sw.classList.toggle("on");
    document.body.classList.toggle("hot", on);
    swtxt.textContent = on ? "目前：脸红心跳模式" : "目前：正人君子模式";
    paint(on ? hot : soft);
    if (on) {
      burst(e.clientX, e.clientY, 46);
      toast("这就受不了了？后面还有呢。");
    }
  });

  /* ================= 13. 抽签机 ================= */
  var slot = $("slot");
  $("roll").addEventListener("click", function (e) {
    slot.classList.add("rolling");
    var n = 0;
    var iv = setInterval(function () {
      slot.innerHTML = fates[Math.floor(Math.random() * fates.length)];
      if (++n > 13) {
        clearInterval(iv);
        slot.classList.remove("rolling");
        burst(e.clientX, e.clientY, 34);
      }
    }, 70);
  });

  /* ================= 14. 心愿单 ================= */
  var wishes = [];
  try { wishes = JSON.parse(readLS(CONFIG.storage.wishes, "[]")) || []; } catch (e) { wishes = []; }
  var pendingWish = null;

  function saveWishes() { writeLS(CONFIG.storage.wishes, JSON.stringify(wishes)); }
  function renderWishes() {
    var wall = $("wishWall");
    wall.innerHTML = "";
    if (!wishes.length) {
      var empty = document.createElement("div");
      empty.className = "wish-empty";
      empty.innerHTML = "心愿单还空着。<br>想到什么，就写下来——剩下的交给我。";
      wall.appendChild(empty);
    } else {
      wishes.forEach(function (w, i) {
        var el = document.createElement("div");
        el.className = "wish-card" + (w.done ? " done" : "");
        el.innerHTML =
          '<div class="wish-num">WISH #' + pad(i + 1) + '</div>' +
          '<div class="wish-text">' + w.text + '</div>' +
          '<div class="wish-pay">我愿以 <b>' + w.pay + '</b> 作为回报</div>' +
          '<div class="wish-actions">' +
          '<button class="wish-tag" data-i="' + i + '" data-act="done"><svg viewBox="0 0 24 24"><path d="M5 12l5 5L20 6"/></svg>' + (w.done ? "已兑现" : "标记已兑现") + '</button>' +
          '<button class="wish-del" data-i="' + i + '" data-act="del" aria-label="删除心愿"><svg viewBox="0 0 24 24"><path d="M6 7h12M10 7V5h4v2m-6 0l1 12h6l1-12"/></svg></button>' +
          '</div>';
        wall.appendChild(el);
      });
    }
    var done = wishes.filter(function (w) { return w.done; }).length;
    $("wishCount").textContent = wishes.length;
    $("wishDoneCount").textContent = done;
  }
  renderWishes();

  $("wishBtn").addEventListener("click", function () {
    var v = $("wishInput").value.trim();
    if (!v) { toast("先把心愿写下来吧。"); return; }
    pendingWish = v;
    $("wishRewardText").innerHTML = "这个心愿：<b>" + v + "</b><br>你愿意以什么作为回报？";
    $("wishReward").hidden = false;
    $("rewardInput").value = "";
    $("rewardInput").focus();
  });
  $("rewardBtn").addEventListener("click", function () {
    var pay = $("rewardInput").value.trim();
    if (!pendingWish) return;
    if (!pay) { toast("回报可不能空着——不然我拿什么跟你换？"); return; }
    wishes.push({ text: pendingWish, pay: pay, done: false });
    saveWishes(); renderWishes();
    $("wishInput").value = ""; $("wishReward").hidden = true; pendingWish = null;
    burst(innerWidth / 2, innerHeight * 0.55, 40);
    toast("心愿已收下，我会认真兑现。");
  });
  $("rewardCancel").addEventListener("click", function () {
    $("wishReward").hidden = true; pendingWish = null;
    toast("没想好就再想想。");
  });
  $("wishWall").addEventListener("click", function (e) {
    var btn = e.target.closest("[data-act]");
    if (!btn) return;
    var idx = parseInt(btn.getAttribute("data-i"), 10);
    if (btn.getAttribute("data-act") === "done") {
      wishes[idx].done = !wishes[idx].done;
      saveWishes(); renderWishes();
      toast(wishes[idx].done ? "已兑现，说到做到。" : "取消兑现。");
    } else if (btn.getAttribute("data-act") === "del") {
      wishes.splice(idx, 1);
      saveWishes(); renderWishes();
      toast("心愿已移除。");
    }
  });

  /* ================= 15. 终章 ================= */
  $("yes").addEventListener("click", function () {
    for (var i = 0; i < 7; i++) {
      setTimeout(function () { burst(Math.random() * innerWidth, innerHeight * 0.75, 34); }, i * 140);
    }
    toast("成交。这辈子退货窗口已关闭 ❤️");
  });
  var noBtn = $("no"), dodge = 0;
  function runAway() {
    dodge++;
    if (dodge > 5) {
      noBtn.textContent = "不，我永不服输！😔";
      noBtn.style.transform = "none";
      return;
    }
    noBtn.style.transform = "translate(" + (Math.random() - 0.5) * 240 + "px," + (Math.random() - 0.5) * 100 + "px) rotate(" + (Math.random() - 0.5) * 20 + "deg)";
  }
  noBtn.addEventListener("mouseenter", runAway);
  noBtn.addEventListener("click", function () { runAway(); toast("这个选项是装饰用的 😏"); });

  /* 长按名字彩蛋 */
  var nameEl = document.querySelector(".name"), holdTimer = null;
  nameEl.addEventListener("mousedown", function () {
    holdTimer = setTimeout(function () {
      toast("彩蛋：我把你的名字写进了标题栏，每天都能看见。");
      document.title = "刘雅雯 ❤️ 我想你了";
      for (var i = 0; i < 5; i++) setTimeout(function () { burst(innerWidth / 2, innerHeight / 2, 44); }, i * 160);
    }, 1200);
  });
  nameEl.addEventListener("mouseup", function () { clearTimeout(holdTimer); });
  nameEl.addEventListener("mouseleave", function () { clearTimeout(holdTimer); });
})();
