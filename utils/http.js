// 응답 형식 통일: 성공 { success, data } / 실패 { success, error }
class HttpError extends Error {
  constructor(status, message) {
    super(message)
    this.status = status
  }
}

const ok = (res, data = null, status = 200) => res.status(status).json({ success: true, data })

module.exports = { HttpError, ok }
