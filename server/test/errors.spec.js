import chai from 'chai'
import chaiHttp from 'chai-http'
import app from '../app'

const { expect } = chai
chai.use(chaiHttp)

describe('Error handling', () => {
  it('returns JSON 404 for unknown routes', async () => {
    const res = await chai.request(app).get('/api/v1/does-not-exist')
    expect(res).to.have.status(404)
    expect(res).to.be.json
    expect(res.body).to.deep.equal({ status: 404, error: 'Route not found' })
  })

  it('returns 400 without a stack trace for malformed JSON', async () => {
    const res = await chai.request(app)
      .post('/api/v1/auth/login')
      .set('Content-Type', 'application/json')
      .send('{"email": ')
    expect(res).to.have.status(400)
    expect(res).to.be.json
    expect(res.body.error).to.equal('Request body is not valid JSON')
    expect(JSON.stringify(res.body)).to.not.match(/at |node_modules|SyntaxError/)
  })
})
