import { rateLimit } from 'express-rate-limit'
import config from '../config'

/**
 * Slow down brute-force and credential-stuffing attempts against signup and
 * login. Limits are per client IP. A max of 0 disables the limiter.
 */
const authRateLimiter = rateLimit({
  windowMs: config.authRateLimit.windowMs,
  limit: config.authRateLimit.max,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  skip: () => config.authRateLimit.max === 0,
  handler: (req, res) => {
    res.status(429).json({ status: 429, error: 'Too many requests, please try again later' })
  },
})

export default authRateLimiter
