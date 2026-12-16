import chai from 'chai'
import { api } from './helpers/api'

const { expect } = chai

describe('Request body limits', () => {
  it('rejects bodies larger than the configured limit with 413', async () => {
    const res = await api().post('/api/v1/auth/login')
      .send({ email: 'big@sendit.test', password: 'x'.repeat(200 * 1024) })
    expect(res).to.have.status(413)
    expect(res.body).to.deep.equal({ status: 413, error: 'Request body is too large' })
  })

  it('still accepts form-encoded bodies', async () => {
    const res = await api().post('/api/v1/auth/login').type('form')
      .send({ email: 'nobody@sendit.test', password: 'whatever-123' })
    expect(res).to.have.status(401)
  })
})
