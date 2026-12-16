import { rateLimit } from 'express-rate-limit'
import config from '../config'

/**
 * Current limit per IP. Read on every request so it can be changed through
 * AUTH_RATE_LIMIT_MAX (tests use this to switch the limiter on). 0 disables it.
 */
const currentMax = () => {
  if (process.env.AUTH_RATE_LIMIT_MAX !== undefined) return Number(process.env.AUTH_RATE_LIMIT_MAX)
  return config.isTest ? 0 : 20
}

/**
 * Slow down brute-force and credential-stuffing attempts against signup and
 * login. Limits are per client IP. A max of 0 disables the limiter.
 */
const authRateLimiter = rateLimit({
  windowMs: config.authRateLimit.windowMs,
  limit: () => currentMax(),
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  skip: () => currentMax() === 0,
  handler: (req, res) => {
    res.status(429).json({ status: 429, error: 'Too many requests, please try again later' })
  },
})

export default authRateLimiter
