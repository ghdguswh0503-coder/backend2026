const { Router } = require('express')
const { ok } = require('../utils/http')

// 메뉴 뱃지용: 행 전체가 아니라 개수만 돌려줍니다
function countRoutes(db) {
  const router = Router()
  router.get('/counts', async (req, res) => {
    const [row] = await db.query(`select
      (select count(*) from goods) as goods,
      (select count(*) from book_store) as bookstore,
      (select count(*) from fruits) as fruits,
      (select count(*) from noodles) as noodles,
      (select count(*) from question) as questions,
      (select count(*) from users) as users`)
    ok(res, row)
  })
  return router
}

module.exports = countRoutes
