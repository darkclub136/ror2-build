# ror2-build

Site tĩnh tra cứu lối chơi Risk of Rain 2, đẩy lên GitHub Pages (nhánh `main`, thư mục gốc).

## Rule

1. **Mọi dữ liệu nằm trong JSON.** Hiện tại toàn bộ dữ liệu ở `data/survivors.json`. Thêm hoặc sửa lối chơi thì chỉ sửa JSON, không sửa `index.html`. Code không được chứa dữ liệu tướng, style hay item.
2. **Tối giản.** Không framework, không thư viện, không CDN, không bước build. Chỉ có `index.html` + JSON + ảnh.
3. **Ảnh để trong repo.** Icon tướng: `img/survivors/<id>.png`, `<id>` trùng với `id` trong JSON. `iconUrl` (ảnh Wiki) chỉ để dự phòng khi thiếu file local.
   Tải ảnh từ `https://riskofrain2.wiki.gg/wiki/Special:FilePath/<Ten_File>.png?width=128`, mỗi lần cách nhau ~10 giây vì wiki.gg giới hạn tốc độ (lỗi 429). CDN của Fandom có Cloudflare chặn mọi lệnh tải tự động, đừng dùng nó để tải.
4. **Phạm vi game:** chỉ bản gốc + DLC Survivors of the Void. Không có tướng hay đồ của Seekers of the Storm (nhóm chơi không có DLC này). Skill ror2-build mặc định tính cả SotS, nên phải lọc ra.
5. **Tên tướng, skill, item** viết tiếng Anh đúng như trên Wiki (riskofrain2.fandom.com). Không ghi theo trí nhớ, không tự đặt tên. Phần mô tả viết tiếng Việt.

## Cấu trúc `data/survivors.json`

```jsonc
// Chú thích chỉ để giải thích, file JSON thật không được có comment.
{
  "survivors": [
    {
      "id": "railgunner",          // dùng cho URL #/railgunner và tên ảnh
      "name": "Railgunner",
      "dlc": "SotV",               // tuỳ chọn
      "hidden": true,              // tuỳ chọn: tướng ẩn (Heretic)
      "iconUrl": "https://static.wikia.nocookie.net/...",
      "styles": [
        { "name": "M99 bắn tỉa", "desc": "1–2 câu", "skills": "Primary / Secondary / Utility / Special" }
      ]
    }
  ]
}
```

Thêm lối chơi: thêm 1 object vào `styles` của tướng đó.

## Chạy thử ở máy

`fetch` không chạy khi mở file trực tiếp (file://), nên phải chạy qua server:

```
python -m http.server 8765
```
