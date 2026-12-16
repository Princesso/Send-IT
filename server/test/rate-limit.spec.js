import chai from 'chai'
import { api } from './helpers/api'

const { expect } = chai

describe('Auth rate limiting', () => {
  const previous = process.env.AUTH_RATE_LIMIT_MAX

  afterEach(() => {
    if (previous === undefined) delete process.env.AUTH_RATE_LIMIT_MAX
    else process.env.AUTH_RATE_LIMIT_MAX = previous
  })

  const attemptLogin = () => api().post('/api/v1/auth/login')
    .send({ email: 'ratelimit@sendit.test', password: 'wrong-password' })

  it('does not limit auth requests when disabled', async () => {
    delete process.env.AUTH_RATE_LIMIT_MAX
    for (let i = 0; i < 5; i += 1) {
       
      expect((await attemptLogin()).status).to.equal(401)
    }
  })

  it('returns 429 once the per-IP limit is exceeded', async () => {
    process.env.AUTH_RATE_LIMIT_MAX = '3'
    const statuses = []
    for (let i = 0; i < 4; i += 1) {
       
      statuses.push((await attemptLogin()).status)
    }
    expect(statuses.slice(0, 3)).to.deep.equal([401, 401, 401])
    expect(statuses[3]).to.equal(429)

    const res = await attemptLogin()
    expect(res.body).to.deep.equal({ status: 429, error: 'Too many requests, please try again later' })
  })

  it('also limits signup', async () => {
    process.env.AUTH_RATE_LIMIT_MAX = '3'
    const res = await api().post('/api/v1/auth/signup').send({})
    expect(res).to.have.status(429)
  })
})
