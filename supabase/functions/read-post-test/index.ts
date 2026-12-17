// 블로그·기사 링크의 본문 글자만 읽어 돌려줘요. 관리자만 쓸 수 있고, 아무것도 저장하지 않아요.
import { createClient } from "jsr:@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36";
const decode = (s: string) =>
  s.replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(+d))
    .replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">");
const meta = (html: string, k: string) => {
  const m = html.match(new RegExp(`<meta[^>]+(?:property|name)=["']${k}["'][^>]*content=["']([^"']*)`, "i"))
    || html.match(new RegExp(`<meta[^>]+content=["']([^"']*)["'][^>]*(?:property|name)=["']${k}["']`, "i"));
  return m ? decode(m[1]) : null;
};

// ---- 블로그·기사 본문 글자 읽기 ----
// 여는 태그부터 짝이 맞는 닫는 태그까지 잘라요 (본문 아래의 댓글·추천 글이 섞이지 않게)
function block(html: string, open: RegExp) {
  const m = open.exec(html);
  if (!m) return "";
  const tag = m[1].toLowerCase(), re = new RegExp(`<(/?)${tag}\\b[^>]*>`, "gi");
  re.lastIndex = m.index;
  let depth = 0, t: RegExpExecArray | null;
  while ((t = re.exec(html))) {
    if (!t[1]) depth++; else if (--depth === 0) return html.slice(m.index, re.lastIndex);
  }
  return html.slice(m.index);
}
const SHOP_HOST = /(^|\.)(coupang\.com|coupa\.ng|naver\.me|smartstore\.naver\.com|brand\.naver\.com|musinsa\.com|29cm\.co\.kr|wconcept\.co\.kr|oliveyoung\.co\.kr|kurly\.com|ssg\.com|lotteon\.com|11st\.co\.kr|gmarket\.co\.kr|auction\.co\.kr|zigzag\.kr|a-bly\.com|kream\.co\.kr|ohou\.se|hmall\.com|cjonstyle\.com|gsshop\.com|lfmall\.co\.kr|ssfshop\.com|thehandsome\.com|halfclub\.com)$/i;
function plain(html: string) {
  return decode(html
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<(script|style|noscript|svg|button|form|figcaption|aside|nav|footer)\b[\s\S]*?<\/\1>/gi, " ")
    .replace(/<a\b[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi, (_, h, t) => {
      try { return SHOP_HOST.test(new URL(decode(h)).hostname) ? `${t} ${decode(h)} ` : t; } catch { return t; }
    })
    .replace(/\s*\n\s*/g, " ")
    .replace(/<(br|\/p|\/div|\/li|\/h[1-6]|\/tr|\/blockquote)\b[^>]*>/gi, "\n")
    .replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " "))
    .replace(/[\u200b-\u200d\ufeff]/g, "").replace(/[ \t\u00a0]+/g, " ").replace(/ ?\n ?/g, "\n").replace(/\n{2,}/g, "\n").trim();
}
function postText(html: string) {
  const title = (meta(html, "og:title") || decode((html.match(/<title[^>]*>([^<]*)/i) || [])[1] || "")).trim();
  const tries = [
    /<(div)\b[^>]*class=["'][^"']*\bse-main-container\b/i, /<(div)\b[^>]*(?:id|class)=["'][^"']*\b(?:postViewArea|post_ct)\b/i, // 네이버 블로그
    /<(article|div)\b[^>]*id=["'](?:dic_area|newsct_article|articleBodyContents|article-view-content-div|article_body)["']/i, // 뉴스
    /<(div)\b[^>]*class=["'][^"']*\b(?:tt_article_useless_p_margin|contents_style|entry-content|article_view|article_body|article-body|news_body)\b/i, // 티스토리·워드프레스·언론사
    /<(\w+)\b[^>]*itemprop=["']articleBody["']/i, /<(article)\b/i, /<(main)\b/i, /<(body)\b/i,
  ];
  let body = "";
  for (const re of tries) { body = plain(block(html, re)); if (body.length >= 80) break; }
  if (body.length < 80) body = [meta(html, "og:description") || "", body].join("\n").trim();
  return { title, text: body.slice(0, 12000) };
}
async function readPost(u: URL) {
  if (/(^|\.)(instagram\.com|threads\.(net|com)|facebook\.com)$/i.test(u.hostname)) throw new Error("인스타·스레드·페이스북 글은 링크로 읽을 수 없어요. 글을 복사해서 붙여 넣어 주세요");
  let url = u.href;
  const go = async (x: string) => {
    const res = await fetch(x, { headers: { "User-Agent": UA, "Accept-Language": "ko-KR,ko;q=0.9", Accept: "text/html" }, redirect: "follow", signal: AbortSignal.timeout(15000) });
    if (!res.ok) throw new Error(res.status === 403 || res.status === 429 ? "이 사이트는 자동으로 읽는 걸 막고 있어요. 글을 복사해서 붙여 넣어 주세요" : `글을 열지 못했어요 (응답 ${res.status})`);
    return res;
  };
  // 네이버 블로그는 본문이 바로 보이는 모바일 주소로 바꿔 읽어요
  const mobile = (x: string) => {
    const v = new URL(x);
    if (!/(^|\.)blog\.naver\.com$/i.test(v.hostname)) return "";
    const p = v.pathname.match(/^\/([\w-]+)\/(\d+)/), id = p?.[1] || v.searchParams.get("blogId"), no = p?.[2] || v.searchParams.get("logNo");
    return id && no ? `https://m.blog.naver.com/${id}/${no}` : "";
  };
  url = mobile(url) || url;
  let res = await go(url);
  const moved = mobile(res.url); // 짧은 주소(naver.me)가 블로그로 이어진 경우
  if (moved && moved !== url && !/m\.blog\.naver\.com/i.test(res.url)) res = await go(moved);
  const r = postText(await res.text());
  if (r.text.length < 20) throw new Error("글 내용을 찾지 못했어요. 비공개 글이거나 사진만 있는 글일 수 있어요");
  return r;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "POST로 보내 주세요" }, 405);
  try {
    const anon = Deno.env.get("SUPABASE_ANON_KEY") || req.headers.get("apikey") || "";
    const user = createClient(Deno.env.get("SUPABASE_URL")!, anon, { global: { headers: { Authorization: req.headers.get("Authorization") || "" } } });
    const { data: isAdmin } = await user.rpc("is_admin");
    if (isAdmin !== true) return json({ error: "관리자로 로그인해야 쓸 수 있어요" }, 403);
    const { url } = await req.json();
    let u: URL;
    try { u = new URL(String(url)); } catch { return json({ error: "링크 형식이 아니에요" }, 400); }
    if (!/^https?:$/.test(u.protocol) || /^(localhost|\d+\.\d+\.\d+\.\d+|\[)/.test(u.hostname)) return json({ error: "블로그나 기사 링크만 넣어 주세요" }, 400);
    return json(await readPost(u));
  } catch (e) {
    return json({ error: (e as Error).message || "글을 읽지 못했어요" });
  }
});
