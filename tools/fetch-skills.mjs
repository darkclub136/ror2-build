// Tải skill của các tướng trong data/survivors.json từ riskofrain2.wiki.gg (Module:Skills/Data) → data/skills.json.
// check-data dùng file này để báo tên skill viết sai. Cách chạy (ở thư mục gốc repo): node tools/fetch-skills.mjs
import { readFileSync, writeFileSync } from "node:fs";

const WIKI = "https://riskofrain2.wiki.gg";
const names = JSON.parse(readFileSync("data/survivors.json", "utf8")).survivors.filter(s => !s.generic).map(s => s.name);

const r = await fetch(`${WIKI}/index.php?title=Module:Skills/Data&action=raw`);
if (!r.ok) throw new Error("Module:Skills/Data " + r.status);
const src = await r.text();

// {{Color|d|15%}} → 15%: lấy tham số cuối của template; [[A|B]] → B.
const clean = (s = "") => {
  let prev;
  do { prev = s; s = s.replace(/\{\{([^{}]*)\}\}/g, (_, t) => t.split("|").pop()); } while (s !== prev);
  return s.replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, "$1").replace(/\\[nrt]/g, " ").replace(/\s+/g, " ").trim();
};
const field = (block, key) => {
  const m = new RegExp(`\\b${key}\\s*=\\s*"((?:[^"\\\\]|\\\\.)*)"`).exec(block);
  return m ? m[1].replace(/\\"/g, '"') : "";
};

// Mỗi skill là một khối ["Tên"] = { Name = ..., Survivor = ..., Type = ..., Desc = ... }.
const skills = Object.fromEntries(names.map(n => [n, []]));
for (const block of src.split(/\n\s*\["/).slice(1)) {
  const surv = field(block, "Survivor");
  if (!skills[surv]) continue;
  const unlock = field(block, "Unlock");
  skills[surv].push({ name: field(block, "Name"), type: field(block, "Type"), ...(unlock && { unlock }), desc: clean(field(block, "Desc")) });
}

const empty = names.filter(n => !skills[n].length);
if (empty.length) throw new Error("Không tìm thấy skill cho: " + empty.join(", "));
writeFileSync("data/skills.json", JSON.stringify({ source: WIKI, skills }, null, 2) + "\n");
console.log("skills.json:", names.map(n => `${n}=${skills[n].length}`).join(" "));
