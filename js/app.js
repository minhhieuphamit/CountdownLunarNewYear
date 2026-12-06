/* Đồng hồ đếm ngược Tết Nguyên Đán – tự động chuyển năm, xem được bất kỳ năm nào qua ?nam=YYYY */
(function () {
  "use strict";

  var Lunar = window.LunarCalendar;
  var DAY = 864e5;
  var HOUR = 36e5;
  var MIN = 6e4;

  var $ = function (id) { return document.getElementById(id); };
  var el = {
    status: $("status"),
    emoji: $("tet-emoji"),
    title: $("tet-title"),
    date: $("tet-date"),
    wish: $("wish"),
    prev: $("prev-year"),
    next: $("next-year"),
    today: $("today-btn"),
    music: $("music-btn"),
    share: $("share-btn"),
    audio: $("music"),
    list: $("upcoming-list"),
    nums: [$("days"), $("hours"), $("mins"), $("secs")],
    labels: [$("days-text"), $("hours-text"), $("mins-text"), $("secs-text")]
  };

  var LABELS = ["Ngày", "Giờ", "Phút", "Giây"];
  var WISHES = [
    "An khang thịnh vượng · Vạn sự như ý",
    "Sức khỏe dồi dào · Tiền vào như nước",
    "Năm mới bình an · Gia đình hạnh phúc"
  ];

  // Năm do người dùng chọn (null = tự động theo Tết sắp tới)
  var pinnedYear = readYearFromUrl();
  var currentTet = null;
  var lastPhase = null;

  function readYearFromUrl() {
    var params = new URLSearchParams(location.search);
    var y = parseInt(params.get("nam") || params.get("year"), 10);
    return y >= Lunar.MIN_YEAR && y <= Lunar.MAX_YEAR ? y : null;
  }

  function pad(n) { return n < 10 ? "0" + n : String(n); }

  function formatDate(tet) {
    return tet.weekday + ", " + pad(tet.day) + "/" + pad(tet.month) + "/" + tet.year;
  }

  function setText(node, text) {
    if (node.textContent !== text) node.textContent = text;
  }

  function split(ms) {
    ms = Math.max(0, ms);
    return [
      Math.floor(ms / DAY),
      Math.floor((ms % DAY) / HOUR),
      Math.floor((ms % HOUR) / MIN),
      Math.floor((ms % MIN) / 1000)
    ];
  }

  /** Xác định giai đoạn hiện tại so với Tết đang xem. */
  function getPhase(tet, now) {
    if (now < tet.start - DAY) return "countdown";
    if (now < tet.start) return "eve";          // 24 giờ trước Giao thừa
    if (now < tet.start + DAY) return "newyear"; // mùng 1
    if (now < tet.end) return "ending";          // mùng 2 – mùng 3
    return "past";
  }

  function selectTet(now) {
    var tet = pinnedYear ? Lunar.getTet(pinnedYear) : Lunar.getUpcomingTet(now);
    if (!currentTet || currentTet.year !== tet.year) {
      currentTet = tet;
      lastPhase = null;
      renderYear(tet);
    }
    return currentTet;
  }

  function renderYear(tet) {
    var name = "Tết " + tet.name + " " + tet.year;
    setText(el.emoji, tet.emoji);
    setText(el.title, name);
    setText(el.date, formatDate(tet) + " (Dương lịch) · Mùng 1 tháng Giêng năm " + tet.name + " – năm con " + tet.animal);

    el.prev.disabled = tet.year <= Lunar.MIN_YEAR;
    el.next.disabled = tet.year >= Lunar.MAX_YEAR;
    el.today.hidden = !pinnedYear || pinnedYear === Lunar.getUpcomingTet().year;

    var isPast = Date.now() >= tet.end;
    var title = isPast ? name + " (đã qua)" : "Đếm ngược đến " + name;
    var desc = "Còn bao nhiêu ngày nữa đến Tết Nguyên Đán " + tet.name + " " + tet.year +
      " (" + formatDate(tet) + ")? Đồng hồ đếm ngược Tết " + tet.year + ".";
    document.title = title;
    setMeta('meta[name="description"]', desc);
    setMeta('meta[property="og:title"]', title);
    setMeta('meta[property="og:description"]', desc);

    renderUpcoming(tet.year);
  }

  function setMeta(selector, value) {
    var node = document.querySelector(selector);
    if (node) node.setAttribute("content", value);
  }

  function renderUpcoming(activeYear) {
    var first = Lunar.getUpcomingTet().year;
    var html = "";
    for (var y = first; y < first + 6 && y <= Lunar.MAX_YEAR; y++) {
      var t = Lunar.getTet(y);
      html += '<li><a href="?nam=' + y + '" data-year="' + y + '"' +
        (y === activeYear ? ' aria-current="true"' : "") + ">" +
        '<span class="u-emoji" aria-hidden="true">' + t.emoji + "</span>" +
        '<span class="u-name">' + t.name + " " + y + "</span>" +
        '<span class="u-date">' + formatDate(t) + "</span></a></li>";
    }
    el.list.innerHTML = html;
  }

  function tick() {
    var now = Date.now();
    var tet = selectTet(now);
    var phase = getPhase(tet, now);

    if (phase !== lastPhase) {
      lastPhase = phase;
      document.documentElement.setAttribute("data-phase", phase);
      el.wish.hidden = phase !== "newyear";
      if (phase === "newyear") el.wish.textContent = WISHES[tet.year % WISHES.length];
      setText(el.status, {
        countdown: "Đếm ngược đến Tết Nguyên Đán",
        eve: "Sắp đến Giao thừa rồi!",
        newyear: "Chúc Mừng Năm Mới!",
        ending: "Sắp hết Tết rồi!",
        past: "Tết này đã qua được"
      }[phase]);
    }

    if (phase === "newyear") {
      var greet = ["Cung", "Chúc", "Tân", "Xuân"];
      for (var i = 0; i < 4; i++) {
        setText(el.nums[i], "🧧");
        setText(el.labels[i], greet[i]);
      }
      return;
    }

    var parts = phase === "past" ? split(now - tet.start)
      : phase === "ending" ? split(tet.end - now)
      : split(tet.start - now);

    for (var j = 0; j < 4; j++) {
      var txt = j === 0 ? String(parts[0]) : pad(parts[j]);
      setText(el.nums[j], txt);
      if (j === 0) el.nums[0].setAttribute("data-len", String(txt.length));
      setText(el.labels[j], LABELS[j]);
    }
  }

  function goToYear(year) {
    var upcoming = Lunar.getUpcomingTet().year;
    pinnedYear = year === upcoming ? null : year;
    var url = pinnedYear ? "?nam=" + pinnedYear : location.pathname;
    history.replaceState(null, "", url);
    tick();
  }

  el.prev.addEventListener("click", function () { goToYear(currentTet.year - 1); });
  el.next.addEventListener("click", function () { goToYear(currentTet.year + 1); });
  el.today.addEventListener("click", function () { goToYear(Lunar.getUpcomingTet().year); });

  el.list.addEventListener("click", function (e) {
    var a = e.target.closest("a[data-year]");
    if (!a) return;
    e.preventDefault();
    goToYear(parseInt(a.getAttribute("data-year"), 10));
  });

  document.addEventListener("keydown", function (e) {
    if (e.target.closest("input, textarea")) return;
    if (e.key === "ArrowLeft" && !el.prev.disabled) el.prev.click();
    if (e.key === "ArrowRight" && !el.next.disabled) el.next.click();
  });

  // ---- Nhạc Tết ----
  // Tự phát nhạc khi vào trang. Trình duyệt (Chrome, Edge, Safari...) chặn phát nhạc có tiếng
  // khi người xem chưa tương tác với trang; khi đó hiện lời nhắc và bật nhạc ngay ở lần
  // bấm / chạm / gõ phím đầu tiên. Nếu người xem đã chủ động tắt nhạc thì lần sau không tự phát.
  var MUSIC_KEY = "tet-music-off";
  // Các sự kiện trình duyệt coi là "người dùng đã tương tác" (cho phép phát âm thanh)
  var UNLOCK_EVENTS = ["pointerdown", "mousedown", "pointerup", "touchend", "click", "keydown"];
  var hint = $("music-hint");
  var waitingForGesture = false;

  function setMusicState(playing) {
    el.music.setAttribute("aria-pressed", String(playing));
    el.music.textContent = playing ? "🔊 Tắt nhạc" : "🔈 Bật nhạc";
  }

  function rememberMusicOff(off) {
    try {
      if (off) localStorage.setItem(MUSIC_KEY, "1");
      else localStorage.removeItem(MUSIC_KEY);
    } catch (e) { /* chế độ ẩn danh có thể chặn localStorage */ }
  }

  function musicWasTurnedOff() {
    try { return localStorage.getItem(MUSIC_KEY) === "1"; } catch (e) { return false; }
  }

  function playMusic() {
    var p = el.audio.play();
    return p && p.then ? p : Promise.resolve();
  }

  function waitForGesture(on) {
    waitingForGesture = on;
    hint.hidden = !on;
    UNLOCK_EVENTS.forEach(function (type) {
      if (on) document.addEventListener(type, unlockMusic, true);
      else document.removeEventListener(type, unlockMusic, true);
    });
  }

  function unlockMusic(e) {
    // Bấm vào chính nút nhạc thì để nút tự xử lý
    if (e.target && e.target.closest && e.target.closest("#music-btn")) return;
    if (!waitingForGesture || !el.audio.paused) return;
    // Chỉ thôi chờ khi nhạc phát được thật; nếu sự kiện này chưa đủ "quyền" thì chờ sự kiện sau
    playMusic().then(function () { waitForGesture(false); }, function () {});
  }

  el.audio.addEventListener("play", function () { setMusicState(true); });
  el.audio.addEventListener("pause", function () { setMusicState(false); });

  el.music.addEventListener("click", function () {
    waitForGesture(false);
    if (el.audio.paused) {
      rememberMusicOff(false);
      playMusic().catch(function () { setMusicState(false); });
    } else {
      rememberMusicOff(true);
      el.audio.pause();
    }
  });

  if (!musicWasTurnedOff()) {
    playMusic().catch(function () { waitForGesture(true); });
  }

  // ---- Chia sẻ ----
  el.share.addEventListener("click", function () {
    var url = location.origin + location.pathname + (currentTet ? "?nam=" + currentTet.year : "");
    var data = { title: document.title, text: document.title, url: url };
    if (navigator.share) {
      navigator.share(data).catch(function () {});
    } else if (navigator.clipboard) {
      navigator.clipboard.writeText(url).then(function () {
        el.share.textContent = "✓ Đã sao chép liên kết";
        setTimeout(function () { el.share.textContent = "🔗 Chia sẻ"; }, 2000);
      });
    }
  });

  // Cập nhật đúng lúc sang giây mới để đồng hồ không bị trễ/nhảy cóc
  function loop() {
    tick();
    setTimeout(loop, 1000 - (Date.now() % 1000) + 5);
  }
  loop();

  // ---- Hoa mai rơi ----
  (function petals() {
    var canvas = $("petals");
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!canvas.getContext || reduce) return;
    var ctx = canvas.getContext("2d");
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var W, H, items = [];
    var COLORS = ["#ffd54a", "#ffca28", "#ffe082", "#ffb3c1"];

    function resize() {
      W = window.innerWidth;
      H = window.innerHeight;
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function spawn(randomY) {
      return {
        x: Math.random() * W,
        y: randomY ? Math.random() * H : -20,
        r: 4 + Math.random() * 5,
        vy: 0.4 + Math.random() * 0.9,
        vx: -0.3 + Math.random() * 0.6,
        rot: Math.random() * Math.PI * 2,
        vr: -0.02 + Math.random() * 0.04,
        sway: Math.random() * Math.PI * 2,
        color: COLORS[(Math.random() * COLORS.length) | 0]
      };
    }

    function drawFlower(p) {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      for (var i = 0; i < 5; i++) {
        ctx.rotate((Math.PI * 2) / 5);
        ctx.beginPath();
        ctx.ellipse(0, p.r * 0.6, p.r * 0.42, p.r * 0.65, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = "#e65100";
      ctx.beginPath();
      ctx.arc(0, 0, p.r * 0.22, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    function frame() {
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < items.length; i++) {
        var p = items[i];
        p.sway += 0.02;
        p.x += p.vx + Math.sin(p.sway) * 0.4;
        p.y += p.vy;
        p.rot += p.vr;
        if (p.y > H + 20 || p.x < -30 || p.x > W + 30) items[i] = spawn(false);
        drawFlower(items[i]);
      }
      requestAnimationFrame(frame);
    }

    resize();
    window.addEventListener("resize", resize);
    var count = Math.round(Math.min(45, (W * H) / 30000));
    for (var i = 0; i < count; i++) items.push(spawn(true));
    requestAnimationFrame(frame);
  })();
})();
