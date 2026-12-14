// Kiểm tra data/survivors.json sau khi sửa tay. Chạy: node tools/check-data.mjs
// Bắt: id item sai, món Void đi chung món gốc nó làm biến mất, cặp món phá nhau,
// và trong build: nhóm sai, thiếu qty, ∞ cho món không cộng dồn tuyến tính, món vừa Tránh vừa dùng;
// tên skill không có trên wiki của tướng đó (theo data/skills.json, tạo bằng tools/fetch-skills.mjs);
// thiếu độ khó 1–5; ∞ cho món có trần ẩn; một món ghi hai lần trong cùng build.
import { readFileSync } from "node:fs";

const { survivors } = JSON.parse(readFileSync("data/survivors.json", "utf8"));
const LIST = JSON.parse(readFileSync("data/items.json", "utf8")).items;
const ITEMS = Object.fromEntries(LIST.map(i => [i.id, i]));
const ID = Object.fromEntries(LIST.map(i => [i.name, i.id]));
const SKILLS = JSON.parse(readFileSync("data/skills.json", "utf8")).skills;
const ANTI = [
  ["purity", "57-leaf-clover", "Purity làm xui, triệt tiêu Clover"],
  ["purity", "bandolier", "Purity làm xui, giảm tỉ lệ rơi hộp đạn"],
  ["light-flux-pauldron", "soldiers-syringe", "Light Flux giảm 50% tốc đánh"],
  ["light-flux-pauldron", "predatory-instincts", "Light Flux giảm 50% tốc đánh"],
  // Purity làm xui: mọi món dựa vào tỉ lệ kích đều yếu đi.
  ...["ukulele", "atg-missile-mk-1", "sticky-bomb", "molten-perforator", "sentient-meat-hook", "tri-tip-dagger",
      "needletick", "polylute", "lost-seers-lenses", "tentabauble", "happiest-mask"]
    .map(id => ["purity", id, `Purity làm xui, ${id} dựa vào tỉ lệ kích`]),
];
// Cộng dồn tuyến tính trên giấy nhưng có trần hoặc chỉ tăng phạm vi: không được ghi ∞.
const CAPPED = {
  "sticky-bomb": "20 cái là 100% tỉ lệ",
  "tri-tip-dagger": "10 cái là 100% tỉ lệ",
  "needletick": "10 cái là 100% tỉ lệ",
  "lens-makers-glasses": "10 cái là 100% chí mạng (trừ Railgunner)",
  "ukulele": "thêm cái chỉ thêm mục tiêu",
  "unstable-tesla-coil": "thêm cái chỉ thêm mục tiêu",
  "frost-relic": "thêm cái chỉ tăng bán kính",
  "interstellar-desk-plant": "thêm cái chỉ tăng bán kính",
  "brilliant-behemoth": "thêm cái chỉ tăng bán kính",
  "rose-buckler": "giáp giảm sát thương kiểu giảm dần",
};

const GROUPS = ["core", "power", "survive", "nice", "avoid"];
const errs = [], ids = new Set();
for (const s of survivors) {
  if (ids.has(s.id)) errs.push(`trùng id tướng: ${s.id}`);
  ids.add(s.id);
  const styleIds = new Set();
  for (const st of s.styles) {
    const where = `${s.name} / ${st.name}`;
    if (st.build && !st.id) errs.push(`${where}: có build nhưng thiếu id`);
    if (![1, 2, 3, 4, 5].includes(st.difficulty)) errs.push(`${where}: thiếu difficulty (số nguyên 1–5)`);
    if (st.skills) {
      const known = new Set((SKILLS[s.name] || []).map(k => k.name));
      if (!known.size) errs.push(`${where}: không có skill của ${s.name} trong skills.json (chạy tools/fetch-skills.mjs)`);
      else for (const sk of st.skills.split(/ \/ | \+ /)) if (!known.has(sk)) errs.push(`${where}: skill "${sk}" không có trên wiki của ${s.name}`);
    }
    if (st.id && styleIds.has(st.id)) errs.push(`${where}: trùng id style ${st.id}`);
    styleIds.add(st.id);
    // Món dùng trong build (trừ nhóm Tránh) gộp chung với core để kiểm tra xung đột.
    const avoid = new Set(), used = [...(st.core || [])];
    for (const g of st.build || []) {
      if (!GROUPS.includes(g.group)) errs.push(`${where}: nhóm "${g.group}" không hợp lệ (${GROUPS.join("|")})`);
      for (const e of g.items) {
        const it = ITEMS[e.id];
        if (!it) { errs.push(`${where}: item "${e.id}" không có trong items.json`); continue; }
        if (g.group === "avoid") { avoid.add(e.id); continue; }
        if (used.slice((st.core || []).length).includes(e.id)) errs.push(`${where}: ${it.name} ghi hai lần trong build`);
        used.push(e.id);
        if (e.qty === "∞" && CAPPED[e.id] && !(e.id === "lens-makers-glasses" && s.id === "railgunner")) errs.push(`${where}: ${it.name} ghi ∞ nhưng ${CAPPED[e.id]}`);
        if (!e.qty) errs.push(`${where}: ${it.name} thiếu qty`);
        if (e.qty === "∞" && !(it.stats || []).some(x => x.stack === "Linear")) errs.push(`${where}: ${it.name} ghi ∞ nhưng không cộng dồn tuyến tính`);
      }
    }
    for (const id of used) if (avoid.has(id)) errs.push(`${where}: ${ITEMS[id].name} vừa ở nhóm Tránh vừa được dùng`);
    const core = new Set(used);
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
