/**
 * Âm lịch Việt Nam – tính ngày Tết Nguyên Đán cho bất kỳ năm nào.
 *
 * Dựa trên thuật toán thiên văn của Hồ Ngọc Đức (https://www.informatik.uni-leipzig.de/~duc/amlich/),
 * dùng múi giờ Việt Nam (UTC+7). Kết quả đúng với lịch Việt Nam (khác lịch Trung Quốc ở một số năm,
 * ví dụ 1985, 2007, 2030...).
 *
 * Dùng được cả trên trình duyệt (window.LunarCalendar) lẫn Node.js (module.exports).
 */
(function (root) {
  "use strict";

  var PI = Math.PI;
  var TIME_ZONE = 7; // UTC+7
  var INT = Math.floor;

  var CAN = ["Giáp", "Ất", "Bính", "Đinh", "Mậu", "Kỷ", "Canh", "Tân", "Nhâm", "Quý"];
  var CHI = ["Tý", "Sửu", "Dần", "Mão", "Thìn", "Tỵ", "Ngọ", "Mùi", "Thân", "Dậu", "Tuất", "Hợi"];
  var CON_GIAP = ["Chuột", "Trâu", "Hổ", "Mèo", "Rồng", "Rắn", "Ngựa", "Dê", "Khỉ", "Gà", "Chó", "Lợn"];
  var EMOJI = ["🐭", "🐃", "🐯", "🐱", "🐲", "🐍", "🐴", "🐐", "🐵", "🐓", "🐶", "🐷"];
  var THU = ["Chủ Nhật", "Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy"];

  function jdFromDate(dd, mm, yy) {
    var a = INT((14 - mm) / 12);
    var y = yy + 4800 - a;
    var m = mm + 12 * a - 3;
    var jd = dd + INT((153 * m + 2) / 5) + 365 * y + INT(y / 4) - INT(y / 100) + INT(y / 400) - 32045;
    if (jd < 2299161) {
      jd = dd + INT((153 * m + 2) / 5) + 365 * y + INT(y / 4) - 32083;
    }
    return jd;
  }

  function jdToDate(jd) {
    var a, b, c;
    if (jd > 2299160) {
      a = jd + 32044;
      b = INT((4 * a + 3) / 146097);
      c = a - INT((b * 146097) / 4);
    } else {
      b = 0;
      c = jd + 32082;
    }
    var d = INT((4 * c + 3) / 1461);
    var e = c - INT((1461 * d) / 4);
    var m = INT((5 * e + 2) / 153);
    return {
      day: e - INT((153 * m + 2) / 5) + 1,
      month: m + 3 - 12 * INT(m / 10),
      year: b * 100 + d - 4800 + INT(m / 10)
    };
  }

  /** Thời điểm sóc (trăng mới) thứ k tính từ 1/1/1900, theo ngày Julius. */
  function newMoon(k) {
    var T = k / 1236.85;
    var T2 = T * T;
    var T3 = T2 * T;
    var dr = PI / 180;
    var Jd1 = 2415020.75933 + 29.53058868 * k + 0.0001178 * T2 - 0.000000155 * T3;
    Jd1 += 0.00033 * Math.sin((166.56 + 132.87 * T - 0.009173 * T2) * dr);
    var M = 359.2242 + 29.10535608 * k - 0.0000333 * T2 - 0.00000347 * T3;
    var Mpr = 306.0253 + 385.81691806 * k + 0.0107306 * T2 + 0.00001236 * T3;
    var F = 21.2964 + 390.67050646 * k - 0.0016528 * T2 - 0.00000239 * T3;
    var C1 = (0.1734 - 0.000393 * T) * Math.sin(M * dr) + 0.0021 * Math.sin(2 * dr * M);
    C1 = C1 - 0.4068 * Math.sin(Mpr * dr) + 0.0161 * Math.sin(dr * 2 * Mpr);
    C1 = C1 - 0.0004 * Math.sin(dr * 3 * Mpr);
    C1 = C1 + 0.0104 * Math.sin(dr * 2 * F) - 0.0051 * Math.sin(dr * (M + Mpr));
    C1 = C1 - 0.0074 * Math.sin(dr * (M - Mpr)) + 0.0004 * Math.sin(dr * (2 * F + M));
    C1 = C1 - 0.0004 * Math.sin(dr * (2 * F - M)) - 0.0006 * Math.sin(dr * (2 * F + Mpr));
    C1 = C1 + 0.001 * Math.sin(dr * (2 * F - Mpr)) + 0.0005 * Math.sin(dr * (2 * Mpr + M));
    var deltat;
    if (T < -11) {
      deltat = 0.001 + 0.000839 * T + 0.0002261 * T2 - 0.00000845 * T3 - 0.000000081 * T * T3;
    } else {
      deltat = -0.000278 + 0.000265 * T + 0.000262 * T2;
    }
    return Jd1 + C1 - deltat;
  }

  /** Kinh độ mặt trời (radian) tại ngày Julius jdn. */
  function sunLongitude(jdn) {
    var T = (jdn - 2451545.0) / 36525;
    var T2 = T * T;
    var dr = PI / 180;
    var M = 357.5291 + 35999.0503 * T - 0.0001559 * T2 - 0.00000048 * T * T2;
    var L0 = 280.46645 + 36000.76983 * T + 0.0003032 * T2;
    var DL = (1.9146 - 0.004817 * T - 0.000014 * T2) * Math.sin(dr * M);
    DL += (0.019993 - 0.000101 * T) * Math.sin(dr * 2 * M) + 0.00029 * Math.sin(dr * 3 * M);
    var L = (L0 + DL) * dr;
    return L - PI * 2 * INT(L / (PI * 2));
  }

  function getSunLongitude(dayNumber, tz) {
    return INT((sunLongitude(dayNumber - 0.5 - tz / 24) / PI) * 6);
  }

  function getNewMoonDay(k, tz) {
    return INT(newMoon(k) + 0.5 + tz / 24);
  }

  /** Ngày bắt đầu tháng 11 âm lịch (tháng chứa Đông chí) của năm dương lịch yy. */
  function getLunarMonth11(yy, tz) {
    var off = jdFromDate(31, 12, yy) - 2415021;
    var k = INT(off / 29.530588853);
    var nm = getNewMoonDay(k, tz);
    if (getSunLongitude(nm, tz) >= 9) {
      nm = getNewMoonDay(k - 1, tz);
    }
    return nm;
  }

  /** Vị trí tháng nhuận tính từ tháng 11 (1 = nhuận tháng 11, 2 = nhuận tháng 12, ...). */
  function getLeapMonthOffset(a11, tz) {
    var k = INT((a11 - 2415021.076998695) / 29.530588853 + 0.5);
    var last;
    var i = 1;
    var arc = getSunLongitude(getNewMoonDay(k + i, tz), tz);
    do {
      last = arc;
      i++;
      arc = getSunLongitude(getNewMoonDay(k + i, tz), tz);
    } while (arc !== last && i < 14);
    return i - 1;
  }

  /** Tên năm can chi, ví dụ 2027 -> "Đinh Mùi". */
  function canChi(year) {
    return CAN[(year + 6) % 10] + " " + CHI[(year + 8) % 12];
  }

  /**
   * Thông tin Tết Nguyên Đán (mùng 1 tháng Giêng) của năm dương lịch `year`.
   * `start` là timestamp (ms) lúc 00:00 giờ Việt Nam ngày mùng 1;
   * `end` là lúc kết thúc mùng 3 (00:00 mùng 4).
   */
  function getTet(year) {
    var tz = TIME_ZONE;
    var a11 = getLunarMonth11(year - 1, tz);
    var b11 = getLunarMonth11(year, tz);
    var k = INT(0.5 + (a11 - 2415021.076998695) / 29.530588853);
    var monthsAfter11 = 2; // tháng 11 -> tháng 12 -> tháng Giêng
    if (b11 - a11 > 365) {
      var leap = getLeapMonthOffset(a11, tz);
      if (leap === 1 || leap === 2) monthsAfter11 = 3; // nhuận tháng 11 hoặc 12
    }
    var jd = getNewMoonDay(k + monthsAfter11, tz);
    var d = jdToDate(jd);
    var start = Date.UTC(d.year, d.month - 1, d.day) - tz * 3600 * 1000;
    var chiIndex = (year + 8) % 12;
    return {
      year: year,
      day: d.day,
      month: d.month,
      weekday: THU[new Date(Date.UTC(d.year, d.month - 1, d.day)).getUTCDay()],
      name: canChi(year),
      animal: CON_GIAP[chiIndex],
      emoji: EMOJI[chiIndex],
      start: start,
      end: start + 3 * 864e5
    };
  }

  /** Tết "hiện hành": Tết đang diễn ra (mùng 1–3) hoặc Tết sắp tới. */
  function getUpcomingTet(now) {
    now = now === undefined ? Date.now() : now;
    var y = new Date(now + TIME_ZONE * 3600 * 1000).getUTCFullYear();
    var tet = getTet(y);
    return now < tet.end ? tet : getTet(y + 1);
  }

  var api = {
    TIME_ZONE: TIME_ZONE,
    MIN_YEAR: 1901,
    MAX_YEAR: 2199,
    canChi: canChi,
    getTet: getTet,
    getUpcomingTet: getUpcomingTet,
    jdFromDate: jdFromDate,
    jdToDate: jdToDate
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  } else {
    root.LunarCalendar = api;
  }
})(this);
