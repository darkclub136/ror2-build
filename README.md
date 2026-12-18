# ror2-build

Tra cứu lối chơi và build đồ Risk of Rain 2, cho bản gốc + DLC Survivors of the Void.

**Mở site:** https://darkclub136.github.io/ror2-build/

## Cách đọc

- Trang đầu: chọn **Build chung** (chiến thuật dùng được cho mọi tướng) hoặc một tướng.
- Mỗi lối chơi là một **chiến thuật**, kèm hàng món chủ chốt và **độ khó 1–5 sao** (★ = đồ dễ gặp, chơi đơn giản; ★★★★★ = cần nhiều đồ hiếm hoặc thao tác khó). Bấm **"Xem build chi tiết →"** để xem nên lấy gì, lấy bao nhiêu.
- Trang build xếp đồ theo **mức cần thiết**, không theo độ hiếm:

| Nhóm | Ý nghĩa |
|---|---|
| **Cốt lõi** | Thiếu là build không chạy. Gặp là lấy. |
| **Tăng sức mạnh** | Có cốt lõi rồi thì dồn vào đây. |
| **Sống sót** | Đồ phòng thủ hợp với build. |
| **Có thì tốt** | Gặp thì nhặt, không cần đi tìm. |
| **Tránh** | Phá build, đừng nhặt (VD món Void làm biến mất món cốt lõi). |

- Ô số lượng: khoảng nên gom trong 1 ván dài (`15–20`, `3–5`…; chỉ ghi 1 số khi có trần như Lens-Maker's 10). Lý do có công thức ngắn. Món cộng đều hiện thêm "Mỗi cái: +…".
- Trang build chia 2 cột: **Cốt lõi** cạnh **Tăng sức mạnh**, **Sống sót** cạnh **Có thì tốt**; **Tránh** nằm dưới cùng, khung đỏ nhạt. Trong mỗi nhóm, đồ xếp theo độ hiếm (Trắng → Xanh lá → Đỏ → Boss → Equipment → Lunar → Void).
- Di chuột vào món để xem tên, số lượng, lý do và chức năng (tiếng Việt); bấm để giữ khung, bấm tên món trong khung để mở Wiki.
- Ô lọc theo độ hiếm (Trắng, Xanh lá, Đỏ…) và ô **Chi tiết**: mặc định là lưới icon (số lượng dưới icon), tick để xem dạng dòng có lý do; bấm vào dòng để xem chức năng, bấm tên món (↗) để mở Wiki.
- Ô đầu tiên ở trang chủ là **Toàn bộ item**: lưới icon theo độ hiếm như Wiki. Di chuột vào món để xem tên và chức năng, bấm để giữ khung (bấm tên món để mở Wiki).
- Gửi link cho bạn bè được, VD `…/ror2-build/#/any/spam-ten-lua-equipment`.

## Thêm hoặc sửa build

Toàn bộ dữ liệu nằm trong `data/survivors.json`, không cần sửa code. Cấu trúc và rule chi tiết xem [CLAUDE.md](CLAUDE.md).

1. Sửa `data/survivors.json`: item ghi bằng `id` có trong `data/items.json`, tên skill viết đúng như trên Wiki.
2. Kiểm tra (cần Node):
   ```
   node tools/check-data.mjs
   ```
   Script báo lỗi khi:
   - id item hoặc tên skill sai;
   - món Void đi chung món gốc mà nó làm biến mất;
   - số lượng không phải số cụ thể (VD ghi ∞).
3. Chạy thử ở máy, rồi mở http://localhost:8765:
   ```
   python -m http.server 8765
   ```
4. Commit và push lên `main`, GitHub Pages tự cập nhật sau 1–2 phút.

## Cập nhật dữ liệu từ Wiki

Khi game hoặc Wiki đổi số liệu:

```
node tools/fetch-items.mjs    # item + icon → data/items.json, img/items/
node tools/fetch-skills.mjs   # skill các tướng → data/skills.json
```

Dữ liệu lấy từ [riskofrain2.wiki.gg](https://riskofrain2.wiki.gg). Script chỉ giữ bản gốc + Survivors of the Void.
