export function notFound(req, res) {
  res.status(404).json({
    error: { code: 'NOT_FOUND', message: 'Die angeforderte Ressource wurde nicht gefunden.' },
  })
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  const status = err.status || 500
  const body = {
    code: err.code || 'SERVER_ERROR',
    message: status === 500 ? 'Ein unerwarteter Fehler ist aufgetreten.' : err.message,
  }
  if (err.fields) body.fields = err.fields
  if (status === 500) console.error(err)
  res.status(status).json({ error: body })
}