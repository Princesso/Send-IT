import jwt from 'jsonwebtoken'
import config from '../config'
import HttpError from '../errors/HttpError'
import Users from '../repositories/users'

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

  let payload
  try {
    payload = jwt.verify(match[1], config.jwt.secret, { algorithms: [config.jwt.algorithm] })
  } catch (err) {
    return next(HttpError.forbidden('Invalid or expired token'))
  }

  // Load the account on every request instead of trusting the token's
  // isAdmin claim, so deleted users and revoked admins lose access at once.
  Users.findById(payload.userId)
    .then((user) => {
      if (!user) return next(HttpError.forbidden('Invalid or expired token'))
      req.user = user.id
      req.adminStatus = user.isadmin === true
      next()
    })
    .catch(next)
}

/** Allow only administrators through. Use after `authenticate`. */
export const requireAdmin = (req, res, next) => {
  if (!req.adminStatus) return next(HttpError.forbidden('Only Admins can access this route'))
  next()
}
