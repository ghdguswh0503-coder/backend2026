const { Router } = require('express')
const { HttpError, ok } = require('../utils/http')
const { validate } = require('../utils/validate')

const notExists = () => new HttpError(404, '해당 자료가 존재하지 않습니다')

// 목록/1건 조회/등록/수정/삭제 공통 라우터
// 테이블·컬럼 이름은 resources.js 의 고정값만 쓰고, 사용자 입력은 모두 ? 로 전달합니다
function crudRoutes(db, { path, item, remove, table, key, order, fields, manualKey }, writeGuard) {
  const router = Router()
  const updatable = fields.filter(f => f.name !== key)

  router.get(path, async (req, res) => {
    ok(res, await db.query(`select * from ${table} order by ${order}`))
  })

  router.get(item, async (req, res) => {
    const rows = await db.query(`select * from ${table} where ${key}=?`, [req.params.id])
    if (rows.length === 0) throw notExists()
    ok(res, rows[0])
  })

  router.post(path, writeGuard, async (req, res) => {
    const values = validate(req.body, fields)
    if (manualKey) {
      const found = await db.query(`select 1 from ${table} where ${key}=? limit 1`, [values[key]])
      if (found.length > 0) throw new HttpError(409, '이미 사용 중인 코드입니다')
    }
    const names = Object.keys(values)
    const result = await db.query(
      `insert into ${table} (${names.join(', ')}) values (${names.map(() => '?').join(', ')})`,
      names.map(n => values[n])
    )
    ok(res, { [key]: manualKey ? values[key] : result.insertId }, 201)
  })

  router.put(item, writeGuard, async (req, res) => {
    const values = validate(req.body, updatable)
    const names = Object.keys(values)
    const result = await db.query(
      `update ${table} set ${names.map(n => `${n}=?`).join(', ')} where ${key}=?`,
      [...names.map(n => values[n]), req.params.id]
    )
    if (result.affectedRows === 0) throw notExists()
    ok(res)
  })

  router.delete(remove, writeGuard, async (req, res) => {
    const result = await db.query(`delete from ${table} where ${key}=?`, [req.params.id])
    if (result.affectedRows === 0) throw notExists()
    ok(res)
  })

  return router
}

module.exports = crudRoutes
