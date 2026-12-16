import chai from 'chai'
import { fixtures } from './helpers/setup'
import { api, tokenFor, bearer, createParcel } from './helpers/api'
import { query } from '../db'

const { expect } = chai

describe('Parcel lifecycle', () => {
  let userToken
  let adminToken

  before(async () => {
    userToken = await tokenFor(fixtures.user)
    adminToken = await tokenFor(fixtures.admin)
  })

  const setStatus = (id, status) => query('UPDATE parcels SET status = $1 WHERE id = $2', [status, id])

  it('lets the owner cancel a pending order', async () => {
    const parcel = await createParcel(userToken)
    const res = await api().patch(`/api/v1/parcels/${parcel.id}/cancel`).set('Authorization', bearer(userToken))
    expect(res).to.have.status(200)
    expect(res.body.data.status).to.equal('canceled')
  })

  it('lets the owner reroute a pending order', async () => {
    const parcel = await createParcel(userToken)
    const res = await api().patch(`/api/v1/parcels/${parcel.id}/destination`)
      .set('Authorization', bearer(userToken)).send({ toAddress: 'Enugu' })
    expect(res).to.have.status(200)
    expect(res.body.data.toaddress).to.equal('Enugu')
  })

  ;['delivered', 'canceled'].forEach((status) => {
    it(`does not cancel an order that is already ${status}`, async () => {
      const parcel = await createParcel(userToken)
      await setStatus(parcel.id, status)
      const res = await api().patch(`/api/v1/parcels/${parcel.id}/cancel`).set('Authorization', bearer(userToken))
      expect(res).to.have.status(400)
      expect(res.body.error).to.equal('Only pending parcel delivery orders can be cancelled')
      const { rows } = await query('SELECT status FROM parcels WHERE id = $1', [parcel.id])
      expect(rows[0].status).to.equal(status)
    })

    it(`does not reroute an order that is already ${status}`, async () => {
      const parcel = await createParcel(userToken)
      await setStatus(parcel.id, status)
      const res = await api().patch(`/api/v1/parcels/${parcel.id}/destination`)
        .set('Authorization', bearer(userToken)).send({ toAddress: 'Enugu' })
      expect(res).to.have.status(400)
      expect(res.body.error).to.equal('Only pending parcel delivery orders can change destination')
      const { rows } = await query('SELECT toaddress FROM parcels WHERE id = $1', [parcel.id])
      expect(rows[0].toaddress).to.equal(parcel.toaddress)
    })
  })

  it('lets an admin mark a pending order as delivered', async () => {
    const parcel = await createParcel(userToken)
    const res = await api().patch(`/api/v1/parcels/${parcel.id}/status`)
      .set('Authorization', bearer(adminToken)).send({ status: 'delivered' })
    expect(res).to.have.status(200)
  })
})
