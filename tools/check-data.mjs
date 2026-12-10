// Kiểm tra data/survivors.json sau khi sửa tay. Chạy: node tools/check-data.mjs
// Bắt: id item không có trong items.json, món Void đi chung món gốc nó làm biến mất, cặp món phá nhau.
import { readFileSync } from "node:fs";

const { survivors } = JSON.parse(readFileSync("data/survivors.json", "utf8"));
const LIST = JSON.parse(readFileSync("data/items.json", "utf8")).items;
const ITEMS = Object.fromEntries(LIST.map(i => [i.id, i]));
const ID = Object.fromEntries(LIST.map(i => [i.name, i.id]));
const ANTI = [
  ["purity", "57-leaf-clover", "Purity làm xui, triệt tiêu Clover"],
  ["purity", "bandolier", "Purity làm xui, giảm tỉ lệ rơi hộp đạn"],
  ["light-flux-pauldron", "soldiers-syringe", "Light Flux giảm 50% tốc đánh"],
  ["light-flux-pauldron", "predatory-instincts", "Light Flux giảm 50% tốc đánh"],
];

const errs = [], ids = new Set();
for (const s of survivors) {
  if (ids.has(s.id)) errs.push(`trùng id tướng: ${s.id}`);
  ids.add(s.id);
  for (const st of s.styles) {
    const where = `${s.name} / ${st.name}`, core = new Set(st.core || []);
    for (const id of core) {
      const it = ITEMS[id];
      if (!it) { errs.push(`${where}: item "${id}" không có trong items.json`); continue; }
      if (it.corrupts && core.has(ID[it.corrupts])) errs.push(`${where}: ${it.corrupts} làm biến mất ${it.name}`);
      if (id === "newly-hatched-zoea" && [...core].some(x => ITEMS[x]?.rarity === "boss")) errs.push(`${where}: Newly Hatched Zoea làm biến mất đồ boss`);
    }
    for (const [x, y, why] of ANTI) if (core.has(x) && core.has(y)) errs.push(`${where}: ${why}`);
  }
}
console.log(errs.length ? errs.join("\n") : `OK: ${survivors.length} ô, ${survivors.reduce((n, s) => n + s.styles.length, 0)} style.`);
process.exit(errs.length ? 1 : 0);
