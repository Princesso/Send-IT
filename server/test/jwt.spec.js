import chai from 'chai'
import jwt from 'jsonwebtoken'
import { fixtures } from './helpers/setup'
import { api, tokenFor, bearer } from './helpers/api'
import { query } from '../db'

const { expect } = chai
const SECRET = process.env.SECRET

describe('JWT handling', () => {
  let token

  before(async () => {
    token = await tokenFor(fixtures.user)
  })

  it('accepts a valid bearer token', async () => {
    const res = await api().get('/api/v1/parcels').set('Authorization', bearer(token))
    expect(res.status).to.be.oneOf([200, 204])
  })

  it('signs tokens with HS256', () => {
    expect(jwt.decode(token, { complete: true }).header.alg).to.equal('HS256')
  })

  it('issues tokens that expire within a day by default', () => {
    const { iat, exp } = jwt.decode(token)
    expect(exp - iat).to.be.at.most(24 * 60 * 60)
  })

  it('rejects unsigned "alg: none" tokens', async () => {
    const forged = jwt.sign({ userId: fixtures.admin.id, isAdmin: true }, null, { algorithm: 'none' })
    const res = await api().get('/api/v1/users').set('Authorization', bearer(forged))
    expect(res).to.have.status(403)
    expect(res).to.be.json
  })

  it('rejects tokens signed with another secret', async () => {
    const forged = jwt.sign({ userId: fixtures.admin.id, isAdmin: true }, 'not-the-secret')
    const res = await api().get('/api/v1/users').set('Authorization', bearer(forged))
    expect(res).to.have.status(403)
  })

  it('rejects expired tokens', async () => {
    const expired = jwt.sign({ userId: fixtures.user.id, isAdmin: false, exp: Math.floor(Date.now() / 1000) - 60 }, SECRET)
    const res = await api().get('/api/v1/parcels').set('Authorization', bearer(expired))
    expect(res).to.have.status(403)
  })

  it('stops honouring admin rights as soon as they are revoked', async () => {
    const temp = { firstname: 'Temp', lastname: 'Admin', email: 'temp-admin@sendit.test', username: 'tempadmin', password: 'temp-password-123' }
    await api().post('/api/v1/auth/signup').send(temp)
    await query('UPDATE users SET isadmin = TRUE WHERE email = $1', [temp.email])
    const adminToken = await tokenFor(temp)
    expect((await api().get('/api/v1/users').set('Authorization', bearer(adminToken))).status).to.equal(200)

    await query('UPDATE users SET isadmin = FALSE WHERE email = $1', [temp.email])
    expect((await api().get('/api/v1/users').set('Authorization', bearer(adminToken))).status).to.equal(403)

    await query('DELETE FROM users WHERE email = $1', [temp.email])
    expect((await api().get('/api/v1/parcels').set('Authorization', bearer(adminToken))).status).to.equal(403)
  })

  it('hashes passwords with bcrypt at cost 12 or more', async () => {
    const { rows } = await query('SELECT password FROM users WHERE email = $1', [fixtures.user.email])
    const [, , cost] = rows[0].password.split('$')
    expect(Number(cost)).to.be.at.least(12)
  })

  it('does not accept tokens in the query string', async () => {
    const res = await api().get(`/api/v1/parcels?token=${encodeURIComponent(bearer(token))}`)
    expect(res).to.have.status(403)
  })

  it('requires the Bearer scheme', async () => {
    const res = await api().get('/api/v1/parcels').set('Authorization', token)
    expect(res).to.have.status(403)
  })
})
