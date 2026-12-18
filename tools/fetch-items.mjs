// Tải dữ liệu item + equipment từ riskofrain2.wiki.gg → data/items.json, icon → img/items/<id>.png.
// Chỉ giữ bản gốc + Survivors of the Void. Chạy lại được: icon đã có thì bỏ qua.
// Cách chạy (ở thư mục gốc repo): node tools/fetch-items.mjs
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";

const WIKI = "https://riskofrain2.wiki.gg";
const KEEP_DLC = [undefined, "SotV"];
const RARITY = { Common: "common", Uncommon: "uncommon", Legendary: "legendary", Boss: "boss", Void: "void", Lunar: "lunar",
  Equipment: "equipment", "Lunar Equipment": "lunar_equipment", "Elite Equipment": "elite" };
const sleep = ms => new Promise(r => setTimeout(r, ms));

// Parser bảng Lua tối giản: chuỗi "..", số, true/false, bảng lồng {k = v, ["k"] = v, v}, comment --.
function parseLua(src, i) {
  const ws = () => { for (;;) { while (/\s/.test(src[i])) i++; if (src.startsWith("--", i)) { while (i < src.length && src[i] !== "\n") i++; } else return; } };
  // \n \r \t trong chuỗi Lua → khoảng trắng; \" \\ → ký tự gốc.
  const str = () => { let s = ""; i++; while (src[i] !== '"') { if (src[i] === "\\") { i++; if ("nrt".includes(src[i])) { s += " "; i++; continue; } } s += src[i++]; } i++; return s; };
  function val() {
    ws();
    if (src[i] === '"') return str();
    if (src[i] === "{") {
      i++; const obj = {}, arr = [];
      for (;;) {
        ws();
        if (src[i] === "}") { i++; break; }
        let m;
        if (src[i] === "[") { i++; ws(); const k = str(); ws(); i++; ws(); i++; obj[k] = val(); }
        else if ((m = /^([A-Za-z_]\w*)\s*=(?!=)/.exec(src.slice(i, i + 64)))) { i += m[0].length; obj[m[1]] = val(); }
        else arr.push(val());
        ws(); if (src[i] === "," || src[i] === ";") i++;
      }
      return arr.length ? arr : obj;
    }
    const m = /^(-?[\d.]+|true|false|nil)/.exec(src.slice(i, i + 32));
    if (!m) throw new Error("Lua parse error at " + i + ": " + src.slice(i, i + 40));
    i += m[0].length;
    return m[0] === "true" ? true : m[0] === "false" ? false : m[0] === "nil" ? null : Number(m[0]);
  }
  return [val(), i];
}

function parseModule(src, table) {
  const out = {}, re = new RegExp(table + '\\["((?:[^"\\\\]|\\\\.)*)"\\]\\s*=\\s*\\{', "g");
  let m;
  while ((m = re.exec(src))) { const [v, end] = parseLua(src, m.index + m[0].length - 1); out[m[1]] = v; re.lastIndex = end; }
  return out;
}

// {{Color|d|15%}} → 15%, {{Stack|(+15% per stack)}} → (+15% per stack), [[A|B]] → B. Lấy tham số cuối của template.
function clean(s = "") {
  let prev;
  do { prev = s; s = s.replace(/\{\{([^{}]*)\}\}/g, (_, t) => t.split("|").pop()); } while (s !== prev);
  return s.replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, "$1").replace(/'''?/g, "").replace(/\s+/g, " ").trim();
}

const slug = n => n.toLowerCase().replace(/['’.]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const raw = async page => { const r = await fetch(`${WIKI}/index.php?title=${encodeURIComponent(page)}&action=raw`); if (!r.ok) throw new Error(page + " " + r.status); return r.text(); };

const all = { ...parseModule(await raw("Module:Items/Data"), "items") };
await sleep(2000);
Object.assign(all, parseModule(await raw("Module:Equipment/Data"), "equipment"));

const items = Object.entries(all)
  .filter(([name, v]) => RARITY[v.Rarity] && KEEP_DLC.includes(v.Expansion) && !v.Unused && !v.Consumed && !name.endsWith("(Consumed)"))
  .map(([name, v]) => {
    const stats = (Array.isArray(v.Stats) ? v.Stats : []).filter(s => s.Stat)
      .map(s => ({ stat: clean(s.Stat), value: clean(String(s.Value ?? "")), stack: s.Stack || "", add: clean(String(s.Add ?? "")) }));
    return {
      id: slug(name), name, rarity: RARITY[v.Rarity],
      ...(v.Expansion && { dlc: v.Expansion }),
      desc: clean(v.Desc),
      ...(stats.length && { stats }),
      ...(v.Cooldown != null && { cooldown: v.Cooldown }),
      ...(v.Corrupt && { corrupts: v.Corrupt }),
      ...(v.Uncorrupt && { voidOf: v.Uncorrupt }),
      wiki: name.replace(/ /g, "_"),
    };
  })
  .sort((a, b) => Object.values(RARITY).indexOf(a.rarity) - Object.values(RARITY).indexOf(b.rarity) || a.name.localeCompare(b.name));

if (new Set(items.map(i => i.id)).size !== items.length) throw new Error("Trùng id item");
// desc = dòng tiếng Anh (Wiki) + "\n" + dòng tiếng Việt (dịch tay). Giữ bản dịch cũ theo id; Wiki đổi câu tiếng Anh thì báo để dịch lại.
const old = existsSync("data/items.json") ? Object.fromEntries(JSON.parse(readFileSync("data/items.json", "utf8")).items.map(i => [i.id, i.desc])) : {};
const stale = [];
for (const it of items) {
  const [en, ...vi] = (old[it.id] || "").split("\n");
  if (!vi.length) continue;
  if (en !== it.desc) stale.push(it.name);
  it.desc += "\n" + vi.join("\n");
}
if (stale.length) console.log("Wiki đổi mô tả, cần dịch lại:", stale.join(", "));
mkdirSync("data", { recursive: true });
writeFileSync("data/items.json", JSON.stringify({ source: WIKI, items }, null, 2) + "\n");
console.log("items.json:", items.length, "món", Object.entries(Object.groupBy(items, i => i.rarity)).map(([k, v]) => k + "=" + v.length).join(" "));

// Icon: lấy URL thumbnail 64px qua API (50 tên/lần) rồi tải file; gặp 429 thì chờ và thử lại.
mkdirSync("img/items", { recursive: true });
const need = items.filter(i => !existsSync(`img/items/${i.id}.png`));
const thumb = {};
for (let k = 0; k < need.length; k += 50) {
  const batch = need.slice(k, k + 50);
  const q = await fetch(`${WIKI}/api.php?action=query&format=json&prop=imageinfo&iiprop=url&iiurlwidth=64&titles=` +
    encodeURIComponent(batch.map(i => `File:${i.name}.png`).join("|"))).then(r => r.json());
  const norm = Object.fromEntries((q.query.normalized || []).map(n => [n.to, n.from]));
  for (const p of Object.values(q.query.pages)) {
    const name = (norm[p.title] || p.title).slice(5, -4);
    if (p.imageinfo) thumb[name] = p.imageinfo[0].thumburl;
  }
  await sleep(2000);
}
// Lỗi mạng (timeout, đứt kết nối) trả về status dạng chuỗi và được thử lại như 429.
const get = async u => {
  try { const r = await fetch(u); return r.ok ? { buf: Buffer.from(await r.arrayBuffer()) } : { status: r.status }; }
  catch (e) { return { status: e.cause?.code || e.message }; }
};
const fails = [];
for (const it of need) {
  const url = thumb[it.name];
  if (!url) { fails.push(it.name + " (không có ảnh trên wiki)"); continue; }
  for (let tries = 0; ; tries++) {
    const r = await get(url);
    if (r.buf) { writeFileSync(`img/items/${it.id}.png`, r.buf); console.log("ok", it.id); break; }
    if ((r.status !== 429 && typeof r.status === "number") || tries >= 5) { fails.push(`${it.name} (${r.status})`); break; }
    await sleep(30000);
  }
  await sleep(1500);
}
console.log(fails.length ? "Thiếu icon: " + fails.join(", ") : "Đủ icon.");
