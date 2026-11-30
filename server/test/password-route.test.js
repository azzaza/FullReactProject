const { test } = require('node:test')
const assert = require('node:assert/strict')
const bcrypt = require('bcryptjs')
const User = require('../models/user')
const router = require('../routes/user')

test('wrong current password does not update the stored password', async () => {
  const originalFindOne = User.findOne
  const originalUpdateOne = User.updateOne
  const storedPassword = await bcrypt.hash('correct-password', 4)
  let updateCount = 0

  User.findOne = async () => ({ password: storedPassword })
  User.updateOne = async () => { updateCount += 1 }

  try {
    const handler = router.stack
      .find(layer => layer.route?.path === '/password')
      .route.stack[1].handle
    const response = {
      statusCode: null,
      status(code) {
        this.statusCode = code
        return this
      },
      json(body) {
        this.body = body
        return this
      }
    }

    await handler({
      body: { password: 'wrong-password', new_password: 'attacker-password' },
      user: { userId: 'target-user' }
    }, response)

    assert.equal(response.statusCode, 401)
    assert.equal(updateCount, 0)
  } finally {
    User.findOne = originalFindOne
    User.updateOne = originalUpdateOne
  }
})
