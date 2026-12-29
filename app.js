const express = require('express')
const cors = require('cors')
const { createAuth } = require('./middleware/auth')
const { errorHandler, notFound } = require('./middleware/errorHandler')
const crudRoutes = require('./routes/crud')
const resources = require('./routes/resources')
const questionRoutes = require('./routes/questions')
const userRoutes = require('./routes/users')
const countRoutes = require('./routes/counts')

// db 를 밖에서 넣어주면 테스트할 때 가짜 DB 로 바꿀 수 있습니다
function createApp(db, { jwtSecret, corsOrigins = ['http://localhost:3000'], requireAuth = false } = {}) {
  const app = express()
  const auth = createAuth(jwtSecret)
  // REQUIRE_AUTH=true 이면 등록/수정/삭제에 로그인 필요
  const writeGuard = requireAuth ? auth.required : (req, res, next) => next()

  app.use(cors({ origin: corsOrigins }))
  app.use(express.json())

  for (const resource of resources) {
    app.use(crudRoutes(db, resource, writeGuard))
  }
  app.use(questionRoutes(db, auth.required))
  app.use(userRoutes(db, auth))
  app.use(countRoutes(db))

  app.use(notFound)
  app.use(errorHandler)
  return app
}

module.exports = { createApp }
