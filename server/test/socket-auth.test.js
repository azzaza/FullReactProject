const { test } = require('node:test')
const assert = require('node:assert/strict')
const jwt = require('jsonwebtoken')
const { bindSocketUser, messageForSocketUser, findSocketUser } = require('../help/socketAuth')

process.env.JWT_SECRET = 'socket-auth-test-secret'

test('binds a socket to the user identity in its verified token', () => {
  const token = jwt.sign({ userId: 'trusted-user' }, process.env.JWT_SECRET, { expiresIn: '5h' })
  const client = {}

  bindSocketUser(client, token, process.env.JWT_SECRET)

  assert.equal(client.paramsUser._id, 'trusted-user')
  assert.ok(client.paramsUser.expiresAt > Math.floor(Date.now() / 1000))
})

test('socket message identity comes from the authenticated connection', () => {
  const client = { paramsUser: { _id: 'trusted-user', expiresAt: 9999999999 } }
  const data = messageForSocketUser(client, {
    my_id: 'forged-user',
    another_id: 'recipient',
    text: 'hello'
  })

  assert.equal(data.my_id, 'trusted-user')
  assert.equal(data.another_id, 'recipient')
})

test('rejects socket messages at or after the token expiry time', () => {
  const client = { paramsUser: { _id: 'trusted-user', expiresAt: 100 } }

  assert.throws(
    () => messageForSocketUser(client, { another_id: 'recipient' }, 100),
    /expired/
  )
})

test('recipient lookup skips sockets that are not authenticated yet', () => {
  const recipient = { paramsUser: { _id: 'recipient', expiresAt: 9999999999 } }
  const unauthenticated = {}

  assert.equal(findSocketUser([unauthenticated, recipient], 'recipient'), recipient)
})

test('recipient lookup skips sockets whose token has expired', () => {
  const expired = { paramsUser: { _id: 'recipient', expiresAt: 99 } }
  const active = { paramsUser: { _id: 'recipient', expiresAt: 101 } }

  assert.equal(findSocketUser([expired, active], 'recipient', 100), active)
})

test('rejects socket messages before authentication', () => {
  assert.throws(() => messageForSocketUser({}, { my_id: 'forged-user' }), /authenticated/)
})
