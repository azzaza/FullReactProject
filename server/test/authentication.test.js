const { test } = require('node:test')
const assert = require('node:assert/strict')
const jwt = require('jsonwebtoken')

process.env.JWT_SECRET = 'authentication-test-secret'
const authenticate = require('../middleware/autification')

const runMiddleware = async ({ token, claimedId }) => {
  const req = { headers: { autorization: token, _id: claimedId } }
  const response = {
    statusCode: null,
    body: null,
    status(code) {
      this.statusCode = code
      return this
    },
    json(body) {
      this.body = body
      return this
    }
  }
  let nextCalled = false

  await authenticate(req, response, () => { nextCalled = true })
  return { req, response, nextCalled }
}

test('accepts a valid token and uses its user ID instead of the request header', async () => {
  const token = jwt.sign({ userId: 'owner-id' }, process.env.JWT_SECRET)
  const { req, response, nextCalled } = await runMiddleware({ token, claimedId: 'attacker-chosen-id' })

  assert.equal(nextCalled, true)
  assert.equal(req.user.userId, 'owner-id')
  assert.equal(response.statusCode, null)
})

test('rejects a missing or invalid token with 401', async () => {
  for (const token of [undefined, 'not-a-token']) {
    const { response, nextCalled } = await runMiddleware({ token, claimedId: 'any-id' })

    assert.equal(nextCalled, false)
    assert.equal(response.statusCode, 401)
  }
})
