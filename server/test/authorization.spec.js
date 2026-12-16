import chai from 'chai'
import { fixtures } from './helpers/setup'
import { api, tokenFor, bearer, createParcel } from './helpers/api'

const { expect } = chai

describe('Authorisation', () => {
  let adminToken
  let userToken
  let otherToken
  let parcel

  before(async () => {
    adminToken = await tokenFor(fixtures.admin)
    userToken = await tokenFor(fixtures.user)
    otherToken = await tokenFor(fixtures.otherUser)
    parcel = await createParcel(userToken)
  })

  describe('parcel ownership', () => {
    it('lets the owner read their parcel', async () => {
      const res = await api().get(`/api/v1/parcels/${parcel.id}`).set('Authorization', bearer(userToken))
      expect(res).to.have.status(200)
      expect(res.body.data.id).to.equal(parcel.id)
    })

    it("does not let another user read someone else's parcel", async () => {
      const res = await api().get(`/api/v1/parcels/${parcel.id}`).set('Authorization', bearer(otherToken))
      expect(res.status).to.not.equal(200)
      expect(res.body).to.not.have.property('data')
    })

    it("does not list someone else's parcels", async () => {
      const res = await api().get('/api/v1/parcels').set('Authorization', bearer(otherToken))
      const ids = (res.body.data || []).map((p) => p.id)
      expect(ids).to.not.include(parcel.id)
    })

    it("does not let another user change someone else's destination", async () => {
      const res = await api().patch(`/api/v1/parcels/${parcel.id}/destination`)
        .set('Authorization', bearer(otherToken)).send({ toAddress: 'Somewhere else' })
      expect(res.status).to.not.equal(200)
      const check = await api().get(`/api/v1/parcels/${parcel.id}`).set('Authorization', bearer(userToken))
      expect(check.body.data.toaddress).to.equal(parcel.toaddress)
    })

    it("does not let another user cancel someone else's parcel", async () => {
      const res = await api().patch(`/api/v1/parcels/${parcel.id}/cancel`).set('Authorization', bearer(otherToken))
      expect(res.status).to.not.equal(200)
      const check = await api().get(`/api/v1/parcels/${parcel.id}`).set('Authorization', bearer(userToken))
      expect(check.body.data.status).to.equal('pending')
    })
  })

  describe('admin-only parcel routes', () => {
    it('returns 403 when a regular user changes a parcel status', async () => {
      const res = await api().patch(`/api/v1/parcels/${parcel.id}/status`)
        .set('Authorization', bearer(userToken)).send({ status: 'delivered' })
      expect(res).to.have.status(403)
    })

    it('returns 403 when a regular user changes the current location', async () => {
      const res = await api().patch(`/api/v1/parcels/${parcel.id}/currentlocation`)
        .set('Authorization', bearer(userToken)).send({ currentLocation: 'Ibadan' })
      expect(res).to.have.status(403)
    })

    it('returns 403 when a regular user tries to make someone an admin', async () => {
      const res = await api().post(`/api/v1/users/${fixtures.user.id}/makeadmin`).set('Authorization', bearer(userToken))
      expect(res).to.have.status(403)
    })

    it('lets an admin change the current location', async () => {
      const res = await api().patch(`/api/v1/parcels/${parcel.id}/currentlocation`)
        .set('Authorization', bearer(adminToken)).send({ currentLocation: 'Ibadan' })
      expect(res).to.have.status(200)
      expect(res.body.data.currentlocation).to.equal('Ibadan')
      expect(res.body.data.toaddress).to.equal(parcel.toaddress)
    })
  })
})
