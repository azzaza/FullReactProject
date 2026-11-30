const jwt = require('jsonwebtoken')

const bindSocketUser = (client, token, secret) => {
    const user = jwt.verify(token, secret)
    if (!user.userId || !Number.isInteger(user.exp)) {
        throw new Error('Token has no user identity or expiry')
    }

    client.paramsUser = { _id: String(user.userId), expiresAt: user.exp }
    return client.paramsUser._id
}

const messageForSocketUser = (client, data, nowSeconds = Math.floor(Date.now() / 1000)) => {
    if (!client?.paramsUser?._id) throw new Error('Socket must be authenticated')
    if (!Number.isInteger(client.paramsUser.expiresAt) || nowSeconds >= client.paramsUser.expiresAt) {
        throw new Error('Socket authentication expired')
    }
    return { ...data, my_id: client.paramsUser._id }
}

const findSocketUser = (users, id, nowSeconds = Math.floor(Date.now() / 1000)) => users.find(client => {
    const user = client?.paramsUser
    return user?._id === id && Number.isInteger(user.expiresAt) && nowSeconds < user.expiresAt
})

module.exports = { bindSocketUser, messageForSocketUser, findSocketUser }
