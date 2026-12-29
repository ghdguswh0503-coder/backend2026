const mysql = require('mysql')

// 연결 풀: 연결이 끊겨도 다음 요청에서 새로 연결합니다
function createDb(env = process.env) {
  const pool = mysql.createPool({
    host: env.DB_HOST || 'green', // 배포(cloudtype) DB 호스트. PC에서는 .env 의 DB_HOST 사용
    port: Number(env.DB_PORT || 3306),
    user: env.DB_USER || 'root',
    password: env.DB_PASSWORD ?? '1234', // 운영에서는 환경 변수 DB_PASSWORD 권장
    database: env.DB_NAME || 'green',
    charset: 'utf8mb4',
    dateStrings: true, // 날짜를 'YYYY-MM-DD HH:MM:SS' 문자열 그대로 주고받기
    connectionLimit: 10
  })
  return {
    query: (sql, params = []) => new Promise((resolve, reject) => {
      pool.query(sql, params, (err, result) => (err ? reject(err) : resolve(result)))
    })
  }
}

module.exports = { createDb }
