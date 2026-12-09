export function httpError(status, code, message, fields) {
  const err = new Error(message)
  err.status = status
  err.code = code
  if (fields) err.fields = fields
  return err
}