# React + Express/MySQL CRUD 실습 (백엔드)

React 화면에서 Express API를 호출해 MySQL 데이터를 조회·등록·수정·삭제하는 웹 수업 프로젝트입니다.

- 프런트엔드: https://github.com/ghdguswh0503-coder/frontend2026
- 백엔드: https://github.com/ghdguswh0503-coder/backend2026
- 배포 API 주소: https://port-0-backend-my6r11171af522d8.sel3.cloudtype.app

## 실행 방법

```bash
npm install
npm run dev   # 테스트: npm test
```

## 환경 변수

`.env.example`을 `.env`로 복사해 사용합니다. 값이 없으면 배포 서버 설정(DB 호스트 `green`)을 씁니다.
테이블 구조는 `schema.sql`에 있습니다. 응답 형식은 `{ success, data }` / `{ success, error }`입니다.

> 학습용 설정입니다. 기본값으로는 상품·서점·과일·라면의 등록·수정·삭제에 로그인이 필요 없습니다.
> 배포할 때는 `DB_PASSWORD`, `JWT_SECRET`, `CORS_ORIGIN`, `REQUIRE_AUTH=true` 설정을 권장합니다.
