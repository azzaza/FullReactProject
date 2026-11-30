const jwt = require('jsonwebtoken')

const bindSocketUser = (client, token, secret) => {
    const user = jwt.verify(token, secret)
    if (!user.userId) throw new Error('Token has no user identity')

    client.paramsUser = { _id: String(user.userId) }
    return client.paramsUser._id
}

const messageForSocketUser = (client, data) => {
    if (!client?.paramsUser?._id) throw new Error('Socket must be authenticated')
    return { ...data, my_id: client.paramsUser._id }
}

module.exports = { bindSocketUser, messageForSocketUser }
