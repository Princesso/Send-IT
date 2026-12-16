import jwt from 'jsonwebtoken'
import config from '../config'
import HttpError from '../errors/HttpError'

const BEARER = /^Bearer\s+(\S+)$/i

/**
 * Require a valid "Authorization: Bearer <jwt>" header. Tokens in the query
 * string are not accepted (they leak into logs and browser history), and only
 * HS256-signed tokens verify, so "alg: none" or algorithm-confusion tokens
 * are rejected.
 */
export const authenticate = (req, res, next) => {
  const match = BEARER.exec(req.headers.authorization || '')
  if (!match) return next(HttpError.forbidden('Forbidden'))

  jwt.verify(match[1], config.jwt.secret, { algorithms: [config.jwt.algorithm] }, (err, data) => {
    if (err) return next(HttpError.forbidden('Invalid or expired token'))
    req.user = data.userId
    req.adminStatus = data.isAdmin
    next()
  })
}

export default { verifyToken: authenticate }
