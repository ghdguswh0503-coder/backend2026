# React + Express/MySQL CRUD 실습

React 화면에서 Express API를 호출해 MySQL 데이터를 조회·등록·수정·삭제하는 웹 수업 프로젝트입니다.

> ⚠️ **주의:** 서점 수정 기능은 현재 **모든 서점 데이터를 덮어씁니다.** 고치기 전에는 실행하지 마세요.

## 구조

```mermaid
flowchart LR
  A["React<br/>:3000"] -->|axios / JSON| B["Express<br/>:9070"] --> C[("MySQL / MariaDB<br/>green")]
```

| 구분 | 기술 |
|---|---|
| Frontend | React 19, react-router, axios |
| Backend | Node.js, Express 5, mysql, bcrypt, cors |
| Database | MySQL (개발 PC는 XAMPP MariaDB) |

## 실행 방법

1. MySQL을 실행하고 `green` 데이터베이스를 준비합니다. (테이블 생성 SQL은 아직 없습니다)
2. 백엔드를 실행합니다.
   ```bash
   cd backend
   npm install
   npm run dev
   ```
3. 새 터미널에서 프런트엔드를 실행합니다.
   ```bash
   cd frontend
   npm install
   npm start
   ```

## 화면과 기능

✅ 동작 · 🟡 일부 동작 · ❌ 오류 · ⬜ 미구현

| 화면 | 경로 | 기능 (상태) |
|---|---|---|
| 메인 | `/` | 실습 안내 ✅ |
| 상품 | `/goodss` | 목록·검색·삭제 ✅ / 페이지 🟡 / 수정 ⬜ |
| └ 상품 등록 | `/Goodsinput` | 등록 🟡 |
| 서점 | `/bookstore` | 목록·페이지·삭제 ✅ / 등록 ⬜ |
| └ 서점 수정 | `/bookstore/update/:CODE` | 수정 ❌ |
| 과일 | `/fruits` | 목록·삭제 ✅ / 등록 ⬜ |
| └ 과일 수정 | `/fruits/update/:num` | 수정 🟡 |
| 라면 | `/noodles` | 목록 ✅ / 수정·삭제 ⬜ |
| 회원가입 | `/join` | 가입 🟡 |
| 로그인 | `/login2` | 로그인 ❌ |
| 문의 | `/qna`, `/qna1` | 목록 ✅ / 등록 🟡 |

상단 메뉴에는 데이터 건수 뱃지가 표시됩니다. 🟡

## API

| 대상 | 엔드포인트 |
|---|---|
| 상품 | `GET` `POST` `/goods`, `DELETE /goods/:id` |
| 서점 | `GET /bookstore`, `DELETE /bookstore/:id`, `GET` `PUT` `/bookstore/update/:code` |
| 과일 | `GET /fruits`, `DELETE /fruits/:num`, `GET` `PUT` `/fruits/update/:num` |
| 라면 | `GET /noodles` |
| 회원 | `POST /register2`, `POST /login2`, `GET /users` |
| 문의 | `POST /api/question`, `GET /api/questions` |

## 데이터

| 테이블 | 컬럼 (코드 기준) |
|---|---|
| `goods` | g_code, g_name, g_cost |
| `book_store` | CODE, NAME, AREA1, AREA2, AREA3, BOOKCNT, OWNER_NM, TEL_NUM |
| `fruits` | num, name, price, color, country, reg_date |
| `noodles` | num, name, company, kind, price, e_date, reg_date |
| `users` | id, username, password, tel, email, datetime |
| `question` | id, name, phone, email, content, date |

## 할 일

**먼저**
- [ ] 서점 수정 `UPDATE`에 `WHERE` 추가
- [ ] 로그인 토큰 발급 완성
- [ ] `/users`에서 비밀번호 해시·개인정보 제외
- [ ] 서버 오류 처리 보완

**다음**
- [ ] 화면 흐름 수정 (상품 등록 후 이동, 뱃지·문의 목록 갱신)
- [ ] 회원가입·과일 수정 입력값 검사
- [ ] 가입·로그인 입력칸 라벨 표시, 색 대비, 모바일 화면 대응
- [ ] 상품 수정, 서점·과일 등록, 라면 수정·삭제 구현

> 학습용 프로젝트입니다. API에 인증이 없으므로 외부에 배포하지 마세요.
