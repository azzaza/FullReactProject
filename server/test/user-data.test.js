const { test } = require('node:test')
const assert = require('node:assert/strict')
const { publicDataUser, editableUserFields } = require('../help/user')

test('public profile data excludes credentials and private account fields', () => {
  const user = {
    _id: 'user-id',
    name: 'Yasko',
    email: 'private@example.test',
    page_name: 'yasko',
    status: 'Available',
    avatar: 'data:image/png;base64,abc',
    isAdmin: false,
    password: 'hashed-password',
    isBan: { status: true, reason: 'private' }
  }

  assert.deepEqual(publicDataUser(user), {
    _id: 'user-id',
    name: 'Yasko',
    page_name: 'yasko',
    status: 'Available',
    avatar: 'data:image/png;base64,abc',
    isAdmin: false
  })
})

test('editable user fields exclude authentication and administrative fields', () => {
  const updates = editableUserFields({
    name: 'Yasko',
    email: 'private@example.test',
    page_name: 'yasko',
    status: 'Available',
    avatar: 'data:image/png;base64,abc',
    password: 'attacker-value',
    isAdmin: true,
    isBan: { status: false },
    message: []
  })

  assert.deepEqual(updates, {
    name: 'Yasko',
    email: 'private@example.test',
    page_name: 'yasko',
    status: 'Available',
    avatar: 'data:image/png;base64,abc'
  })
})
