const { Router } = require('express')
const router = Router();
const User = require('../models/user')
const auto = require('../middleware/autification');
const { hideDataUser, editableUserFields } = require('../help/user')
const bcrypt = require('bcryptjs');

router.post(
    '/settings',
    auto,
    async (req, res) => {
        try {

            const updates = editableUserFields(req.body)
            if (updates.page_name) {
                const page_isUnic = await User.findOne({
                    page_name: updates.page_name,
                    _id: { $ne: req.user.userId }
                })
                if (page_isUnic) {
                    return res.status(409).json({ message: 'Teg must be unic' })
                }
            }

            await User.updateOne({ _id: req.user.userId }, { $set: updates })

            const user = await User.findOne({ _id: req.user.userId })
            const user_hide = hideDataUser(user)
            res.status(200).json({ message: 'good', user: user_hide })
        }
        catch (e) {
            res.status(501).json({ message: 'Error', data: e })
        }
    }
)

router.post(
    '/password',
    auto,
    async (req, res) => {
        try {
            const { password, new_password } = req.body;
            const user = await User.findOne({ _id: req.user.userId })
            if (!user) {
                return res.status(404).json({ message: 'User not found' })
            }

            const isCorect = await bcrypt.compare(password, user.password)
            if (!isCorect) {
                return res.status(401).json({ message: 'Incorrect password' })
            }

            if (typeof new_password !== 'string' || new_password.length < 5) {
                return res.status(400).json({ message: 'New password must be at least 5 characters' })
            }

            const hashPassword = await bcrypt.hash(new_password, 12)
            await User.updateOne({ _id: req.user.userId }, { $set: { password: hashPassword } })
            return res.status(200).json({ message: 'good' })
        }
        catch (e) {
            res.status(500).json({ message: 'Error' })
        }
    }
)

module.exports = router
