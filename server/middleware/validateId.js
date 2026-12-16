import HttpError from '../errors/HttpError'

const MAX_INT = 2147483647 // PostgreSQL INTEGER / SERIAL upper bound

/**
 * router.param handler: reject ids that are not positive integers before they
 * reach the database (they used to surface as 500 errors).
 */
const validateId = (req, res, next, value) => {
  if (!/^[1-9][0-9]*$/.test(value) || Number(value) > MAX_INT) {
    return next(HttpError.badRequest('id must be a positive integer'))
  }
  req.params.id = Number(value)
  next()
}

export default validateId
