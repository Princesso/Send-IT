import chai from 'chai'
import { api } from './helpers/api'

const { expect } = chai

describe('Security headers', () => {
  it('sets helmet headers and hides the Express signature', async () => {
    const res = await api().get('/')
    expect(res).to.have.status(200)
    expect(res.headers).to.have.property('x-content-type-options', 'nosniff')
    expect(res.headers).to.have.property('x-frame-options')
    expect(res.headers).to.have.property('content-security-policy')
    expect(res.headers).to.not.have.property('x-powered-by')
  })
})
