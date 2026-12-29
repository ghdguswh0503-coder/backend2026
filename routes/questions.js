const { Router } = require('express')
const { HttpError, ok } = require('../utils/http')
const { validate } = require('../utils/validate')

const fields = [
  { name: 'name', label: '이름', type: 'string', max: 100 },
  { name: 'phone', label: '전화번호', type: 'phone', max: 20 },
  { name: 'email', label: '이메일', type: 'email', max: 100 },
  { name: 'content', label: '문의내용', type: 'string', max: 2000 }
]

// 공개 목록에서는 연락처를 가립니다
const maskPhone = phone => String(phone ?? '').replace(/^(\d{2,3})-?\d{3,4}-?(\d{4})$/, '$1-****-$2')
const maskEmail = email => String(email ?? '').replace(/^(.{1,2})[^@]*/, '$1**')

const notExists = () => new HttpError(404, '해당 문의가 존재하지 않습니다')

function questionRoutes(db, loginRequired) {
  const router = Router()

  router.get('/api/questions', async (req, res) => {
    const rows = await db.query('select * from question order by id desc')
    ok(res, rows.map(q => ({ ...q, phone: maskPhone(q.phone), email: maskEmail(q.email) })))
  })

  router.post('/api/question', async (req, res) => {
    const v = validate(req.body, fields)
    const result = await db.query(
      'insert into question (name, phone, email, content) values (?,?,?,?)',
      [v.name, v.phone, v.email, v.content]
    )
    ok(res, { id: result.insertId }, 201)
  })

  router.get('/api/question/:id', loginRequired, async (req, res) => {
    const rows = await db.query('select * from question where id=?', [req.params.id])
    if (rows.length === 0) throw notExists()
    ok(res, rows[0])
  })

  router.put('/api/question/:id', loginRequired, async (req, res) => {
    const v = validate(req.body, fields)
    const result = await db.query(
      'update question set name=?, phone=?, email=?, content=? where id=?',
      [v.name, v.phone, v.email, v.content, req.params.id]
    )
    if (result.affectedRows === 0) throw notExists()
    ok(res)
  })

  router.delete('/api/question/:id', loginRequired, async (req, res) => {
    const result = await db.query('delete from question where id=?', [req.params.id])
    if (result.affectedRows === 0) throw notExists()
    ok(res)
  })

  return router
}

module.exports = questionRoutes
