# ror2-build

Site tĩnh tra cứu lối chơi Risk of Rain 2, đẩy lên GitHub Pages (nhánh `main`, thư mục gốc).

## Rule

1. **Mọi dữ liệu nằm trong JSON.** Tướng và lối chơi ở `data/survivors.json`, item ở `data/items.json`. Thêm hoặc sửa lối chơi thì chỉ sửa JSON, không sửa `index.html`. Code không được chứa dữ liệu tướng, style hay item.
2. **Tối giản.** Không framework, không thư viện, không CDN, không bước build. Site chỉ gồm `index.html` + JSON + ảnh. `tools/` chứa script Node chạy tay để lấy dữ liệu từ Wiki. Site không cần script này để chạy.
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
        { "name": "M99 kích Band",            // tên chiến thuật
          "difficulty": 3,                     // độ khó build 1–5 sao, bắt buộc
          "desc": "1–2 câu: chiến thuật là gì, vì sao các món hợp nhau",
          "skills": "Primary / Secondary / Utility / Special",   // tuỳ chọn
          "core": ["kjaros-band", "runalds-band", "laser-scope"] } // 3–6 món chủ chốt, id trong items.json
      ]
    }
  ]
}
```

**Style là chiến thuật**, không phải bộ skill. Ví dụ: "spam tên lửa" gồm Gesture of the Drowned, Fuel Cell, Disposable Missile Launcher, Pocket I.C.B.M. Mỗi style xoay quanh vài món chủ chốt (`core`) hợp nhau. Style của tướng ghép bộ skill với chiến thuật đồ hợp với bộ skill đó (VD: skill đánh trên 400% thì kích Band). Mọi id trong `core` phải có trong `items.json`.

**Không để món Void chung với món gốc nó làm biến mất** (VD Singularity Band làm biến mất Kjaro's Band và Runald's Band; Needletick làm biến mất Tri-Tip Dagger; Newly Hatched Zoea làm biến mất mọi đồ boss). Không để chung cặp món phá nhau (Purity làm xui nên phá đồ dựa vào tỉ lệ; Light Flux Pauldron giảm 50% tốc đánh). Band hồi 10 giây: là build dồn sát thương phát đầu, không phải spam.

**`difficulty` (1–5 sao)** đo độ khó gom và chơi build: 1 = đồ trắng/xanh dễ gặp, skill mặc định, chơi đơn giản; 3 = cần vài món đỏ/Void hoặc skill mở khoá; 5 = cần nhiều đồ đỏ/boss/Lunar (hoặc phải biến thành Heretic), hoặc thao tác khó. Site hiện thành sao ở thẻ style và trang build.

**Rule soát số lượng** (đã kiểm trên wiki, nhiều lỗi check-data không tự bắt được):
- Hồi chiêu không xuống dưới 0,5 giây. Alien Head giảm theo % trước, Purity trừ thẳng sau: skill hồi ngắn thì 1 Purity (+1 Alien Head) đã chạm đáy, thêm là phí.
- Món có trần: Sticky Bomb (20 cái = 100%), Tri-Tip Dagger và Needletick (10), Lens-Maker's Glasses (10). Ukulele, Unstable Tesla Coil chỉ thêm mục tiêu; Frost Relic, Interstellar Desk Plant chỉ tăng bán kính.
- Mọi tướng có sẵn 1% chí mạng. Shatterspleen, Harvester's Scythe, Predatory Instincts mỗi món +5% (không cộng dồn): 10 Lens = 101%; có 2 món 5% thì 9 Lens là đủ, có 1 món thì vẫn cần 10.
- Railgunner không chí mạng ngẫu nhiên: mỗi 1% chí mạng cộng vào hệ số điểm yếu ×2,01, nên mỗi Lens chỉ +~5%. Lấy 1 cái là đủ.
- Giáp: máu hiệu dụng ×(1 + giáp/100), nên giáp (Rose Buckler, Repulsion Armor Plate tính theo đòn) và Tougher Times (1 + 0,15n) cộng đều, không giảm dần.
- Số Wiki sửa mô tả game: Plasma Shrimp +40% mỗi cái (không phải 50%); Brilliant Behemoth bán kính 4m +2,5m mỗi cái, nhân với hệ số kích của đòn.
- Build có Band: đừng giảm hồi chiêu skill đánh nặng xuống dưới 10 giây quá nhiều, cú thêm sẽ không kích Band.
- Hệ số kích (proc coefficient) nhân với tỉ lệ: 10% × 3,0 = 30%, không phải chắc chắn.

Sửa xong thì chạy `node tools/check-data.mjs` để kiểm tra.

### Build chi tiết (`build`, tuỳ chọn)

Style có `build` thì hiện nút "Xem build chi tiết →", mở trang `#/<id tướng>/<id style>`. Style có build phải có `id` (dạng slug, không dấu). Các nhóm xếp theo **mức cần thiết**, không theo độ hiếm:

| group | Tên hiện | Ý nghĩa |
|---|---|---|
| `core` | Cốt lõi | Thiếu là build không chạy. Gặp là lấy. |
| `power` | Tăng sức mạnh | Có cốt lõi rồi thì dồn vào đây. |
| `survive` | Sống sót | Đồ phòng thủ hợp với build. |
| `nice` | Có thì tốt | Gặp thì nhặt, không cần đi tìm. |
| `avoid` | Tránh | Phá build: món Void làm biến mất món cốt lõi, equipment hại mình, v.v. |

```jsonc
"build": [
  { "group": "core", "items": [
    { "id": "pocket-icbm", "qty": "1", "why": "Lý do ngắn, tiếng Việt (tuỳ chọn)" },
    { "id": "fuel-cell", "qty": "4", "why": "Hồi chiêu ×0,85 mỗi cái: 4 cái = ×0,52" } ] },
  { "group": "avoid", "items": [ { "id": "lysate-cell", "why": "Làm biến mất Fuel Cell" } ] }
]
```

- `qty`: khoảng hẹp `"min–max"` (dấu –, VD `"15–20"`, `"3–5"`), không dùng `∞` (check-data báo lỗi). Tính cho 1 ván dài (loop, có in đồ): min = đủ để build chạy tốt, max = quá mức này thì dồn đồ cùng độ hiếm sang món khác. Chỉ ghi 1 số khi có trần (Lens-Maker's 10) hoặc cái thứ 2 không thêm gì cho build (Hardlight chỉ giảm hồi chiêu 1 lần, build Death Mark chỉ cần 1 loại debuff).
- Khung cho món cộng đều, không trần (nhóm × độ hiếm; món Void tính theo món gốc):

  | nhóm | trắng | xanh | đỏ | boss |
  |---|---|---|---|---|
  | core | 15–20 | 8–12 | 3–5 | 3–5 |
  | power | 10–15 | 5–8 | 2–3 | 2–3 |
  | survive | 8–12 | 4–6 | 2–3 | 2–3 |
  | nice | 5–8 | 2–4 | 1–2 | 1–2 |

  Lệch khung khi cơ chế cho thấy, ghi lý do trong `why`: chỉ số phẳng không tăng theo cấp (Bison Steak, Repulsion Armor Plate, Topaz Brooch) yếu dần; món chỉ tác dụng một phần (Armor-Piercing Rounds chỉ với boss, Crowbar chỉ đòn đầu) thấp hơn 1 bậc; món lượt dùng theo hồi chiêu skill (đã chạm đáy 0,5 giây thì lượt thêm vô ích).
- `why` ghi công thức cho giá trị ở min và max, VD "+15% tốc đánh mỗi cái: 15 cái = +225%, 20 cái = +300%". Trang build tự hiện "Mỗi cái: +…" cho chỉ số cộng đều.
- Nhóm `avoid` không có `qty`. Món ở nhóm này không được xuất hiện ở nhóm khác.
- Build mẫu đã duyệt bố cục: Build chung / Spam tên lửa / equipment.

Thêm lối chơi: thêm 1 object vào `styles` của tướng đó. Tên skill phải khớp đúng tên trong `data/skills.json` của tướng đó (check-data kiểm tra). `skills` có thể bỏ trống.

`data/skills.json` (sinh tự động, không sửa tay) do `node tools/fetch-skills.mjs` tạo từ `Module:Skills/Data` trên wiki.gg. File chứa skill của mọi tướng: tên, slot, thành tựu mở khoá, mô tả. Khi viết style cho một tướng, đọc file này để lấy số liệu skill thay vì ghi theo trí nhớ.

Ô đầu tiên trong `survivors` là `"id": "any"`, `"generic": true`: các build không theo tướng nào. Ô này dùng `icon` (đường dẫn ảnh riêng) thay vì `img/survivors/<id>.png`.

Mỗi ô có thể có `note` (tuỳ chọn): lưu ý chung, hiện phía trên danh sách style. VD: Shaped Glass là món nhân sát thương, không phải chiến thuật riêng.

Build chung chỉ chứa chiến thuật dùng được cho mọi tướng. Chiến thuật chỉ mạnh với vài tướng thì để ở tướng đó. VD build Đốt (Ignition Tank, Gasoline, Molotov 6-Pack) dành cho Artificer, vì cần tướng tự gây đốt.

Skill mở khoá bằng thành tựu thì ghi "Mở khoá: thành tựu …" trong `desc`. Các skill mới (Sabotage, Laser Cyclone, Laser Cutter, Tectonic Blast, Proliferation, Cloying Breath) đến từ bản cập nhật miễn phí, không cần DLC.

## `data/items.json` (sinh tự động, không sửa tay)

Do `node tools/fetch-items.mjs` sinh ra từ `Module:Items/Data` và `Module:Equipment/Data` trên riskofrain2.wiki.gg. Script chỉ giữ bản gốc + SotV, bỏ các món Unused/Untiered. `desc` gồm câu tiếng Anh từ Wiki, xuống dòng (`\n`), rồi bản dịch tiếng Việt viết tay (site chỉ hiện bản dịch, câu tiếng Anh giữ lại để so khi Wiki đổi): chạy lại script thì bản dịch được giữ theo `id`, câu tiếng Anh đổi thì script in tên món cần dịch lại. Icon được lưu ở `img/items/<id>.png`. Chạy lại script khi Wiki cập nhật; icon đã có thì script bỏ qua.

```jsonc
{ "id": "soldiers-syringe",            // dùng làm khoá khi ghép build, và làm tên file icon
  "name": "Soldier's Syringe",
  "rarity": "common",                  // common|uncommon|legendary|boss|void|lunar|equipment|lunar_equipment|elite
  "dlc": "SotV",                       // chỉ có khi là đồ DLC
  "desc": "Increases attack speed by 15% (+15% per stack).",
  "stats": [{ "stat": "Attack Speed", "value": "15%", "stack": "Linear", "add": "+15%" }],
  "cooldown": 140,                     // chỉ có ở equipment
  "corrupts": "Safer Spaces",          // món Void tương ứng; ở món Void là "voidOf"
  "wiki": "Soldier's_Syringe" }        // link: https://riskofrain2.fandom.com/wiki/<wiki>
```

Khi ghép build cho một style: chỉ tham chiếu item bằng `id`, không chép lại tên hay mô tả. `stack: "Linear"` là cộng dồn tuyến tính, không có trần.

## Chạy thử ở máy

`fetch` không chạy khi mở file trực tiếp (file://), nên phải chạy qua server:

```
python -m http.server 8765
```
