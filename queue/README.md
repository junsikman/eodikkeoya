# 자동 등록 대기함

여기에 `날짜-번호.json` 파일을 새로 올리면 깃허브 자동 작업(`아이템 자동 등록`)이 사이트에 등록해요.
같은 구매 링크나 같은 인물·상품이 이미 있으면 건너뛰어요. 이미 올린 파일은 다시 등록하지 않아요. 한 파일에 최대 10개예요.

```json
[{"brand":"", "name":"", "cat":"beauty", "price":10000, "person":"", "platform":"YouTube", "ep":"",
  "verify":"official 또는 similar", "scene":"", "buy_url":"내 링크프라이스 링크", "buy_shop":"현대Hmall", "image_url":"https://..."}]
```

cat: top outer bottom dress bag hat shoes jewelry beauty food interior appliance

제휴 쇼핑몰에 없는 제품은 `"buy_affiliate": false`를 넣고 공식몰·무신사 상품 주소를 그대로 적어요. 받는 판매처 목록은 `scripts/import-queue.mjs`의 `PLAIN_SHOPS`예요.


## 프로그램 연결

항목에 `"show": "프로그램 제목"`을 넣으면 그 프로그램에 연결돼요. 처음 나온 제목이면 `platform` 값으로 프로그램을 새로 만들고, 이미 있으면 그대로 써요. 회차는 `ep`에 "3회"처럼 적어요.

일반 링크(무신사·공식몰)로 올렸던 아이템을 내 제휴 링크로 바꿀 때는 `"relink": "예전 구매 주소"`를 넣어요. 나머지 칸도 모두 채우고, `buy_url`에는 새 제휴 링크를 적어요. 구매 주소·판매처·가격만 바뀌어요.
