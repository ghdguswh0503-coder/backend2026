const path = require('node:path')
const fs = require('node:fs')
const crypto = require('node:crypto')

// .env 파일이 있으면 환경 변수로 읽기
const envFile = path.join(__dirname, '.env')
if (fs.existsSync(envFile)) process.loadEnvFile(envFile)

const { createApp } = require('./app')
const { createDb } = require('./config/db')

const port = Number(process.env.PORT || 9070)

let jwtSecret = process.env.JWT_SECRET
if (!jwtSecret) {
  jwtSecret = crypto.randomBytes(32).toString('hex')
  console.warn('JWT_SECRET 이 없어 임시 키를 사용합니다. 서버를 다시 켜면 로그인이 풀립니다.')
}

const db = createDb()
const app = createApp(db, {
  jwtSecret,
  // CORS_ORIGIN 이 없으면 모든 출처 허용 (배포한 프런트에서 접속할 수 있도록)
  corsOrigins: process.env.CORS_ORIGIN ? process.env.CORS_ORIGIN.split(',').map(s => s.trim()) : '*',
  requireAuth: process.env.REQUIRE_AUTH === 'true'
})

// 배포 환경은 외부 접속이 필요합니다. 이 PC 에서만 접속하려면 .env 에 HOST=127.0.0.1
app.listen(port, process.env.HOST || '0.0.0.0', () => console.log(`listening... ${port}`))

db.query('select 1')
  .then(() => console.log('MYSQL 연결 성공'))
  .catch(err => console.log('연결실패 : ' + err))
