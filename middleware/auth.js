const jwt = require('jsonwebtoken')
const { HttpError } = require('../utils/http')

function createAuth(secret) {
  if (!secret) throw new Error('JWT 비밀키가 필요합니다')
  return {
    // 토큰에는 식별에 필요한 값만 담습니다
    sign: user => jwt.sign({ id: user.id, username: user.username }, secret, { expiresIn: '1h' }),
    required: (req, res, next) => {
      const [type, token] = (req.headers.authorization || '').split(' ')
      try {
        if (type !== 'Bearer') throw new Error('no token')
        req.user = jwt.verify(token, secret, { algorithms: ['HS256'] })
      } catch {
        return next(new HttpError(401, '로그인이 필요합니다'))
      }
      next()
    }
  }
}

module.exports = { createAuth }
