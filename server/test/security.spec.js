import chai from 'chai'
import { fixtures } from './helpers/setup'
import { api, tokenFor, bearer } from './helpers/api'

const { expect } = chai

describe('Security', () => {
  let adminToken
  let userToken

  before(async () => {
    adminToken = await tokenFor(fixtures.admin)
    userToken = await tokenFor(fixtures.user)
  })

  describe('login', () => {
    it('gives the same answer for an unknown email and a wrong password', async () => {
      const unknown = await api().post('/api/v1/auth/login').send({ email: 'nobody@sendit.test', password: 'whatever-123' })
      const wrong = await api().post('/api/v1/auth/login').send({ email: fixtures.user.email, password: 'wrong-password' })
      expect(unknown).to.have.status(401)
      expect(wrong).to.have.status(401)
      expect(unknown.body).to.deep.equal(wrong.body)
    })

    it('is not bypassed by SQL injection in the email field', async () => {
      const res = await api().post('/api/v1/auth/login').send({ email: "x' OR '1'='1@x.com", password: "' OR '1'='1" })
      expect(res.status).to.be.oneOf([400, 401])
      expect(res.body).to.not.have.property('token')
    })
  })

  describe('input validation', () => {
    ['abc', '0', '-1', '1 OR 1=1', "1'; DROP TABLE parcels;--", '99999999999'].forEach((id) => {
      it(`rejects the parcel id ${JSON.stringify(id)} with 400`, async () => {
        const res = await api().get(`/api/v1/parcels/${encodeURIComponent(id)}`).set('Authorization', bearer(userToken))
        expect(res).to.have.status(400)
        expect(res.body.error).to.equal('id must be a positive integer')
      })
    })

    it('rejects a non-numeric user id with 400', async () => {
      const res = await api().get('/api/v1/users/abc').set('Authorization', bearer(adminToken))
      expect(res).to.have.status(400)
    })
  })

  describe('user data exposure', () => {
    it('never returns password hashes from the users list', async () => {
      const res = await api().get('/api/v1/users').set('Authorization', bearer(adminToken))
      expect(res).to.have.status(200)
      expect(res.body.data).to.not.be.empty
      res.body.data.forEach((user) => expect(user).to.not.have.property('password'))
    })

    it('never returns the password hash for a single user', async () => {
      const res = await api().get(`/api/v1/users/${fixtures.user.id}`).set('Authorization', bearer(adminToken))
      expect(res).to.have.status(200)
      expect(res.body.data[0]).to.not.have.property('password')
    })

    it('keeps the users list admin-only', async () => {
      const res = await api().get('/api/v1/users').set('Authorization', bearer(userToken))
      expect(res).to.have.status(403)
    })
  })
})
