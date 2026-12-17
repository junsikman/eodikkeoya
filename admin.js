/* 관리자 화면 — app.js의 loadAdmin()이 필요할 때만 불러와요.
   index.html에 넣지 않는 이유: 숨겨 둔 글도 검색 엔진이 읽어서 검색 결과 설명에 나올 수 있어요. */
(()=>{
  // 브라우저에 예전 index.html이 남아 있으면 그 안의 관리자 화면을 지우고 새로 넣어요
  ["#admin","#postDlg","#admLink"].forEach(s=>{const x=$(s);if(x)x.remove()});
  document.querySelector("header nav").insertAdjacentHTML("beforeend",`<a href="#admin" class="adm" id="admLink" hidden>관리<span class="n" id="repCount" hidden>0</span></a>`);
  document.querySelector("footer.wrap").insertAdjacentHTML("beforebegin",`<main class="wrap" id="admin" hidden>
  <div class="adm-head">
    <h1>관리자</h1>
    <p>여기서 등록한 프로그램과 아이템이 사이트에 바로 보여요. 이 화면과 제보함은 관리자만 열 수 있어요.</p>
  </div>
  <div class="card" id="login" style="max-width:520px;margin-block:8px 48px" hidden>
    <h2>관리자 로그인</h2>
    <p class="note" style="font-size:15px">비밀번호를 아직 정하지 않았다면 아래 "메일로 로그인 링크 받기"로 들어간 뒤, 관리자 화면에서 비밀번호를 정해 주세요.</p>
    <form id="loginForm">
      <label for="loginEmail">이메일<input id="loginEmail" type="email" required autocomplete="username"></label>
      <label for="loginPw">비밀번호<input id="loginPw" type="password" autocomplete="current-password"></label>
      <div class="btns">
        <button class="primary" type="submit">로그인</button>
        <button class="ghost" type="button" id="loginLink">메일로 로그인 링크 받기</button>
      </div>
    </form>
    <p class="note" id="loginNote" role="status"></p>
  </div>
  <div id="admBody" hidden>
  <div class="btns" style="justify-content:flex-end">
    <button class="ghost" type="button" id="pwToggle">비밀번호 설정</button>
    <button class="ghost" type="button" id="logout">로그아웃</button>
  </div>
  <form class="card" id="pwForm" style="max-width:520px;margin-top:12px" hidden>
    <h2>비밀번호 설정</h2>
    <p class="note" style="font-size:15px">다음부터는 메일 없이 이메일과 비밀번호로 바로 로그인할 수 있어요. 8자 이상으로 정해 주세요.</p>
    <input type="text" autocomplete="username" id="pwUser" hidden>
    <label for="pwNew">새 비밀번호<input id="pwNew" type="password" minlength="8" required autocomplete="new-password"></label>
    <label for="pwNew2">한 번 더<input id="pwNew2" type="password" minlength="8" required autocomplete="new-password"></label>
    <button class="primary" type="submit">저장</button>
  </form>
  <div class="adm-tabs" id="admTabs">
    <button class="chip" data-tab="items" aria-pressed="true">아이템</button>
    <button class="chip" data-tab="shows" aria-pressed="false">프로그램</button>
    <button class="chip" data-tab="people" aria-pressed="false">인물</button>
    <button class="chip" data-tab="reports" aria-pressed="false">제보함<span class="n" id="repCount2" hidden>0</span></button>
  </div>

  <div class="panel" data-panel="items">
    <div class="card">
      <h2 id="iFormTitle">아이템 등록</h2>
      <form id="iForm">
        <label for="iUrl">대표 구매 링크 (W컨셉이면 가격을 매일 자동 확인해요)</label>
        <div class="fetchrow"><input id="iUrl" type="url" maxlength="600" placeholder="https:// 상품 링크를 붙이고 오른쪽 버튼을 누르세요"><button type="button" class="ghost" id="iFetch">링크로 불러오기</button></div>
        <label for="iShop">판매처<input id="iShop" maxlength="20" list="shopNames" placeholder="링크를 넣으면 자동으로 채워요 · 직접 입력하거나 골라도 돼요"></label>
        <p class="note" id="iFetchNote">링크를 붙이고 불러오기를 누르면 브랜드·상품명·가격·분류·이미지를 채워요. 인물·프로그램·회차는 직접 골라 주세요.</p>
        <div class="row">
          <label for="iBrand">브랜드 *<input id="iBrand" required maxlength="60"></label>
          <label for="iName">상품명 *<input id="iName" required maxlength="120"></label>
        </div>
        <div class="row">
          <label for="iCat">분류 *<select id="iCat" required></select></label>
          <label for="iPrice">가격 (원)<input id="iPrice" type="number" min="0" step="1" placeholder="모르면 비워두기"></label>
        </div>
        <div class="row">
          <label for="iShow">프로그램<input id="iShow" maxlength="80" list="showOptions" placeholder="없으면 비워 두기 (행사·화보·SNS)"></label>
          <label for="iPlat">플랫폼<select id="iPlat"></select></label>
        </div>
        <p class="note" id="iShowNote">처음 입력하는 프로그램은 저장할 때 자동으로 추가돼요.</p>
        <label for="iPerson">인물 *<input id="iPerson" required maxlength="40" list="personList" placeholder="목록에서 고르거나 새 이름 입력"></label>
        <p class="note" id="iPersonNote">목록에서 고르거나 새 이름을 쓰면 인물로 추가돼요.</p>
        <label for="iEp">회차 · 상황<input id="iEp" maxlength="100" placeholder="예: 12화, 유튜브 영상 제목, 듀베티카 브랜드 행사"></label>
        <label for="iVerify">확인 상태 *<select id="iVerify" required>
          <option value="official">동일 제품 — 방송에 나온 것과 같은 제품이 확실해요</option>
          <option value="similar">비슷한 제품 — 비슷한 제품을 찾았어요</option>
          <option value="guess" selected>확인 중 — 아직 확인하고 있어요</option>
        </select></label>
        <label for="iScene">장면 설명<textarea id="iScene" maxlength="600" placeholder="어느 장면에서 어떻게 입었는지"></textarea></label>
        <label class="laff" style="font-weight:500"><input type="checkbox" id="iAff"> 대표 링크가 내 제휴 링크예요 (내 쿠팡 파트너스 등일 때만)</label>
        <fieldset class="links"><legend>다른 구매처 (최대 5개 · 가격은 매일 자동 확인, 안 되는 쇼핑몰은 직접 입력)</legend>
          <div id="iLinks"></div>
          <button type="button" class="ghost" id="iAddLink">구매처 추가</button>
        </fieldset>
        <label for="iImg">상품 이미지<input id="iImg" type="file" accept="image/*"></label>
        <div class="curimg" id="iCur" hidden></div>
        <p class="note rep-note" id="iRepNote" hidden>제보함의 제보로 등록 중이에요. 저장하면 그 제보는 제보함에서 자동으로 빠져요.</p>
        <label class="laff keep" style="font-weight:500"><input type="checkbox" id="iKeep"> 다음 아이템도 같은 프로그램·회차·인물로 (등록 후 상품 칸만 비워요)</label>
        <div class="btns">
          <button class="primary" type="submit" id="iSubmit">등록하기</button>
          <button class="ghost" type="button" id="iCancel" hidden>수정 취소</button>
        </div>
      </form>
      <datalist id="personList"></datalist>
      <datalist id="showOptions"></datalist>
      <datalist id="shopNames"></datalist>
    </div>
    <div class="alist-wrap">
      <input id="iListQ" type="search" placeholder="등록한 아이템 찾기 (브랜드·상품명·인물·프로그램)" aria-label="등록한 아이템 찾기" autocomplete="off">
      <p class="note" id="iListCount"></p>
      <div class="alist" id="iList"></div>
    </div>
  </div>

  <div class="panel" data-panel="shows" hidden>
    <div class="card">
      <h2 id="sFormTitle">프로그램 등록</h2>
      <form id="sForm">
        <label for="sTitle">프로그램명 *<input id="sTitle" required maxlength="80"></label>
        <div class="row">
          <label for="sPlat">플랫폼 *<select id="sPlat" required></select></label>
          <label for="sEp">최신 회차 (제목)<input id="sEp" maxlength="100" placeholder="예: 12화 또는 영상 제목"></label>
        </div>
        <label for="sImg">포스터 이미지<input id="sImg" type="file" accept="image/*"></label>
        <div class="curimg" id="sCur" hidden></div>
        <div class="btns">
          <button class="primary" type="submit" id="sSubmit">등록하기</button>
          <button class="ghost" type="button" id="sCancel" hidden>수정 취소</button>
        </div>
      </form>
    </div>
    <div class="alist" id="sList"></div>
  </div>

  <div class="panel" data-panel="people" hidden style="grid-template-columns:1fr">
    <p class="note" style="font-size:15px;margin:0">이름을 고치면 그 인물의 아이템이 모두 함께 바뀌어요. 이미 있는 이름으로 고치면 두 인물이 하나로 합쳐져요.</p>
    <div class="alist" id="pList"></div>
  </div>

  <div class="panel" data-panel="reports" hidden style="grid-template-columns:1fr">
    <div class="alist" id="rList"></div>
  </div>

  </div>
</main>`);
  $("#toast").insertAdjacentHTML("beforebegin",`<dialog class="pdlg" id="postDlg" aria-labelledby="pdHead">
  <form method="dialog" class="pd-top"><div><h2 id="pdHead">블로그·인스타 글</h2><p class="note" id="pdName"></p></div><button class="ghost">닫기</button></form>
  <section>
    <h3>네이버 블로그</h3>
    <label>제목<span class="pd-row"><input id="pdTitle" readonly><button type="button" class="ghost" data-pcopy="title">복사</button></span></label>
    <div class="pd-lab">본문 <button type="button" class="primary pd-sm" data-pcopy="body">본문 복사</button></div>
    <div class="pd-body" id="pdBody"></div>
    <p class="note">글쓰기 화면에 붙여 넣은 뒤, <b>📷 자리에 방송 캡처</b>를 넣고 그 줄은 지워 주세요. 출처 문구는 그대로 두세요.</p>
    <label>태그<span class="pd-row"><input id="pdTags" readonly><button type="button" class="ghost" data-pcopy="tags">복사</button></span></label>
  </section>
  <section>
    <h3>인스타그램</h3>
    <div class="pd-lab">캡션 <button type="button" class="primary pd-sm" data-pcopy="cap">캡션 복사</button></div>
    <textarea id="pdCap" rows="9" readonly></textarea>
    <p class="note">첫 장에 방송 캡처, 둘째 장에 아래 인스타 카드를 넣어 주세요.</p>
  </section>
  <div class="pd-imgs">
    <a class="ghost" id="pdOg" target="_blank" rel="noopener" download>블로그용 상품 카드 (가로)</a>
    <a class="ghost" id="pdInsta" target="_blank" rel="noopener" download>인스타 카드 (1080×1350)</a>
    <p class="note" id="pdNoImg" hidden>상품 사진이 없어 카드 이미지를 만들지 않았어요.</p>
    <p class="note">새로 등록한 아이템은 1시간쯤 뒤에 카드 이미지가 생겨요.</p>
  </div>
</dialog>`);
})();

/* ---------- admin ---------- */
$("#iCat").innerHTML=Object.entries(CATS).map(([k,v])=>`<option value="${k}">${v}</option>`).join("");
$("#sPlat").innerHTML=PLATS.map(p=>`<option>${p}</option>`).join("");
$("#iPlat").innerHTML=`<option value="">고르기</option>`+PLATS.map(p=>`<option>${p}</option>`).join("");
const findShow=t=>S.shows.find(s=>norm(s.title)===norm(t));
function renderShowSelect(){
  $("#showOptions").innerHTML=S.shows.map(s=>`<option value="${esc(s.title)}">`).join("");
  syncShowNote();
}
function syncShowNote(){
  const t=$("#iShow").value.trim(),s=t&&findShow(t);
  if(s){$("#iPlat").value=PLATS.includes(s.platform)?s.platform:"기타";$("#iPlat").disabled=false;$("#iShowNote").textContent="등록된 프로그램이에요. 플랫폼을 바꾸면 저장할 때 이 프로그램의 플랫폼도 같이 바뀌어요."}
  else{$("#iPlat").disabled=false;$("#iShowNote").textContent=t?"새 프로그램이에요. 플랫폼을 고르면 저장할 때 함께 추가돼요.":"프로그램이 없는 아이템(브랜드 행사·화보·SNS 등)은 프로그램을 비우고, 플랫폼에서 '행사·포토콜'·'화보·광고' 같은 종류를 골라 주세요. 어디서 입었는지는 '회차 · 상황' 칸에 쓰면 돼요."}
}
$("#iShow").addEventListener("input",syncShowNote);
const findPerson=n=>S.people.find(p=>norm(p.name)===norm(n));
function syncPersonNote(){
  const t=$("#iPerson").value.trim(),p=t&&findPerson(t);
  $("#iPersonNote").textContent=!t?"목록에서 고르거나 새 이름을 쓰면 인물로 추가돼요.":p?(p.name===t?"등록된 인물이에요.":`‘${p.name}’(으)로 저장돼요.`):"새 인물로 추가돼요.";
}
$("#iPerson").addEventListener("input",syncPersonNote);
async function ensurePerson(name){
  const p=findPerson(name);if(p)return p;
  const r=await sb.from("people").insert({name}).select("id,name").single();
  if(r.error){
    if(/relation|does not exist|schema cache/i.test(r.error.message||""))throw new Error("SQL_PEOPLE");
    const again=await sb.from("people").select("id,name").eq("name_key",norm(name)).maybeSingle();
    if(again.data)return toPerson(again.data);
    throw r.error;
  }
  const np=toPerson(r.data);S.people.push(np);return np;
}
/* 추가 구매처 줄 */
function linkRow(l={}){
  const d=document.createElement("div");d.className="lrow";
  d.innerHTML=`<input class="lshop" maxlength="20" list="shopNames" placeholder="쇼핑몰 (고르거나 입력)" aria-label="쇼핑몰 이름" value="${esc(l.shop||"")}">
   <input class="lurl" type="url" maxlength="600" placeholder="https://" aria-label="구매 링크" value="${esc(l.url||"")}">
   <input class="lprice" type="number" min="0" step="1" placeholder="가격(원)" aria-label="이 구매처 가격(원)" value="${hasNum(l.price)?l.price:""}">
   <label class="laff"><input type="checkbox" class="lafc"${l.aff?" checked":""}> 내 제휴</label>
   <button type="button" class="ghost lrm" aria-label="이 구매처 빼기">빼기</button>`;
  return d;
}
function setLinks(ls){const box=$("#iLinks");box.innerHTML="";(ls||[]).forEach(l=>box.appendChild(linkRow(l)));$("#iAddLink").hidden=box.children.length>=5}
function readLinks(){
  const prev=editI?(S.items.find(i=>i.id===editI)?.links||[]):[];
  return $$("#iLinks .lrow").map(r=>{
    const url=r.querySelector(".lurl").value.trim(),pv=r.querySelector(".lprice").value;
    const price=pv===""?null:Math.round(+pv);
    const old=prev.find(o=>o&&o.url===url)||{};
    const l={shop:r.querySelector(".lshop").value.trim(),url,aff:r.querySelector(".lafc").checked,price};
    if(old.price===price&&price!==null){ // 가격을 안 바꿨으면 자동 확인 기록을 그대로 둬요
      for(const k of ["list","checked_at","failed","src"])if(old[k]!==undefined)l[k]=old[k];
    }else if(price!==null)l.src="manual";
    return l;
  }).filter(l=>l.url);
}
$("#iAddLink").addEventListener("click",()=>{$("#iLinks").appendChild(linkRow());$("#iAddLink").hidden=$("#iLinks").children.length>=5;$("#iLinks").lastElementChild.querySelector(".lurl").focus()});
/* 쇼핑몰 이름 목록 (직접 입력도 돼요) */
$("#shopNames").innerHTML=[...new Set(["네이버쇼핑","네이버 스마트스토어",...SHOPS.map(s=>s[1])])].map(n=>`<option value="${esc(n)}">`).join("");
/* 구매 링크를 넣으면 쇼핑몰 칸이 비어 있을 때 이름을 채워요 */
$("#iLinks").addEventListener("change",e=>{
  const u=e.target.closest(".lurl");if(!u)return;
  const s=u.closest(".lrow").querySelector(".lshop");
  if(!s.value.trim()&&/^https?:\/\//i.test(u.value.trim())){const n=shopName(u.value.trim());if(n&&n!=="구매처"&&!/\./.test(n))s.value=n}
});
$("#iLinks").addEventListener("click",e=>{const b=e.target.closest(".lrm");if(!b)return;b.closest(".lrow").remove();$("#iAddLink").hidden=false});
let editI=null,editS=null,iImg=null,sImg=null,armed=null,fetchedImg=null,fetchedList=null,fromReport=null,lastFetched="";
function curImg(box,url,which){
  if(!okUrl(url)){$(box).hidden=true;$(box).innerHTML="";return}
  $(box).hidden=false;$(box).innerHTML=`<img src="${esc(url)}" alt=""><span class="note">현재 이미지</span><button type="button" class="ghost" data-rmimg="${which}">이미지 빼기</button>`;
}
function delBtn(kind,id){return `<button type="button" class="ghost danger" data-del="${kind}:${esc(id)}">${armed===kind+":"+id?"정말 삭제":"삭제"}</button>`}
// 제보함: 글 속 주소를 누를 수 있게, 그리고 쇼핑몰 검색 바로가기
function linkify(t){return esc(t).replace(/https?:\/\/[^\s<]+/g,u=>`<a href="${u}" target="_blank" rel="noopener noreferrer">${u.length>60?u.slice(0,60)+"…":u}</a>`)}
const SHOP_SEARCH=[["네이버쇼핑","https://search.shopping.naver.com/search/all?query="],["쿠팡","https://www.coupang.com/np/search?q="],["무신사","https://www.musinsa.com/search/goods?keyword="],["올리브영","https://www.oliveyoung.co.kr/store/search/getSearchMain.do?query="]];
function shopSearch(q){q=encodeURIComponent(q.trim());return SHOP_SEARCH.map(([n,u])=>`<a class="ghost sbtn" href="${u}${q}" target="_blank" rel="noopener noreferrer">${n}</a>`).join("")}
const shopUrlIn=t=>(String(t||"").match(/판매처: (https?:\/\/\S+)/)||[])[1]||"";
/* ---------- 남의 제휴 링크 막기 ----------
   제휴·추적 표시(쿠팡 lptag·subid, 네이버 NaPm, utm_ 등)는 지우고,
   단축·제휴 링크(쿠팡 파트너스 등)는 '내 제휴 링크' 체크 없이는 쓰지 않아요. */
const TRACK_PARAM=/^(utm_|nt_|aff_)|^(fbclid|gclid|NaPm|nl-query|nl-ts-pid|lptag|subid|traceid|src|spec|addtag|ctag|wPcid|wRef|wTime|redirect|isAddedCart|sk|afSmartRedirect|tracelog)$/i;
const REDIRECT_HOST=/(^|\.)(link\.coupang\.com|coupa\.ng|s\.click\.aliexpress\.com|ali\.ski|a\.aliexpress\.com|click\.linkprice\.com|linkmoa\.kr|lase\.kr|app\.ac|adcr\.naver\.com|naver\.me|brandconnect\.naver\.com|bit\.ly|han\.gl|me2\.do|vo\.la|t\.ly|tinyurl\.com|linktr\.ee|link\.inpock\.co\.kr)$/i;
function cleanUrl(u){try{const x=new URL(u);let n=0;[...x.searchParams.keys()].forEach(k=>{if(TRACK_PARAM.test(k)){x.searchParams.delete(k);n++}});return{url:n?x.toString():u,removed:n}}catch(e){return{url:u,removed:0}}}
const isRedirect=u=>{try{const x=new URL(u);return REDIRECT_HOST.test(x.hostname)||isLinkPrice(x)}catch(e){return false}};
const REDIRECT_MSG="단축·제휴 링크예요. 내 제휴 링크라면 '내 제휴 링크' 체크를 해 주시고, 아니면 판매처 상품 페이지 주소로 바꿔 주세요 (남의 링크면 수수료가 그 사람에게 가요).";
/* ---------- 블로그·인스타 글 만들기 ----------
   등록한 아이템으로 블로그 글(제목·본문·태그)과 인스타 캡션을 만들어 복사해요.
   방송 캡처는 사이트에 두지 않고, 글에 넣을 자리와 출처 문구만 만들어 둬요. */
const SITE="https://wherefrom.store";
const josa=(w,a,b)=>{const c=String(w||"").trim().slice(-1).charCodeAt(0);return w+(c>=0xAC00&&c<=0xD7A3&&(c-0xAC00)%28?a:b)};
const tagify=s=>String(s||"").replace(/[\s·〈〉()\[\]#,]/g,"");
/* 블로그·인스타 글 만들기: 등록된 정보(방송, 인물, 브랜드, 가격, 구매처)만으로 글을 만들어요. 지어낸 내용은 넣지 않아요. */
const VERIFY_TXT={official:"방송에 나온 제품과 같은 제품이에요.",similar:"똑같은 제품은 찾지 못해서, 가장 비슷한 제품을 골랐어요.",guess:"아직 확인 중인 정보예요. 확실해지면 사이트에서 바로 고쳐 둘게요."};
/* 상품명이 너무 길면 제목용으로 줄여요 (품번 같은 영문·숫자 덩어리는 빼요) */
const shortName=n=>{let s=String(n||"").replace(/\b(?=[A-Z0-9-]*\d)[A-Z0-9-]{6,}\b/g,"").replace(/\s{2,}/g," ").trim();return s.length>26?s.slice(0,26).replace(/\s\S*$/,""):s};
function postFor(it){
  const sh=showOf(it.showId),show=sh.title||"",plat=show?sh.platform:it.platform,where=show||it.platform||"";
  const cat=CATS[it.cat]||"아이템",person=it.person||"",ep=it.ep||"";
  const fashion=["top","outer","bottom","dress","bag","hat","shoes","jewelry"].includes(it.cat);
  const verb=fashion?"착용한":it.cat==="food"?"먹은":"사용한";
  const links=buyLinks(it),aff=links.some(l=>l.aff),page=SITE+"/item/"+shortId(it.id)+"/";
  const priced=links.filter(l=>hasNum(l.price)).sort((a,b)=>a.price-b.price),low=priced[0];
  const when=it.priceCheckedAt?md(it.priceCheckedAt)+" 기준":"";
  const off=hasNum(it.listPrice)&&hasNum(it.price)&&it.listPrice>it.price?Math.round((1-it.price/it.listPrice)*100):0;
  const src=[plat&&plat!=="기타"?plat:"",show?"〈"+show+"〉":"",ep].filter(Boolean).join(" ");
  const who=person?josa(person,"이","가"):"";
  const sname=shortName(it.name)||it.name;
  const epS=ep.length<=12?ep:"",place=show?show+(epS?" "+epS:""):(epS||ep.slice(0,20)||plat||"");

  /* 제목: 검색하는 말(방송, 인물, 분류, 브랜드, 상품명, 가격·구매처)을 한 줄에 */
  const title=(place?"["+place+"] ":"")+[person,cat,"어디꺼?",it.brand,sname].filter(Boolean).join(" ")+" 가격·구매처 정리";
  const intro=[(place?place+"에서 ":"")+(who?who+" ":"")+verb+" "+cat+", 어디 건지 궁금하셨죠?",
    "정답은 "+josa(`${it.brand} ${it.name}`.trim(),"이에요","예요")+". 제품 정보, 가격, 구매처까지 한 번에 정리했어요."];

  /* 본문 조각: [종류, 내용] → HTML과 글자만 버전을 같이 만들어요 */
  const B=[];
  B.push(["p",intro[0]],["p",intro[1]]);
  B.push(["cap"]);
  if(src)B.push(["src","출처: "+src]);

  B.push(["h","1. "+(person?josa(person,"이","가")+" ":"")+verb+" "+cat+", 어떤 장면이었나요?"]);
  B.push(["p",(place?place+"에서 ":"")+(who?who+" ":"")+verb+" "+josa(cat,"이에요.","예요.")+(it.sceneTime?` (${it.sceneTime} 즈음)`:"")]);
  if(it.scene)B.push(["p",it.scene]);
  B.push(["p",VERIFY_TXT[it.verify]||VERIFY_TXT.guess]);

  B.push(["h","2. "+it.brand+" "+sname+" 제품 정보"]);
  const rows=[["브랜드",it.brand],["제품명",it.name],["분류",cat],
    hasNum(it.listPrice)&&off?["정가",won(it.listPrice)]:null,
    hasNum(it.price)?["판매가",won(it.price)+(off?` (${off}% 할인)`:"")]:null,
    hasNum(it.couponPrice)?["쿠폰 적용가",won(it.couponPrice)]:null,
    low&&links.length>1?["최저가",won(low.price)+" ("+low.shop+")"]:null,
    when?["가격 확인",when]:null,
    src?["방송",src]:null,person?["인물",person]:null].filter(Boolean);
  B.push(["table",rows]);
  if(okUrl(it.imageUrl))B.push(["img"]);

  if(links.length){
    B.push(["h",links.length>1?"3. 어디서 사면 제일 쌀까요?":"3. 어디서 살 수 있나요?"]);
    const ordered=[...priced,...links.filter(l=>!hasNum(l.price))];
    B.push(["links",ordered]);
    B.push(["note","가격은 할인·품절에 따라 바뀔 수 있어요. 사이트에서 매일 가격을 다시 확인해 최신 가격으로 고쳐 두고 있어요."]);
  }

  B.push(["h",(links.length?"4":"3")+". 자주 묻는 질문"]);
  const qa=[];
  qa.push([(person?person+(show?" "+show:"")+" ":"")+cat+" 어디 거예요?",josa(`${it.brand} ${it.name}`.trim(),"이에요.","예요.")+" "+(VERIFY_TXT[it.verify]||"")]);
  if(hasNum(it.price)||low)qa.push(["가격은 얼마예요?",(when?when+" ":"")+(low&&links.length>1?`가장 싼 곳은 ${low.shop} ${won(low.price)}이에요.`:won(it.price)+"이에요.")+(off?` 정가 ${won(it.listPrice)}에서 ${off}% 할인된 가격이에요.`:"")]);
  if(links.length)qa.push(["어디서 살 수 있어요?",[...new Set(links.map(l=>l.shop))].join(", ")+"에서 살 수 있어요. 위 구매처 링크로 바로 갈 수 있어요."]);
  const rel=S.items.filter(x=>x.id!==it.id&&((person&&x.person===person)||(it.showId&&x.showId===it.showId))).sort(byNew).slice(0,3);
  if(rel.length)qa.push([(person||show)+"의 다른 아이템도 있어요?",`네, 아래에 정리해 뒀어요.`]);
  B.push(["qa",qa]);
  if(rel.length)B.push(["rel",rel]);

  B.push(["h",(links.length?"5":"4")+". 마무리"]);
  B.push(["p",(place?place+"에 나온 ":"")+(who?who+" ":"")+verb+" "+josa(cat,"은","는")+" "+josa(`${it.brand} ${sname}`.trim(),"이었어요","였어요")+". 방송에 나온 다른 아이템이 궁금하면 언제든 어디꺼야?에서 찾아보세요."]);
  B.push(["go"]);
  if(aff)B.push(["aff","이 글에는 제휴 링크가 있어요. 링크로 구매하면 어디꺼야?가 일정 수수료를 받을 수 있어요."]);

  /* HTML (네이버 글쓰기 화면에 붙여 넣기용) */
  const gray=t=>`<span style="color:#888888;font-size:13px">${esc(t)}</span>`;
  const cell="border:1px solid #dddddd;padding:8px 10px;font-size:14px";
  const relUrl=x=>SITE+"/item/"+shortId(x.id)+"/";
  const linkLine=l=>`${l.lowest?"⭐ ":""}<a href="${esc(l.url)}"><b>${esc(l.shop)}</b>${hasNum(l.price)?" "+won(l.price):""}</a>${l.lowest?" (최저가)":""}`;
  const H={
    p:t=>`<p>${esc(t)}</p>`,
    cap:()=>`<p><br></p><p style="text-align:center"><b>📷 [여기에 방송 캡처 넣기]</b></p>`,
    src:t=>`<p style="text-align:center">${gray(t)}</p>`,
    h:t=>`<p><br></p><h3>${esc(t)}</h3>`,
    table:r=>`<table style="border-collapse:collapse;width:100%">${r.map(([k,v])=>`<tr><td style="${cell};background:#f6f2ec;width:28%"><b>${esc(k)}</b></td><td style="${cell}">${esc(v)}</td></tr>`).join("")}</table>`,
    img:()=>`<p><br></p><p style="text-align:center"><a href="${esc(page)}"><img src="${esc(page)}og.jpg" alt="${esc(it.brand+" "+it.name)}"></a></p><p style="text-align:center"><a href="${esc(page)}">${gray("사진을 누르면 어디꺼야?에서 볼 수 있어요")}</a></p>`,
    links:ls=>`<p>${ls.map(linkLine).join("<br>")}</p>`,
    note:t=>`<p>${gray(t)}</p>`,
    qa:q=>q.map(([a,b])=>`<p><b>Q. ${esc(a)}</b><br>A. ${esc(b)}</p>`).join(""),
    rel:r=>`<p>${r.map(x=>`👉 <a href="${esc(relUrl(x))}">${esc([x.person,x.brand,shortName(x.name)].filter(Boolean).join(" · "))}</a>`).join("<br>")}</p>`,
    go:()=>`<p><br></p><p>👉 <a href="${esc(page)}"><b>어디꺼야?에서 ${esc(it.brand)} ${esc(sname)} 자세히 보기</b></a></p><p>방송에 나온 다른 아이템도 <a href="${SITE}/">wherefrom.store</a>에서 찾아보세요.</p>`,
    aff:t=>`<p><br></p><p>${gray(t)}</p>`
  };
  const body=B.map(([k,v])=>H[k](v)).join("");

  /* 글자만 (복사가 안 될 때) */
  const T={
    p:t=>t,cap:()=>"\n📷 [여기에 방송 캡처 넣기]",src:t=>t,h:t=>"\n"+t,
    table:r=>r.map(([k,v])=>k+": "+v).join("\n"),img:()=>"",
    links:ls=>ls.map(l=>(l.lowest?"⭐ ":"")+l.shop+(hasNum(l.price)?" "+won(l.price):"")+(l.lowest?" (최저가)":"")+" "+l.url).join("\n"),
    note:t=>t,qa:q=>q.map(([a,b])=>"Q. "+a+"\nA. "+b).join("\n\n"),
    rel:r=>r.map(x=>"👉 "+[x.person,x.brand,shortName(x.name)].filter(Boolean).join(" · ")+" "+relUrl(x)).join("\n"),
    go:()=>"\n👉 어디꺼야?에서 자세히 보기 "+page,aff:t=>"\n"+t
  };
  const text=B.map(([k,v])=>T[k](v)).filter(s=>s!=="").join("\n").replace(/\n{3,}/g,"\n\n").trim();

  /* 태그: 사람들이 검색하는 조합 위주 */
  const tags=[...new Set([show,person,it.brand,cat,person&&person+cat,person&&show&&person+show,show&&show+cat,it.brand&&it.brand+cat,tagify(sname).length<=15&&sname,
    person&&person+(fashion?"패션":"템"),fashion&&show&&show+"패션",it.brand&&it.brand+"가격",person&&cat+"어디꺼",
    "방송아이템",fashion?"연예인패션":"연예인템","어디꺼야"].map(tagify).filter(Boolean))].slice(0,30);
  const igTags=[...new Set([...tags,person&&person+(fashion?"착용":"템"),it.brand&&tagify(it.brand)+"정보","연예인템","방송템","정보공유"].map(tagify).filter(Boolean))].slice(0,15);
  const caption=[
    [where+(ep?" "+ep:""),who?who+" "+verb+" "+cat:cat].filter(Boolean).join(" ")+" 👀","",
    "✔️ "+it.brand,"✔️ "+it.name,
    hasNum(it.price)?"💰 "+won(it.price)+(off?` (${off}% 할인)`:"")+(when?" · "+when:""):"",
    low&&links.length>1?"⭐ 최저가 "+low.shop+" "+won(low.price):"",
    links.length?"🛒 "+[...new Set(links.map(l=>l.shop))].join(" · "):"","",
    src?"📷 출처: "+src:"","더 많은 방송 아이템은 프로필 링크에서 👉 wherefrom.store",aff?"※ 제휴 링크로 구매하면 수수료를 받을 수 있어요.":"","",
    igTags.map(t=>"#"+t).join(" ")
  ].filter((s,i,a)=>s!==""||a[i-1]!=="").join("\n").replace(/\n{3,}/g,"\n\n").trim();
  return {title,body,text,tags:tags.join(","),caption,og:page+"og.jpg",insta:page+"insta.jpg",hasImg:okUrl(it.imageUrl)};
}
let curPost=null;
function openPost(id){
  const it=S.items.find(i=>i.id===id);if(!it)return;
  const p=curPost=postFor(it);
  $("#pdName").textContent=it.brand+" · "+it.name;
  $("#pdTitle").value=p.title;$("#pdBody").innerHTML=p.body;$("#pdTags").value=p.tags;$("#pdCap").value=p.caption;
  $("#pdOg").href=p.og;$("#pdInsta").href=p.insta;$("#pdOg").hidden=$("#pdInsta").hidden=!p.hasImg;$("#pdNoImg").hidden=p.hasImg;
  $("#postDlg").append($("#toast")); // 창 위에 알림이 보이게
  $("#postDlg").showModal();
}
$("#postDlg").addEventListener("close",()=>document.body.append($("#toast")));
async function copyRich(html,text){
  try{if(window.ClipboardItem){await navigator.clipboard.write([new ClipboardItem({"text/html":new Blob([html],{type:"text/html"}),"text/plain":new Blob([text],{type:"text/plain"})})]);return true}}catch(e){}
  try{await navigator.clipboard.writeText(text);return true}catch(e){return false}
}
$("#postDlg").addEventListener("click",async e=>{
  const b=e.target.closest("[data-pcopy]");if(!b||!curPost)return;
  const k=b.dataset.pcopy,p=curPost,plain={title:p.title,body:p.text,tags:p.tags,cap:p.caption}[k];
  let ok=false;
  if(k==="body")ok=await copyRich(p.body,p.text);
  else try{await navigator.clipboard.writeText(plain);ok=true}catch(err){}
  const msg={title:"제목을 복사했어요",body:"본문을 복사했어요. 블로그에 붙여 넣고 📷 자리에 방송 캡처를 넣어 주세요",tags:"태그를 복사했어요",cap:"인스타 캡션을 복사했어요"}[k];
  ok?toast(msg):prompt("이 내용을 복사해 주세요",plain);
});
function renderAdmin(){
  if(!S.owner)return;
  $$("#admTabs [data-tab]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.tab===tab));
  $$("[data-panel]").forEach(p=>p.hidden=p.dataset.panel!==tab);
  const lq=norm($("#iListQ").value);
  const ilist=[...S.items].sort(byNew).filter(it=>!lq||hitQuery($("#iListQ").value,[it.brand,it.name,it.person,showOf(it.showId).title,it.ep].join(" ")));
  $("#iListCount").textContent=S.items.length?(lq?`찾은 아이템 ${ilist.length}개 / 전체 ${S.items.length}개`:`등록한 아이템 ${S.items.length}개`):"";
  $("#iList").innerHTML=!S.items.length?`<p class="empty">등록된 아이템이 없어요. 왼쪽에서 첫 아이템을 등록해 보세요.</p>`:!ilist.length?`<p class="empty">찾는 아이템이 없어요.</p>`:ilist.map(it=>`<div class="arow">${thumb(it)}
    <div style="min-width:0"><b>${esc(it.brand)} · ${esc(it.name)}</b><span>${esc([it.person,[showOf(it.showId).title||it.platform,it.ep].filter(Boolean).join(" ")||"프로그램 없음"].join(" · "))} · ${won(it.price)}${it.priceCheckFailed?" · <em class=\"warn\">가격 확인 실패</em>":it.priceCheckedAt?" · "+md(it.priceCheckedAt)+" 확인":""}</span></div>
    <div class="btns"><button class="ghost" data-post="${esc(it.id)}">블로그·인스타</button><button class="ghost" data-copyurl="${esc(it.id)}">주소 복사</button><button class="ghost" data-edit="item:${esc(it.id)}">수정</button>${delBtn("item",it.id)}</div></div>`).join("");
  $("#sList").innerHTML=S.shows.length?[...S.shows].sort((a,b)=>String(b.updatedAt||"").localeCompare(String(a.updatedAt||""))).map(s=>`<div class="arow">
    <div class="pv" style="background:${colorOf(s)}">${okUrl(s.posterUrl)?`<img src="${esc(s.posterUrl)}" alt="">`:""}</div>
    <div style="min-width:0"><b>${esc(s.title)}</b><span>${esc(s.platform)} · ${esc(s.ep||"회차 없음")} · 아이템 ${countFor(s.id)}개</span></div>
    <div class="btns"><button class="ghost" data-edit="show:${esc(s.id)}">수정</button>${delBtn("show",s.id)}</div></div>`).join("")
    :`<p class="empty">등록된 프로그램이 없어요. 아이템을 올리면서 새 프로그램 이름을 쓰면 자동으로 추가돼요.</p>`;
  const pc={};S.items.forEach(i=>{const k=i.personId||("n:"+norm(i.person));pc[k]=(pc[k]||0)+1});
  $("#pList").innerHTML=!S.peopleOk?`<p class="empty">인물 목록을 쓰려면 수파베이스에서 004 SQL을 먼저 실행해 주세요.</p>`
    :S.people.length?S.people.map(p=>`<form class="arow prow" data-pid="${esc(p.id)}" style="grid-template-columns:minmax(0,1fr) auto auto">
    <label style="min-width:0"><span class="note">아이템 ${pc[p.id]||0}개</span><input class="pname" value="${esc(p.name)}" maxlength="40" aria-label="인물 이름"></label>
    <button class="ghost" type="submit">이름 저장</button>${pc[p.id]?"":delBtn("person",p.id)}</form>`).join("")
    :`<p class="empty">아직 등록된 인물이 없어요. 아이템을 등록하면 인물이 여기에 모여요.</p>`;
  $("#rList").innerHTML=S.reports.length?S.reports.map(r=>`<div class="rep">
    <div class="top"><b>${r.auto?`<em class="auto">자동 수집</em> `:""}${esc(r.show)}</b><span>${esc(r.ep||"")}${r.who?" · "+esc(r.who):""}${r.cat?" · "+esc(r.cat):""} · ${md(r.at)}</span></div>
    <p>${linkify(r.desc)}</p>
    ${r.auto&&(r.brand||r.name)?`<div class="btns shopq"><span class="note">판매처 찾기</span>${shopSearch(r.brand+" "+r.name)}</div>`:""}
    ${(r.auto&&isRedirect(shopUrlIn(r.desc)))||isRedirect(r.link)?`<p class="note warn">이 제보의 링크는 단축·제휴 링크라 남의 수수료 링크일 수 있어요. 구매 링크로 쓰지 말고 판매처에서 직접 찾아 주세요.</p>`:""}
    ${okUrl(r.link)&&/^https?:/i.test(r.link)?`<a class="note" href="${esc(r.link)}" target="_blank" rel="noopener noreferrer">${esc(r.link)}</a>`:""}
    <div class="btns"><button class="ghost" data-fromrep="${esc(r.id)}">이 제보로 아이템 등록</button>
    <button class="ghost danger" data-done="${esc(r.id)}">${armed==="rep:"+r.id?"정말 버리기":"버리기 (등록 안 함)"}</button></div></div>`).join("")
    :`<p class="empty">아직 들어온 제보가 없어요. 방문자가 제보를 보내면 여기에 쌓여요.</p>`;
  const n=S.reports.length;
  ["#repCount","#repCount2"].forEach(s=>{$(s).hidden=!n;$(s).textContent=n});
}
function resetIForm(keep){
  const kept=keep?{show:$("#iShow").value,ep:$("#iEp").value,person:$("#iPerson").value,plat:$("#iPlat").value}:null;
  const keepOn=$("#iKeep").checked;
  editI=null;iImg=null;fetchedImg=null;fetchedList=null;fromReport=null;lastFetched="";$("#iForm").reset();$("#iShop").dataset.auto="";$("#iKeep").checked=keepOn;$("#iRepNote").hidden=true;
  if(kept){$("#iShow").value=kept.show;$("#iEp").value=kept.ep;$("#iPerson").value=kept.person;$("#iPlat").value=kept.plat}setLinks([]);syncPersonNote();curImg("#iCur");$("#iFormTitle").textContent="아이템 등록";$("#iSubmit").textContent="등록하기";$("#iCancel").hidden=true;renderShowSelect()}
function resetSForm(){editS=null;sImg=null;$("#sForm").reset();curImg("#sCur");$("#sFormTitle").textContent="프로그램 등록";$("#sSubmit").textContent="등록하기";$("#sCancel").hidden=true}
async function shrink(f){
  // 큰 사진은 올리기 전에 가로세로 최대 1200px, webp로 줄여요
  if(!/^image\/(jpeg|png|webp|heic|heif|avif)$/i.test(f.type||""))return f;
  try{
    const bmp=await createImageBitmap(f);
    const k=Math.min(1,1200/Math.max(bmp.width,bmp.height));
    const w=Math.round(bmp.width*k),h=Math.round(bmp.height*k);
    const c=document.createElement("canvas");c.width=w;c.height=h;c.getContext("2d").drawImage(bmp,0,0,w,h);
    const blob=await new Promise(r=>c.toBlob(r,"image/webp",.82));
    if(!blob||blob.type!=="image/webp"||(k===1&&blob.size>=f.size))return f;
    return new File([blob],f.name.replace(/\.[^.]+$/,"")+".webp",{type:"image/webp"});
  }catch(e){return f}
}
async function upload(input){
  let f=input.files&&input.files[0];if(!f)return null;
  f=await shrink(f);
  const ext=((f.name.split(".").pop()||"jpg").toLowerCase().replace(/[^a-z0-9]/g,""))||"jpg";
  const path=`${Date.now().toString(36)}-${Math.random().toString(36).slice(2,8)}.${ext}`;
  const {error}=await sb.storage.from("images").upload(path,f,{contentType:f.type||undefined,upsert:false});
  if(error)throw error;
  return sb.storage.from("images").getPublicUrl(path).data.publicUrl;
}
function dbErr(e){console.error(e);toast("저장하지 못했어요. 로그인 상태를 확인하고 다시 시도해 주세요")}
const must=r=>{if(r.error)throw r.error;return r};

/* 연속 등록 체크 상태 기억 */
try{$("#iKeep").checked=localStorage.getItem("eodi_keep")==="1"}catch(e){}
$("#iKeep").addEventListener("change",()=>{try{localStorage.setItem("eodi_keep",$("#iKeep").checked?"1":"0")}catch(e){}});
$("#iForm").addEventListener("submit",async e=>{
  e.preventDefault();if(!sb||!S.owner)return;
  const rows=[[$("#iUrl"),$("#iAff")],...$$("#iLinks .lrow").map(r=>[r.querySelector(".lurl"),r.querySelector(".lafc")])];
  const bad=rows.find(([u,a])=>u.value.trim()&&!a.checked&&isRedirect(u.value.trim()));
  if(bad){toast("단축·제휴 링크가 있어요. 내 제휴 링크면 체크를, 아니면 판매처 주소로 바꿔 주세요");$("#iFetchNote").textContent=REDIRECT_MSG;bad[0].focus();return}
  rows.forEach(([u,a])=>{if(u.value.trim()&&!a.checked)u.value=cleanUrl(u.value.trim()).url});
  const btn=$("#iSubmit");btn.disabled=true;
  try{
    const up=await upload($("#iImg"));
    const price=$("#iPrice").value===""?null:Math.round(+$("#iPrice").value);
    const now=new Date().toISOString();
    const prev=editI?S.items.find(i=>i.id===editI)||{}:{};
    const title=$("#iShow").value.trim(),ep=$("#iEp").value.trim();
    let show=title?findShow(title):null,made=false;
    if(title&&!show){
      const r=must(await sb.from("shows").insert({title,platform:$("#iPlat").value||"기타",ep}).select().single());
      show={id:r.data.id};made=true;
    }
    const person=await ensurePerson($("#iPerson").value.trim());
    const doc={brand:$("#iBrand").value.trim(),name:$("#iName").value.trim(),cat:$("#iCat").value,price,
      person:person.name,person_id:person.id,verify:$("#iVerify").value,
      show_id:show?show.id:null,platform:show?null:($("#iPlat").value||null),ep,scene:$("#iScene").value.trim(),
      buy_url:$("#iUrl").value.trim(),buy_shop:$("#iShop").value.trim()||null,buy_affiliate:$("#iAff").checked,links:readLinks(),
      image_url:up||fetchedImg||(iImg===false?"":(prev.imageUrl||"")),updated_at:now};
    if(fetchedList)doc.list_price=fetchedList;
    if(editI)must(await sb.from("items").update(doc).eq("id",editI));else must(await sb.from("items").insert(doc));
    /* 등록된 프로그램인데 플랫폼을 바꿨으면 프로그램 정보도 고쳐요 (목록에 없는 옛 플랫폼은 '기타'로 보이니 그대로 두면 안 바꿔요) */
    const plat=$("#iPlat").value,platChanged=show&&!made&&plat&&plat!==show.platform&&(PLATS.includes(show.platform)||plat!=="기타");
    if(platChanged)must(await sb.from("shows").update({platform:plat}).eq("id",show.id));
    if(show&&!made&&!editI)must(await sb.from("shows").update({updated_at:now,...(ep?{ep}:{})}).eq("id",show.id));
    const wasEdit=!!editI,rep=fromReport;
    let repDone=false;
    if(rep&&!wasEdit){try{must(await sb.from("reports").delete().eq("id",rep));repDone=true}catch(e){console.error(e)}}
    toast((wasEdit?"아이템을 수정했어요":"아이템을 등록했어요")+(made?` · ‘${title}’ 프로그램도 추가했어요`:platChanged?` · ‘${title}’ 플랫폼을 ${plat}(으)로 바꿨어요`:"")+(repDone?" · 제보함에서도 뺐어요":""));
    const keep=!wasEdit&&$("#iKeep").checked;
    resetIForm(keep);
    if(repDone)await loadReports();
    await loadData();
    if(keep){$("#iForm").scrollIntoView({behavior:"smooth",block:"start"});$("#iUrl").focus()}
  }catch(err){err&&err.message==="SQL_PEOPLE"?toast("수파베이스에서 004 SQL을 먼저 실행해 주세요"):dbErr(err)}
  btn.disabled=false;
});
$("#sForm").addEventListener("submit",async e=>{
  e.preventDefault();if(!sb||!S.owner)return;
  const btn=$("#sSubmit");btn.disabled=true;
  try{
    const up=await upload($("#sImg"));
    const now=new Date().toISOString();
    const prev=editS?S.shows.find(s=>s.id===editS)||{}:{};
    const doc={title:$("#sTitle").value.trim(),platform:$("#sPlat").value,ep:$("#sEp").value.trim(),
      poster_url:up||(sImg===false?"":(prev.posterUrl||""))};
    if(editS)must(await sb.from("shows").update(doc).eq("id",editS));else must(await sb.from("shows").insert({...doc,updated_at:now}));
    toast(editS?"프로그램을 수정했어요":"프로그램을 등록했어요");resetSForm();
    await loadData();
  }catch(err){dbErr(err)}
  btn.disabled=false;
});
$("#iCancel").addEventListener("click",()=>resetIForm());
/* 대표 구매 링크를 넣으면, 판매처 칸이 비어 있거나 자동으로 채운 값일 때 쇼핑몰 이름을 채워요 */
function autoShop(){
  const u=$("#iUrl").value.trim(),s=$("#iShop");
  if(s.value.trim()&&s.value!==s.dataset.auto)return; // 직접 적은 이름은 그대로 둬요
  let n="";if(/^https?:\/\//i.test(u)){n=shopName(u);if(!n||n==="구매처"||/\./.test(n))n=""}
  s.value=n;s.dataset.auto=n;
}
$("#iUrl").addEventListener("input",autoShop);
$("#iShop").addEventListener("input",()=>{$("#iShop").dataset.auto=""});
$("#iUrl").addEventListener("paste",()=>setTimeout(()=>{
  let u=$("#iUrl").value.trim();
  if(!/^https?:\/\//i.test(u))return;
  if(!$("#iAff").checked){
    if(isRedirect(u)){$("#iFetchNote").textContent=REDIRECT_MSG;return}
    const c=cleanUrl(u);if(c.removed){$("#iUrl").value=u=c.url;toast("링크 속 추적·제휴 표시를 지웠어요")}
  }
  if(u!==lastFetched&&!$("#iFetch").disabled)$("#iFetch").click();
},0));
$("#iFetch").addEventListener("click",async e=>{
  const url=$("#iUrl").value.trim();lastFetched=url;
  if(!/^https?:\/\//i.test(url)){toast("상품 링크를 먼저 붙여 넣어 주세요");$("#iUrl").focus();return}
  if(!sb||!S.owner)return;
  // 짧은 제휴 링크는 열면 클릭으로 잡혀요(가짜 클릭). 네이버 스마트스토어는 프로그램 접속을 막아 둬서 어차피 못 읽어요.
  const host=(()=>{try{return new URL(url).hostname.replace(/^(www|m)\./,"")}catch(e){return ""}})();
  if(/(^|\.)(naver\.me|brandconnect\.naver\.com|smartstore\.naver\.com|brand\.naver\.com)$/i.test(host)){
    $("#iFetchNote").textContent="네이버 스마트스토어·브랜드커넥트 링크는 상품 정보를 불러올 수 없어요(네이버가 막아 둬요). 브랜드·상품명·가격·사진은 직접 넣어 주세요. 같은 상품이 W컨셉·무신사·롯데온에 있으면 그 링크로 먼저 불러온 뒤, 구매 링크만 이 링크로 바꿔도 돼요.";return}
  if(isRedirect(url)&&realUrl(url)===url){
    $("#iFetchNote").textContent="짧은 제휴 링크는 열면 클릭으로 잡혀서 불러오지 않아요. 상품 페이지 주소로 먼저 불러온 뒤, 구매 링크를 이 제휴 링크로 바꿔 주세요.";return}
  const btn=e.target;btn.disabled=true;btn.textContent="불러오는 중…";$("#iFetchNote").textContent="쇼핑몰에서 정보를 가져오는 중이에요. 몇 초 걸려요.";
  try{
    const {data,error}=await sb.functions.invoke("fetch-product",{body:{url:realUrl(url)}});
    if(error)throw error;
    if(!data||data.error){$("#iFetchNote").textContent=(data&&data.error)||"정보를 가져오지 못했어요. 직접 입력해 주세요.";return}
    const filled=[];
    if(data.brand){$("#iBrand").value=data.brand;filled.push("브랜드")}
    if(data.name){$("#iName").value=data.name;filled.push("상품명")}
    if(data.price){$("#iPrice").value=data.price;filled.push("가격")}
    if(data.cat&&CATS[data.cat]){$("#iCat").value=data.cat;filled.push("분류("+CATS[data.cat]+")")}
    fetchedList=data.listPrice||null;
    if(data.imageUrl){fetchedImg=data.imageUrl;iImg=null;$("#iImg").value="";curImg("#iCur",data.imageUrl,"i");filled.push("이미지")}
    $("#iFetchNote").textContent=filled.length?`채운 항목: ${filled.join(", ")}. 내용을 확인하고 인물·프로그램·회차를 골라 주세요.`:"가져온 정보가 없어요. 직접 입력해 주세요.";
  }catch(err){
    console.error(err);
    $("#iFetchNote").textContent=/not found|404|Failed to send|FunctionsFetchError|FunctionsHttpError/i.test(String(err&&(err.name+err.message)))
      ?"불러오기 기능이 아직 설치되지 않았어요(수파베이스 함수 fetch-product).":"정보를 가져오지 못했어요. 직접 입력해 주세요.";
  }finally{btn.disabled=false;btn.textContent="링크로 불러오기"}
});
$("#iListQ").addEventListener("input",()=>renderAdmin());
$("#pList").addEventListener("submit",async e=>{
  const f=e.target.closest(".prow");if(!f)return;e.preventDefault();
  const id=f.dataset.pid,name=f.querySelector(".pname").value.trim(),cur=S.people.find(p=>p.id===id);
  if(!cur||!name||name===cur.name)return;
  const btn=f.querySelector("button[type=submit]");btn.disabled=true;
  try{
    const other=S.people.find(p=>p.id!==id&&norm(p.name)===norm(name));
    if(other){ // 같은 사람: 아이템을 옮기고 합치기
      must(await sb.from("items").update({person_id:other.id,person:other.name}).eq("person_id",id));
      must(await sb.from("people").delete().eq("id",id));
      toast(`‘${cur.name}’을(를) ‘${other.name}’(으)로 합쳤어요`);
    }else{
      must(await sb.from("people").update({name}).eq("id",id));
      must(await sb.from("items").update({person:name}).eq("person_id",id));
      toast("이름을 바꿨어요");
    }
    await loadData();
  }catch(err){dbErr(err)}
  btn.disabled=false;
});
$("#sCancel").addEventListener("click",resetSForm);

function fillItem(it){
  editI=it.id;iImg=null;
  $("#iBrand").value=it.brand||"";$("#iName").value=it.name||"";$("#iCat").value=it.cat||"top";
  $("#iPrice").value=typeof it.price==="number"?it.price:"";$("#iPerson").value=it.person||"";
  $("#iShow").value=S.shows.find(s=>s.id===it.showId)?.title||"";syncShowNote();if(!it.showId)$("#iPlat").value=it.platform||"";
  $("#iEp").value=it.ep||"";$("#iVerify").value=it.verify||"guess";$("#iScene").value=it.scene||"";$("#iUrl").value=it.buyUrl||"";$("#iShop").value=it.buyShop||"";$("#iShop").dataset.auto="";$("#iAff").checked=!!it.buyAffiliate;setLinks(it.links);syncPersonNote();
  $("#iImg").value="";curImg("#iCur",it.imageUrl,"i");
  $("#iFormTitle").textContent="아이템 수정";$("#iSubmit").textContent="수정 저장";$("#iCancel").hidden=false;
  $("#iForm").scrollIntoView({behavior:"smooth",block:"start"});
}
function fillShow(s){
  editS=s.id;sImg=null;
  $("#sTitle").value=s.title||"";$("#sPlat").value=PLATS.includes(s.platform)?s.platform:"기타";$("#sEp").value=s.ep||"";
  $("#sImg").value="";curImg("#sCur",s.posterUrl,"s");
  $("#sFormTitle").textContent="프로그램 수정";$("#sSubmit").textContent="수정 저장";$("#sCancel").hidden=false;
  $("#sForm").scrollIntoView({behavior:"smooth",block:"start"});
}

/* ---------- 로그인·비밀번호 ---------- */
$("#loginForm").addEventListener("submit",async e=>{
  e.preventDefault();if(!sb)return;
  const email=$("#loginEmail").value.trim(),password=$("#loginPw").value;
  if(!password){toast("비밀번호를 넣어 주세요. 아직 없다면 메일로 로그인 링크를 받아 주세요");$("#loginPw").focus();return}
  const btn=e.target.querySelector("button[type=submit]");btn.disabled=true;
  const {error}=await sb.auth.signInWithPassword({email,password});
  if(error)toast(/invalid/i.test(error.message||"")?"이메일이나 비밀번호가 맞지 않아요":"로그인하지 못했어요. 잠시 후 다시 시도해 주세요");
  else $("#loginPw").value="";
  btn.disabled=false;
});
$("#loginLink").addEventListener("click",async e=>{
  if(!sb)return;
  const email=$("#loginEmail").value.trim();
  if(!$("#loginEmail").checkValidity()||!email){toast("이메일을 먼저 넣어 주세요");$("#loginEmail").focus();return}
  e.target.disabled=true;
  const {error}=await sb.auth.signInWithOtp({email,options:{emailRedirectTo:location.origin+location.pathname+"#admin"}});
  toast(error?(/rate|limit|seconds/i.test(error.message||"")?"메일을 너무 자주 요청했어요. 한 시간쯤 뒤에 다시 시도해 주세요":"로그인 링크를 보내지 못했어요. 잠시 후 다시 시도해 주세요"):"메일함에서 로그인 링크를 눌러 주세요");
  e.target.disabled=false;
});
$("#pwToggle").addEventListener("click",()=>{$("#pwForm").hidden=!$("#pwForm").hidden;if(!$("#pwForm").hidden)$("#pwNew").focus()});
$("#pwForm").addEventListener("submit",async e=>{
  e.preventDefault();if(!sb)return;
  const a=$("#pwNew").value,b=$("#pwNew2").value;
  if(a!==b){toast("두 비밀번호가 달라요");return}
  const btn=e.target.querySelector("button[type=submit]");btn.disabled=true;
  const {error}=await sb.auth.updateUser({password:a});
  if(error)toast(/reauth|recent/i.test(error.message||"")?"보안을 위해 메일 링크로 다시 로그인한 뒤 바로 설정해 주세요":"비밀번호를 저장하지 못했어요: "+error.message);
  else{e.target.reset();e.target.hidden=true;toast("비밀번호를 저장했어요. 다음부터 이메일과 비밀번호로 로그인하세요")}
  btn.disabled=false;
});
$("#logout").addEventListener("click",async()=>{if(sb)await sb.auth.signOut();S.owner=false;S.reports=[];location.hash="";route()});

/* ---------- 버튼 ---------- */
document.addEventListener("click",async e=>{
  const b=e.target.closest("button");if(!b)return;
  if(b.dataset.post)return openPost(b.dataset.post);
  if(b.dataset.copyurl){const it=S.items.find(i=>i.id===b.dataset.copyurl);if(!it)return;const url=itemUrl(it);
    try{await navigator.clipboard.writeText(url);toast("아이템 주소를 복사했어요. 새로 올린 아이템은 1시간쯤 뒤에 페이지가 생겨요")}catch(e){prompt("이 주소를 복사해 주세요",url)}return}
  if(b.dataset.tab){tab=b.dataset.tab;armed=null;renderAdmin();return}
  if(b.dataset.rmimg){if(b.dataset.rmimg==="i"){iImg=false;fetchedImg=null;curImg("#iCur")}else{sImg=false;curImg("#sCur")}return}
  if(b.dataset.edit){const [k,id]=b.dataset.edit.split(":");
    if(k==="item"){const it=S.items.find(i=>i.id===id);if(it)fillItem(it)}else{const s=S.shows.find(x=>x.id===id);if(s)fillShow(s)}return}
  if(b.dataset.del){
    const key=b.dataset.del,[k,id]=key.split(":");
    if(armed!==key){armed=key;renderAdmin();return}
    armed=null;
    if(k==="show"&&countFor(id)){toast(`이 프로그램에 아이템 ${countFor(id)}개가 있어요. 아이템을 먼저 지워 주세요`);renderAdmin();return}
    try{must(await sb.from(k==="item"?"items":k==="person"?"people":"shows").delete().eq("id",id));toast("삭제했어요");
      if(k==="item"&&editI===id)resetIForm();if(k==="show"&&editS===id)resetSForm();await loadData()}catch(err){dbErr(err)}
    return}
  if(b.dataset.fromrep){const r=S.reports.find(x=>x.id===b.dataset.fromrep);if(!r)return;
    tab="items";renderAdmin();resetIForm();fromReport=r.id;
    $("#iPerson").value=r.who||"";$("#iEp").value=r.ep||"";$("#iScene").value=r.auto?"":(r.desc||"");
    if(r.brand)$("#iBrand").value=r.brand;if(r.name)$("#iName").value=r.name;
    if(r.auto&&shopUrlIn(r.desc)){const su=shopUrlIn(r.desc);
      if(isRedirect(su))setTimeout(()=>{$("#iFetchNote").textContent="블로그 글의 판매처 링크가 단축·제휴 링크라 넣지 않았어요 (남의 수수료 링크일 수 있어요). 제보함의 쇼핑몰 검색으로 상품을 찾아 주소를 직접 넣어 주세요."},0);
      else{$("#iUrl").value=cleanUrl(su).url;autoShop()}}
    const ck=Object.keys(CATS).find(k=>CATS[k]===r.cat)||(r.cat==="주얼리"?"jewelry":"");if(ck)$("#iCat").value=ck;
    const s=findShow(r.show);$("#iShow").value=s?s.title:(r.show||"");syncShowNote();
    toast(r.auto?(s?"자동 수집 내용을 채웠어요. 출처 글과 맞는지 확인하고 구매 링크를 넣어 주세요":"자동 수집 내용을 채웠어요. 새 프로그램이라 플랫폼도 골라 주세요")
      :s?"제보 내용을 채웠어요. 브랜드와 상품명을 넣어 주세요":"제보 내용을 채웠어요. 새 프로그램이라 플랫폼도 골라 주세요");
    $("#iRepNote").hidden=false;
    if(r.auto&&$("#iUrl").value&&$("#iUrl").value!==lastFetched)$("#iFetch").click();
    $("#iForm").scrollIntoView({behavior:"smooth",block:"start"});return}
  if(b.dataset.done&&armed!=="rep:"+b.dataset.done){armed="rep:"+b.dataset.done;renderAdmin();return} /* 한 번 더 눌러야 버려요 */
  if(b.dataset.done){armed=null;b.disabled=true;
    try{must(await sb.from("reports").delete().eq("id",b.dataset.done));await loadReports();renderAdmin();toast("제보를 버렸어요")}
    catch(err){dbErr(err);b.disabled=false}return}
});

/* ---------- 준비 끝 ---------- */
adminReady=true;
renderPeople();renderShowSelect(); // 인물·프로그램 자동 완성 목록 채우기
