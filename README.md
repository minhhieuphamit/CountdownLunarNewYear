# 🧧 Đếm ngược Tết Nguyên Đán

Trang web đếm ngược đến Tết Nguyên Đán, **tự động chạy theo từng năm** – không cần sửa code mỗi khi sang năm mới.

🌐 https://minhhieuphamit.github.io/CountdownLunarNewYear/

## Tính năng

- **Tự tính ngày Tết cho mọi năm (1901–2199)** bằng thuật toán âm lịch của Hồ Ngọc Đức, theo **giờ Việt Nam (UTC+7)**
  – đúng cả những năm Tết Việt Nam khác Trung Quốc (1985, 2007, 2030…).
- Tên năm can chi + con giáp (Giáp Thìn, Ất Tỵ, Bính Ngọ, Đinh Mùi…) và thứ trong tuần tự sinh.
- Tự chuyển giai đoạn:
  | Thời điểm | Hiển thị |
  |---|---|
  | Trước Tết | Đếm ngược ngày / giờ / phút / giây |
  | 24 giờ trước Giao thừa | Giao diện đỏ – vàng rực rỡ |
  | Mùng 1 | "Chúc Mừng Năm Mới – Cung Chúc Tân Xuân" |
  | Mùng 2 – mùng 3 | "Sắp hết Tết rồi!" – đếm ngược đến hết mùng 3 |
  | Sau mùng 3 | Tự động chuyển sang đếm ngược Tết năm sau |
- Xem bất kỳ năm nào: nút **‹ ›**, phím mũi tên ← →, hoặc đường dẫn `?nam=2030`.
- **Tự phát nhạc Tết khi vào trang.** Trình duyệt chặn phát nhạc có tiếng trước khi người xem tương tác; khi đó trang hiện lời nhắc "Chạm vào bất kỳ đâu để bật nhạc Tết" và bật nhạc ở lần bấm/chạm/gõ phím đầu tiên. Đã tắt nhạc thì lần sau không tự phát.
- Lịch Tết 6 năm tới, nút bật/tắt nhạc, nút chia sẻ, hiệu ứng hoa mai rơi (tự tắt nếu thiết bị bật "giảm chuyển động").
- Tiêu đề trang & thẻ meta (SEO, Facebook) tự cập nhật theo năm.
- Không phụ thuộc thư viện ngoài (đã bỏ jQuery).

## Cấu trúc

```
index.html        Trang chính
styles.css        Giao diện
js/lunar.js       Thuật toán âm lịch – tính ngày Tết, can chi
js/app.js         Đồng hồ đếm ngược, điều hướng năm, nhạc, hiệu ứng
tests/            Kiểm thử thuật toán âm lịch
bg.png, nhactet.mp3, thumbnail.jpg
```

## Chạy thử

Mở trực tiếp `index.html` hoặc chạy server tĩnh:

```bash
python3 -m http.server 8000
```

Kiểm thử ngày Tết (cần Node.js):

```bash
node tests/lunar.test.js
```

## Triển khai

Trang chạy trên GitHub Pages (Settings → Pages → Deploy from a branch → `main` / root) tại địa chỉ mặc định `https://minhhieuphamit.github.io/CountdownLunarNewYear/`. Mọi đường dẫn trong trang đều là đường dẫn tương đối nên chạy được dưới thư mục con của GitHub Pages.
