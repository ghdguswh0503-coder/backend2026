// DB 가 입력값 때문에 거절한 경우
const BAD_INPUT = ['ER_DATA_TOO_LONG', 'ER_BAD_NULL_ERROR', 'ER_TRUNCATED_WRONG_VALUE',
  'ER_TRUNCATED_WRONG_VALUE_FOR_FIELD', 'ER_WARN_DATA_OUT_OF_RANGE']

const notFound = (req, res) => res.status(404).json({ success: false, error: '없는 주소입니다' })

function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err)
  let status = err.status || 500
  let message = err.message
  if (BAD_INPUT.includes(err.code)) {
    status = 400
    message = '입력값이 올바르지 않습니다'
  } else if (err.type === 'entity.parse.failed') {
    message = '요청 형식이 올바르지 않습니다'
  } else if (status >= 500) {
    console.error(`${req.method} ${req.path} 오류:`, err)
    message = '서버 오류가 발생했습니다'
  }
  res.status(status).json({ success: false, error: message })
}

module.exports = { notFound, errorHandler }
