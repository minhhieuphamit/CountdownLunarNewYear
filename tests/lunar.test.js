// Chạy: node tests/lunar.test.js
"use strict";
var assert = require("assert");
var Lunar = require("../js/lunar.js");

// Ngày Tết Nguyên Đán theo lịch Việt Nam (dương lịch).
var expected = {
  1985: "1985-01-21", // VN khác TQ (TQ: 20/02)
  2000: "2000-02-05",
  2007: "2007-02-17", // VN khác TQ (TQ: 18/02)
  2020: "2020-01-25",
  2021: "2021-02-12",
  2022: "2022-02-01",
  2023: "2023-01-22",
  2024: "2024-02-10",
  2025: "2025-01-29",
  2026: "2026-02-17",
  2027: "2027-02-06",
  2028: "2028-01-26",
  2029: "2029-02-13",
  2030: "2030-02-02", // VN khác TQ (TQ: 03/02) – sóc lúc 23:07 giờ VN
  2031: "2031-01-23",
  2032: "2032-02-11",
  2033: "2033-01-31",
  2034: "2034-02-19",
  2035: "2035-02-08"
};

var names = { 2024: "Giáp Thìn", 2025: "Ất Tỵ", 2026: "Bính Ngọ", 2027: "Đinh Mùi", 2028: "Mậu Thân", 2023: "Quý Mão" };

var failures = 0;
Object.keys(expected).forEach(function (y) {
  var t = Lunar.getTet(+y);
  var got = new Date(t.start + 7 * 3600e3).toISOString().slice(0, 10);
  var ok = got === expected[y];
  if (!ok) failures++;
  console.log((ok ? "✓" : "✗") + " " + y + " " + t.name + ": " + got + (ok ? "" : " (mong đợi " + expected[y] + ")"));
});

Object.keys(names).forEach(function (y) {
  assert.strictEqual(Lunar.canChi(+y), names[y]);
});

// Tết sắp tới
var now = Date.UTC(2026, 11, 6);
assert.strictEqual(Lunar.getUpcomingTet(now).year, 2027);
// Đang mùng 2 Tết Bính Ngọ -> vẫn là 2026
assert.strictEqual(Lunar.getUpcomingTet(Lunar.getTet(2026).start + 864e5).year, 2026);
// Qua mùng 3 -> chuyển sang 2027
assert.strictEqual(Lunar.getUpcomingTet(Lunar.getTet(2026).end).year, 2027);

// Ngày Tết luôn rơi vào 21/01 – 20/02
for (var y = Lunar.MIN_YEAR; y <= Lunar.MAX_YEAR; y++) {
  var d = new Date(Lunar.getTet(y).start + 7 * 3600e3);
  var md = (d.getUTCMonth() + 1) * 100 + d.getUTCDate();
  if (d.getUTCFullYear() !== y || md < 120 || md > 220) {
    failures++;
    console.log("✗ " + y + " ngoài khoảng hợp lệ: " + d.toISOString());
  }
}

if (failures) {
  console.error("\n" + failures + " lỗi");
  process.exit(1);
}
console.log("\nTất cả kiểm thử đều đạt.");
