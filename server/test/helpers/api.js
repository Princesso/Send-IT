import chai from 'chai'
import chaiHttp from 'chai-http'
import app from '../../app'

chai.use(chaiHttp)

export const api = () => chai.request(app)

/** Log a fixture user in and return their JWT. */
export const tokenFor = async (user) => {
  const res = await api().post('/api/v1/auth/login').send({ email: user.email, password: user.password })
  if (!res.body.token) throw new Error(`login failed for ${user.email}: ${JSON.stringify(res.body)}`)
  return res.body.token
}

export const bearer = (token) => `Bearer ${token}`

/** Create a parcel as the given user and return it. */
export const createParcel = async (token, overrides = {}) => {
  const res = await api()
    .post('/api/v1/parcels')
    .set('Authorization', bearer(token))
    .send({ weight: 5, fromAddress: 'Yaba, Lagos', toAddress: 'Wuse, Abuja', itemName: 'Books', recipientName: 'Ngozi', ...overrides })
  if (res.status !== 201) throw new Error(`parcel creation failed: ${JSON.stringify(res.body)}`)
  return res.body.data
}
