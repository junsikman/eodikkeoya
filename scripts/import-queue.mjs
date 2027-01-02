// queue/ 폴더에 새로 올라온 파일의 아이템을 사이트에 등록해요. (.github/workflows/import-queue.yml이 실행)
// 쓰는 법: node scripts/import-queue.mjs queue/파일.json ...   (DRY_RUN=1이면 검사만 하고 저장하지 않아요)
import { readFile } from "node:fs/promises";

const DRY = process.env.DRY_RUN === "1";
const SUPABASE_URL = (process.env.SUPABASE_URL || "").replace(/\/+$/, "");
const KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || "";
const AFF_ID = "A100709760"; // 내 링크프라이스 아이디. 다른 사람의 제휴 링크는 등록하지 않아요
const CATS = ["top", "outer", "bottom", "dress", "bag", "hat", "shoes", "jewelry", "beauty", "food", "interior", "appliance"];
const PLATS = ["Netflix", "TVING", "Wavve", "YouTube", "Disney+", "coupangplay", "KBS", "MBC", "SBS", "JTBC", "tvN", "Instagram", "공항패션", "출근룩", "행사·포토콜", "화보·광고", "기타"];
// 제휴가 아닌 일반 링크를 받아 주는 판매처 (공식몰·무신사 등). 새 공식몰은 확인한 뒤 여기에 추가해요
const PLAIN_SHOPS = ["musinsa.com", "kream.co.kr", "thehandsome.com", "beyondcloset.com", "cos.com", "insilence.co.kr", "avamhome.com", "fritur.co.kr", "siyazu.co.kr", "kr-stranger.com", "hanavo.kr", "nain.co.kr", "dint.co.kr"];
const MAX = 10;
const norm = s => String(s || "").toLowerCase().replace(/\s/g, "");

export function check(x) {
  const e = [], t = (k, min, max) => { const v = x[k] == null ? "" : x[k]; if (typeof v !== "string" || v.trim().length < min || v.trim().length > max) e.push(`${k} 길이`); return String(v).trim(); };
  const d = { brand: t("brand", 1, 60), name: t("name", 1, 120), person: t("person", 1, 40), ep: t("ep", 0, 60), scene: t("scene", 1, 300), buy_shop: t("buy_shop", 1, 20), cat: x.cat, price: x.price, verify: x.verify, platform: x.platform || "기타", buy_url: String(x.buy_url || ""), image_url: String(x.image_url || "") };
  d.show = t("show", 0, 80); // 드라마·예능·유튜브 제목 (없으면 비워 둬요)
  if (!CATS.includes(d.cat)) e.push("cat");
  if (!PLATS.includes(d.platform)) e.push("platform");
  if (!["official", "similar"].includes(d.verify)) e.push("verify");
  if (!Number.isInteger(d.price) || d.price < 100 || d.price > 100000000) e.push("price");
  if (!/^https:\/\/[^\s"'<>]+$/.test(d.image_url)) e.push("image_url");
  // 제휴 쇼핑몰에 없는 제품만 공식몰·무신사 같은 일반 링크로 올려요 ("buy_affiliate": false). 남의 제휴 링크나 줄인 주소는 받지 않아요
  d.buy_affiliate = x.buy_affiliate !== false;
  try {
    const u = new URL(d.buy_url);
    if (d.buy_affiliate) {
      const tu = new URL(u.searchParams.get("tu") || "");
      if (u.origin !== "https://click.linkprice.com" || u.pathname !== "/click.php" || u.searchParams.get("a") !== AFF_ID || !u.searchParams.get("m") || tu.protocol !== "https:") e.push("buy_url");
    } else if (u.protocol !== "https:" || !PLAIN_SHOPS.some(h => u.hostname === h || u.hostname.endsWith("." + h)) || [...u.searchParams.keys()].some(k => /^(tu|a|aff.*|utm_.*|ref.*|partner.*)$/i.test(k))) e.push("buy_url");
  } catch { e.push("buy_url"); }
  return { e, d };
}

async function db(path, init = {}) {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, { ...init, headers: { apikey: KEY, Authorization: `Bearer ${KEY}`, "Content-Type": "application/json", Prefer: "return=representation", ...(init.headers || {}) } });
  if (!res.ok) throw new Error(`수파베이스 ${res.status}: ${await res.text()}`);
  return res.json();
}

const files = process.argv.slice(2).filter(f => /^queue\/[\w.-]+\.json$/.test(f));
if (!files.length) { console.log("새로 등록할 파일이 없어요."); process.exit(0); }
if (!DRY && (!SUPABASE_URL || !KEY)) { console.error("SUPABASE_URL 또는 SUPABASE_SERVICE_ROLE_KEY 비밀값이 없어요."); process.exit(1); }

const have = DRY ? [] : await db("items?select=id,brand,name,person,buy_url");
const people = DRY ? [] : await db("people?select=id,name,name_key");
const shows = DRY ? [] : await db("shows?select=id,title,platform");
let ok = 0, skip = 0, bad = 0;
for (const f of files) {
  let list;
  try { list = JSON.parse(await readFile(f, "utf8")); if (!Array.isArray(list)) throw new Error("목록이 아니에요"); }
  catch (err) { bad++; console.error(`${f}: 읽지 못했어요 (${err.message})`); continue; }
  if (list.length > MAX) { bad++; console.error(`${f}: ${MAX}개를 넘어서 등록하지 않아요`); continue; }
  for (const x of list) {
    const { e, d } = check(x || {}), label = `${d.person} · ${d.brand} ${d.name}`;
    if (e.length) { bad++; console.error(`잘못된 항목, 건너뜀: ${label} (${e.join(", ")})`); continue; }
    // 이미 올린 아이템의 사진·설명만 고칠 때 ("fix": true). 구매 링크와 인물이 똑같은 아이템 하나만 고쳐요
    if (x.fix === true) {
      if (DRY) { ok++; console.log(`고치기 검사 통과: ${label}`); continue; }
      const t = have.filter(i => i.id && i.buy_url === d.buy_url && norm(i.person) === norm(d.person));
      if (t.length !== 1) { bad++; console.error(`고칠 아이템을 하나로 정하지 못했어요: ${label} (${t.length}개)`); continue; }
      try { await db(`items?id=eq.${t[0].id}`, { method: "PATCH", body: JSON.stringify({ image_url: d.image_url, scene: d.scene, updated_at: new Date().toISOString() }) }); ok++; console.log(`사진·설명을 고쳤어요: ${label}`); }
      catch (err) { bad++; console.error(`고치지 못했어요: ${label} (${err.message})`); }
      continue;
    }
    // 일반 링크로 올렸던 아이템을 내 제휴 링크로 바꿀 때 ("relink": 예전 구매 주소). 제휴 → 일반으로는 바꾸지 않아요
    if (typeof x.relink === "string") {
      if (!d.buy_affiliate) { bad++; console.error(`제휴 링크로만 바꿀 수 있어요: ${label}`); continue; }
      if (DRY) { ok++; console.log(`링크 바꾸기 검사 통과: ${label}`); continue; }
      const t = have.filter(i => i.id && i.buy_url === x.relink && norm(i.person) === norm(d.person));
      if (t.length !== 1) { bad++; console.error(`바꿀 아이템을 하나로 정하지 못했어요: ${label} (${t.length}개)`); continue; }
      try { await db(`items?id=eq.${t[0].id}`, { method: "PATCH", body: JSON.stringify({ buy_url: d.buy_url, buy_shop: d.buy_shop, buy_affiliate: true, price: d.price, updated_at: new Date().toISOString() }) }); ok++; console.log(`제휴 링크로 바꿨어요: ${label}`); }
      catch (err) { bad++; console.error(`바꾸지 못했어요: ${label} (${err.message})`); }
      continue;
    }
    if (have.some(i => i.buy_url === d.buy_url && norm(i.person) === norm(d.person) || norm(i.person) === norm(d.person) && norm(i.brand + i.name) === norm(d.brand + d.name))) { skip++; console.log(`이미 있어요: ${label}`); continue; }
    have.push(d);
    if (DRY) { ok++; console.log(`검사 통과: ${label}`); continue; }
    try {
      let p = people.find(p => norm(p.name) === norm(d.person));
      if (!p) { [p] = await db("people", { method: "POST", body: JSON.stringify({ name: d.person }) }); people.push(p); }
      // 프로그램이 있으면 찾아서 연결하고, 처음 나온 프로그램이면 새로 만들어요. 있던 프로그램은 고치지 않아요
      const { show, ...item } = d;
      let s = show ? shows.find(s => norm(s.title) === norm(show)) : null;
      if (show && !s) { [s] = await db("shows", { method: "POST", body: JSON.stringify({ title: show, platform: d.platform }) }); shows.push(s); }
      if (s) item.platform = null;
      await db("items", { method: "POST", body: JSON.stringify({ ...item, person: p.name, person_id: p.id, show_id: s ? s.id : null, links: [], updated_at: new Date().toISOString() }) });
      ok++; console.log(`등록했어요: ${label}`);
    } catch (err) { bad++; console.error(`등록하지 못했어요: ${label} (${err.message})`); }
  }
}
console.log(`등록 ${ok}개 · 중복 ${skip}개 · 실패 ${bad}개`);
if (bad) process.exitCode = 1;
