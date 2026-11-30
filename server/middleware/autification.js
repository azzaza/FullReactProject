const jwt = require('jsonwebtoken')
const config = require('config')

module.exports = (req, res, next) => {
    const token = req.headers.autorization

    try {
        const user = jwt.verify(token, config.get('slovo'))
        if (!user.userId) {
            return res.status(401).json({ message: 'Invalid or expired token' })
        }

        req.user = user
        return next()
    } catch (error) {
        return res.status(401).json({ message: 'Invalid or expired token' })
    }
}
