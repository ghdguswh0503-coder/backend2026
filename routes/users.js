const { Router } = require('express')
const bcrypt = require('bcrypt')
const { HttpError, ok } = require('../utils/http')
const { validate } = require('../utils/validate')

const contactFields = [
  { name: 'tel', label: '전화번호', type: 'phone', max: 20 },
  { name: 'email', label: '이메일', type: 'email', max: 255 }
]
const usernameRule = { name: 'username', label: '아이디', type: 'string', max: 100 }

// 비밀번호는 앞뒤 공백도 그대로 사용합니다. bcrypt 는 72바이트까지만 반영합니다
function checkNewPassword(password) {
  if (typeof password !== 'string' || password.length < 4 || Buffer.byteLength(password) > 72) {
    throw new HttpError(400, '비밀번호는 4자 이상 72바이트 이하로 입력해주세요')
  }
  return password
}

// 비밀번호 해시는 어떤 응답에도 넣지 않습니다
const SAFE_COLUMNS = 'id, username, tel, email, datetime'

const gone = () => new HttpError(404, '회원 정보가 존재하지 않습니다')

function userRoutes(db, auth) {
  const router = Router()

  router.post('/register2', async (req, res) => {
    const v = validate(req.body, [usernameRule, ...contactFields])
    const hash = await bcrypt.hash(checkNewPassword(req.body.password), 10)
    try {
      await db.query('insert into users (username, password, tel, email) values (?,?,?,?)',
        [v.username, hash, v.tel, v.email])
    } catch (err) {
      if (err.code === 'ER_DUP_ENTRY') throw new HttpError(409, '이미 존재하는 아이디입니다')
      throw err
    }
    ok(res, { username: v.username }, 201)
  })

  router.post('/login2', async (req, res) => {
    const { username } = validate(req.body, [usernameRule])
    const { password } = req.body
    if (typeof password !== 'string' || password === '') {
      throw new HttpError(400, '비밀번호 항목을 입력해주세요')
    }
    const rows = await db.query('select id, username, password from users where username=?', [username])
    const user = rows[0]
    if (!user || !(await bcrypt.compare(password, user.password))) {
      throw new HttpError(401, '아이디 또는 비밀번호가 틀렸습니다')
    }
    ok(res, { token: auth.sign(user), username: user.username })
  })

  router.get('/users', auth.required, async (req, res) => {
    ok(res, await db.query(`select ${SAFE_COLUMNS} from users order by id desc`))
  })

  router.get('/users/me', auth.required, async (req, res) => {
    const rows = await db.query(`select ${SAFE_COLUMNS} from users where id=?`, [req.user.id])
    if (rows.length === 0) throw gone()
    ok(res, rows[0])
  })

  router.put('/users/me', auth.required, async (req, res) => {
    const v = validate(req.body, contactFields)
    const sets = ['tel=?', 'email=?']
    const params = [v.tel, v.email]
    if (req.body.password) {
      sets.push('password=?')
      params.push(await bcrypt.hash(checkNewPassword(req.body.password), 10))
    }
    const result = await db.query(`update users set ${sets.join(', ')} where id=?`, [...params, req.user.id])
    if (result.affectedRows === 0) throw gone()
    ok(res)
  })

  router.delete('/users/me', auth.required, async (req, res) => {
    const result = await db.query('delete from users where id=?', [req.user.id])
    if (result.affectedRows === 0) throw gone()
    ok(res)
  })

  return router
}

module.exports = userRoutes
