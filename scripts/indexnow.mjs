// 새로 생기거나 바뀐 페이지 주소만 네이버 IndexNow로 알려요. (.github/workflows/deploy.yml이 실행해요)
//   node scripts/indexnow.mjs prepare <사이트 폴더> <pages.json>  배포 전: 키 파일을 넣고 페이지마다 내용 지문을 만들어요
//   node scripts/indexnow.mjs send <pages.json> <state.json>      배포 후: 지난번에 알린 지문과 달라진 주소만 보내요
// state.json이 없으면(처음 한 번) 사이트맵 전체를 보내요. 전송에 성공한 주소만 기록해서, 실패한 주소는 다음 배포 때 다시 보내요.
// 무슨 일이 있어도 배포를 멈추지 않게, 오류는 경고로만 남기고 정상 종료해요.
import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";

const BASE = (process.env.SITE_URL || "https://wherefrom.store").replace(/\/+$/, "");
const ENDPOINT = process.env.INDEXNOW_ENDPOINT || "https://searchadvisor.naver.com/indexnow";
// 사이트 주인임을 확인하는 키. 누구나 볼 수 있는 파일로 공개하는 값이라 비밀이 아니에요.
const KEY = "5442d9d371093618d769a7ee5ab5061b";
const KEY_URL = `${BASE}/${KEY}.txt`;
const MAX = 10000; // 한 번에 보낼 수 있는 주소 수
const WAIT = Number(process.env.INDEXNOW_WAIT_MS || 10000);

const sleep = ms => new Promise(r => setTimeout(r, ms));
const unesc = s => s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&");
const pick = (html, re) => (html.match(re) || [])[1] || "";

// 그 페이지만의 내용으로 지문을 만들어요. 배포할 때마다 저절로 바뀌는 부분은 빼요.
export function fingerprint(url, html) {
  let body = pick(html, /<main[^>]*>([\s\S]*)<\/main>/);
  if (url === `${BASE}/` || !body) body = html.replace(/app\.js\?v=\w+/g, "app.js"); // 첫 화면: 배포 버전 번호
  if (url.startsWith(`${BASE}/item/`)) body = body.replace(/<section class="sec"><h2><a [\s\S]*$/, ""); // 아래쪽 '다른 아이템' 목록
  body = body.replace(/\d+월 \d+일 확인한 가격이에요\./g, ""); // 매일 바뀌는 가격 확인 날짜
  const text = [pick(html, /<title>([\s\S]*?)<\/title>/), pick(html, /<meta name="description" content="([^"]*)"/), body].join("\n");
  return createHash("sha256").update(text).digest("hex").slice(0, 16);
}

async function prepare(site, out) {
  await writeFile(`${site}/${KEY}.txt`, KEY);
  const xml = await readFile(`${site}/sitemap.xml`, "utf8");
  const pages = {};
  for (const [, loc] of xml.matchAll(/<loc>([^<]+)<\/loc>/g)) {
    const url = unesc(loc);
    try {
      pages[url] = fingerprint(url, await readFile(`${site}${decodeURIComponent(url.slice(BASE.length))}index.html`, "utf8"));
    } catch (e) { console.log(`::warning::IndexNow: ${url} 페이지를 읽지 못해 건너뛰어요 (${e.message})`); }
  }
  await writeFile(out, JSON.stringify(pages));
  console.log(`페이지 ${Object.keys(pages).length}개의 지문을 만들었어요.`);
}

async function send(pagesFile, stateFile) {
  const pages = JSON.parse(await readFile(pagesFile, "utf8"));
  // 데이터를 못 읽어 아이템 없이 배포된 날은 알리지 않아요
  if (!Object.keys(pages).some(u => u.startsWith(`${BASE}/item/`))) throw new Error("아이템 페이지가 없는 배포라 이번에는 알리지 않아요");
  const first = !existsSync(stateFile);
  const state = first ? {} : JSON.parse(await readFile(stateFile, "utf8"));
  const todo = Object.keys(pages).filter(u => state[u] !== pages[u]);
  if (!todo.length) return console.log("새로 생기거나 바뀐 페이지가 없어요.");
  console.log(first ? `처음이라 사이트맵 전체 ${todo.length}개를 보내요.` : `새로 생기거나 바뀐 페이지 ${todo.length}개를 보내요.`);
  todo.slice(0, 50).forEach(u => console.log("  " + decodeURI(u)));
  if (todo.length > 50) console.log(`  … 외 ${todo.length - 50}개`);

  // 네이버가 키 파일을 확인하므로, 방금 배포한 파일이 열리는지 먼저 봐요
  await retry("키 파일 확인", async () => {
    const r = await fetch(KEY_URL, { signal: AbortSignal.timeout(20000) });
    const text = await r.text();
    if (!r.ok || text.trim() !== KEY) throw new Error(`${KEY_URL} 응답 ${r.status}`);
  });
  for (let i = 0; i < todo.length; i += MAX) {
    const urlList = todo.slice(i, i + MAX);
    const status = await retry("네이버 전송", async () => {
      const r = await fetch(ENDPOINT, {
        method: "POST", redirect: "manual", signal: AbortSignal.timeout(30000),
        headers: { "Content-Type": "application/json; charset=utf-8" },
        body: JSON.stringify({ host: new URL(BASE).host, key: KEY, keyLocation: KEY_URL, urlList }),
      });
      if (r.status !== 200 && r.status !== 202) throw new Error(`응답 ${r.status} ${(await r.text()).replace(/\s+/g, " ").slice(0, 200)}`);
      return r.status;
    });
    urlList.forEach(u => { state[u] = pages[u]; });
    await writeFile(stateFile, JSON.stringify(state, null, 1) + "\n");
    console.log(`::notice::네이버 IndexNow에 주소 ${urlList.length}개를 알렸어요 (응답 ${status})`);
  }
}

async function retry(what, fn, tries = 4) {
  for (let n = 1; ; n++) {
    try { return await fn(); } catch (e) {
      if (n >= tries) throw new Error(`${what} 실패: ${e.message}`);
      console.log(`${what} ${n}번째 실패, 다시 해볼게요: ${e.message}`);
      await sleep(WAIT * n);
    }
  }
}

const [mode, a, b] = process.argv.slice(2);
try {
  if (mode === "prepare") await prepare(a, b);
  else if (mode === "send") await send(a, b);
  else console.log("사용법: node scripts/indexnow.mjs prepare|send ...");
} catch (e) { console.log(`::warning::IndexNow: ${e.message} (배포에는 영향이 없고, 다음 배포 때 다시 시도해요)`); }
