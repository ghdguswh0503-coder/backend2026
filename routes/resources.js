// 테이블별 설정. 컬럼 길이는 실제 DB(green) 정의에 맞췄습니다
// item: 1건 조회·수정 경로 / remove: 삭제 경로
module.exports = [
  {
    path: '/goods', item: '/goods/:id', remove: '/goods/:id',
    table: 'goods', key: 'g_code', order: 'g_code desc',
    manualKey: true, // 자동 증가가 아니고 기본키도 없어서 직접 입력 + 중복 검사
    fields: [
      { name: 'g_code', label: '상품코드', type: 'int' },
      { name: 'g_name', label: '상품명', type: 'string', max: 20 },
      { name: 'g_cost', label: '가격', type: 'int' }
    ]
  },
  {
    path: '/bookstore', item: '/bookstore/update/:id', remove: '/bookstore/:id',
    table: 'book_store', key: 'CODE', order: 'cast(CODE as unsigned) desc',
    manualKey: true,
    fields: [
      { name: 'CODE', label: '코드', type: 'digits', max: 5 },
      { name: 'NAME', label: '서점명', type: 'string', max: 50 },
      { name: 'AREA1', label: '지역 1', type: 'string', max: 10 },
      { name: 'AREA2', label: '지역 2', type: 'string', max: 10 },
      { name: 'AREA3', label: '지역 3', type: 'string', max: 10 },
      { name: 'BOOKCNT', label: '개수', type: 'int', max: 9999 },
      { name: 'OWNER_NM', label: '대표자명', type: 'string', max: 10 },
      { name: 'TEL_NUM', label: '전화번호', type: 'phone', max: 20 }
    ]
  },
  {
    path: '/fruits', item: '/fruits/update/:id', remove: '/fruits/:id',
    table: 'fruits', key: 'num', order: 'num desc',
    fields: [
      { name: 'name', label: '이름', type: 'string', max: 20 },
      { name: 'price', label: '가격', type: 'int' },
      { name: 'color', label: '색상', type: 'string', max: 20 },
      { name: 'country', label: '원산지', type: 'string', max: 20 },
      { name: 'reg_date', label: '등록일', type: 'datetime', optional: true }
    ]
  },
  {
    path: '/noodles', item: '/noodles/:id', remove: '/noodles/:id',
    table: 'noodles', key: 'num', order: 'num desc',
    fields: [
      { name: 'name', label: '이름', type: 'string', max: 50 },
      { name: 'company', label: '회사', type: 'string', max: 10 },
      { name: 'kind', label: '종류', type: 'string', max: 1 },
      { name: 'price', label: '가격', type: 'int', max: 99999 },
      { name: 'e_date', label: '유통기한', type: 'yyyymmdd' },
      { name: 'reg_date', label: '등록일', type: 'datetime', optional: true }
    ]
  }
]
