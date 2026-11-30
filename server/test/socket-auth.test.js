const { test } = require('node:test')
const assert = require('node:assert/strict')
const jwt = require('jsonwebtoken')
const { bindSocketUser, messageForSocketUser } = require('../help/socketAuth')

process.env.JWT_SECRET = 'socket-auth-test-secret'

test('binds a socket to the user identity in its verified token', () => {
  const token = jwt.sign({ userId: 'trusted-user' }, process.env.JWT_SECRET)
  const client = {}

  bindSocketUser(client, token, process.env.JWT_SECRET)

  assert.equal(client.paramsUser._id, 'trusted-user')
})

test('socket message identity comes from the authenticated connection', () => {
  const client = { paramsUser: { _id: 'trusted-user' } }
  const data = messageForSocketUser(client, {
    my_id: 'forged-user',
    another_id: 'recipient',
    text: 'hello'
  })

  assert.equal(data.my_id, 'trusted-user')
  assert.equal(data.another_id, 'recipient')
})

test('rejects socket messages before authentication', () => {
  assert.throws(() => messageForSocketUser({}, { my_id: 'forged-user' }), /authenticated/)
})
