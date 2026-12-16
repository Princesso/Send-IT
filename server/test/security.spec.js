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
