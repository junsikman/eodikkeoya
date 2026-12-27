# 자동 등록 대기함

여기에 `날짜-번호.json` 파일을 새로 올리면 깃허브 자동 작업(`아이템 자동 등록`)이 사이트에 등록해요.
같은 구매 링크나 같은 인물·상품이 이미 있으면 건너뛰어요. 이미 올린 파일은 다시 등록하지 않아요. 한 파일에 최대 10개예요.

```json
[{"brand":"", "name":"", "cat":"beauty", "price":10000, "person":"", "platform":"YouTube", "ep":"",
  "verify":"official 또는 similar", "scene":"", "buy_url":"내 링크프라이스 링크", "buy_shop":"현대Hmall", "image_url":"https://..."}]
```

cat: top outer bottom dress bag hat shoes jewelry beauty food interior appliance

제휴 쇼핑몰에 없는 제품은 `"buy_affiliate": false`를 넣고 공식몰·무신사 상품 주소를 그대로 적어요. 받는 판매처 목록은 `scripts/import-queue.mjs`의 `PLAIN_SHOPS`예요.
