import { httpError } from '../utils/httpError.js'
import { ERROR_CODES } from '../constants.js'

export function validate(validator) {
  return (req, res, next) => {
    const fields = validator(req.body)
    if (Object.keys(fields).length > 0) {
      return next(
        httpError(400, ERROR_CODES.VALIDATION_ERROR, 'Bitte überprüfe deine Eingaben.', fields)
      )
    }
    next()
  }
}