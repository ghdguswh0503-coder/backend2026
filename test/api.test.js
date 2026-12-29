// 실행: npm test  (가짜 DB를 사용하므로 MySQL 없이 동작합니다)
const test = require('node:test')
const assert = require('node:assert')
const bcrypt = require('bcrypt')
const { createApp } = require('../app')

const SECRET = 'test-only-secret'

// sql 을 받아 결과를 돌려주는 가짜 DB
async function start(handler = () => [], options = {}) {
  const calls = []
  const db = {
    query: async (sql, params = []) => {
      calls.push({ sql, params })
      return handler(sql, params)
    }
  }
  const app = createApp(db, { jwtSecret: SECRET, ...options })
  const server = await new Promise(resolve => {
    const s = app.listen(0, () => resolve(s))
  })
  const base = `http://127.0.0.1:${server.address().port}`
  const request = async (method, url, body, headers = {}) => {
    const res = await fetch(base + url, {
      method,
      headers: { 'Content-Type': 'application/json', ...headers },
      body: body === undefined ? undefined : JSON.stringify(body)
    })
    return { status: res.status, body: await res.json() }
  }
  return { calls, request, close: () => new Promise(r => server.close(r)) }
}

const book = { CODE: '40', NAME: '책방', AREA1: '서울', AREA2: '마포구', AREA3: '합정동', BOOKCNT: 0, OWNER_NM: '김', TEL_NUM: '02-000-0000' }

test('DB 오류는 500 으로 응답하고 서버는 계속 동작한다', async () => {
  const t = await start(() => { throw new Error('boom') })
  for (const url of ['/goods', '/bookstore/update/1', '/fruits', '/noodles', '/counts', '/api/questions']) {
    const res = await t.request('GET', url)
    assert.strictEqual(res.status, 500, url)
    assert.strictEqual(res.body.success, false)
  }
  await t.close()
})

test('없는 자료의 조회/수정/삭제는 404', async () => {
  const t = await start(sql => (/^select/i.test(sql) ? [] : { affectedRows: 0 }))
  assert.strictEqual((await t.request('GET', '/fruits/update/999')).status, 404)
  assert.strictEqual((await t.request('DELETE', '/goods/999')).status, 404)
  assert.strictEqual((await t.request('PUT', '/bookstore/update/999', book)).status, 404)
  await t.close()
})

test('서점 수정은 WHERE 로 한 건만 바꾸고 재고 0 을 허용한다', async () => {
  const t = await start(() => ({ affectedRows: 1 }))
  const res = await t.request('PUT', '/bookstore/update/40', book)
  assert.strictEqual(res.status, 200)
  assert.match(t.calls[0].sql, /where `?CODE`?=\?/i)
  assert.strictEqual(t.calls[0].params.at(-1), '40')
  await t.close()
})

test('필수값 누락/형식 오류는 400 이고 DB 에 쓰지 않는다', async () => {
  const t = await start()
  const cases = [
    ['PUT', '/fruits/update/1', { name: '귤' }],
    ['POST', '/goods', { g_code: 'abc', g_name: '차', g_cost: 1 }],
    ['POST', '/goods', { g_code: 1, g_name: '  ', g_cost: 1 }],
    ['POST', '/noodles', { name: '면', company: '사', kind: 'M', price: 1, e_date: '20261340' }],
    ['POST', '/api/question', { name: '홍', phone: 'abc', email: 'a@b.com', content: '내용' }],
    ['POST', '/register2', {}],
    ['POST', '/register2', { username: 'user1', password: '12', tel: '010-1111-2222', email: 'a@b.com' }],
    ['POST', '/login2', {}]
  ]
  for (const [method, url, body] of cases) {
    const res = await t.request(method, url, body)
    assert.strictEqual(res.status, 400, `${method} ${url}`)
  }
  assert.strictEqual(t.calls.length, 0)
  await t.close()
})

test('기본키가 없는 테이블은 중복 코드 등록을 409 로 막는다', async () => {
  const t = await start(sql => (/^select/i.test(sql) ? [{ found: 1 }] : { affectedRows: 1 }))
  assert.strictEqual((await t.request('POST', '/goods', { g_code: 1, g_name: '차', g_cost: 0 })).status, 409)
  assert.strictEqual((await t.request('POST', '/bookstore', book)).status, 409)
  await t.close()
})

test('로그인하면 비밀번호가 없는 토큰이 발급되고 회원 API 에 접근할 수 있다', async () => {
  const user = { id: 1, username: 'user1', password: await bcrypt.hash('pass1234', 4), tel: '010', email: 'a@b.com' }
  const t = await start(sql => (/where username/i.test(sql) ? [user] : [{ id: 1, username: 'user1' }]))

  assert.strictEqual((await t.request('POST', '/login2', { username: 'user1', password: 'nope' })).status, 401)
  const login = await t.request('POST', '/login2', { username: 'user1', password: 'pass1234' })
  assert.strictEqual(login.status, 200)
  const payload = JSON.parse(Buffer.from(login.body.data.token.split('.')[1], 'base64url'))
  assert.deepStrictEqual(Object.keys(payload).sort(), ['exp', 'iat', 'id', 'username'])

  assert.strictEqual((await t.request('GET', '/users')).status, 401)
  const users = await t.request('GET', '/users', undefined, { Authorization: `Bearer ${login.body.data.token}` })
  assert.strictEqual(users.status, 200)
  assert.ok(!t.calls.at(-1).sql.includes('password'))
  assert.ok(!t.calls.at(-1).sql.includes('*'))
  await t.close()
})

test('문의 목록은 연락처를 가리고, 수정/삭제는 로그인이 필요하다', async () => {
  const t = await start(() => [{ id: 1, name: '홍', phone: '010-1234-5678', email: 'hong@test.com', content: 'c', date: '2026-12-29 10:00:00' }])
  const list = await t.request('GET', '/api/questions')
  assert.strictEqual(list.body.data[0].phone, '010-****-5678')
  assert.strictEqual(list.body.data[0].email, 'ho**@test.com')
  assert.strictEqual((await t.request('DELETE', '/api/question/1')).status, 401)
  await t.close()
})

test('REQUIRE_AUTH 를 켜면 쓰기 요청에 토큰이 필요하다', async () => {
  const t = await start(() => ({ affectedRows: 1 }), { requireAuth: true })
  assert.strictEqual((await t.request('DELETE', '/goods/1')).status, 401)
  await t.close()
})
